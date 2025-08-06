import { useState, useEffect } from "react";
import Head from "next/head";
import { useAuth } from "@/context/AuthContext";

function DoctorReviewPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("pending");
  const [formDataMap, setFormDataMap] = useState({});
  const [expandedCases, setExpandedCases] = useState(new Set());
  const [isTabDropdownOpen, setIsTabDropdownOpen] = useState(false);
  const [submittingCases, setSubmittingCases] = useState(new Set());

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const response = await fetch("/api/getallpatients");
        const data = await response.json();
        if (data.success) {
          setCases(data.pictures);
        } else {
          setError("Failed to fetch cases");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isTabDropdownOpen && !event.target.closest(".relative")) {
        setIsTabDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isTabDropdownOpen]);

  const handleSubmit = async (e, caseId) => {
    e.preventDefault();

    if (!user?.uid) {
      alert("Please log in to submit a review");
      
      return;
    }

    const formData = formDataMap[caseId];
    if (!formData || !formData.diagnosis || !formData.review) {
      alert("Please fill in all required fields");
      return;
    }

    // Add this case to submitting state
    setSubmittingCases(prev => new Set([...prev, caseId]));

    try {
      const response = await fetch("/api/doctor-response", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pictureId: caseId,
          review: formData.review,
          diagnosis: formData.diagnosis,
          doctorId: user.uid,
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert("Response submitted successfully!");

        // Refresh the cases list
        const updatedResponse = await fetch("/api/getallpatients");
        const updatedData = await updatedResponse.json();
        if (updatedData.success) {
          setCases(updatedData.pictures);
        }

        // Clear form data for this case
        setFormDataMap((prev) => {
          const newMap = { ...prev };
          delete newMap[caseId];
          return newMap;
        });
      } else {
        alert("Failed to submit response: " + (result.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error submitting response: " + err.message);
    } finally {
      // Remove from submitting state
      setSubmittingCases(prev => {
        const newSet = new Set(prev);
        newSet.delete(caseId);
        return newSet;
      });
    }
  };

  const handleInputChange = (e, caseId) => {
    const { name, value } = e.target;

    setFormDataMap((prev) => ({
      ...prev,
      [caseId]: {
        ...prev[caseId],
        [name]: value,
      },
    }));
  };

  const toggleCase = (caseId) => {
    setExpandedCases((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(caseId)) {
        newSet.delete(caseId);
      } else {
        newSet.add(caseId);
      }
      return newSet;
    });
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setIsTabDropdownOpen(false);
  };

  const getCurrentTabInfo = () => {
    const tabs = [
      {
        id: "pending",
        label: "Pending Review",
        count: cases.filter((c) => c.status === "pending_review").length,
      },
      {
        id: "reviewed",
        label: "Reviewed",
        count: cases.filter((c) => c.status === "reviewed").length,
      },
      { id: "all", label: "All Cases", count: cases.length },
    ];
    return tabs.find((tab) => tab.id === activeTab) || tabs[0];
  };

  const filteredCases = cases.filter((caseItem) => {
    if (activeTab === "pending") return caseItem.status === "pending_review";
    if (activeTab === "reviewed") return caseItem.status === "reviewed";
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading cases...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-lg shadow-sm border border-red-200">
          <div className="text-red-500 text-2xl mb-4">⚠️</div>
          <p className="text-red-600 font-medium">Error loading cases</p>
          <p className="text-gray-600 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Doctor Review Portal</title>
        <meta name="description" content="Review patient cases" />
      </Head>

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
                Patient Case Review
              </h1>
              <p className="text-sm text-gray-600 mt-1 hidden sm:block">
                Review and diagnose patient cases
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {user?.email || "Doctor"}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            {/* Desktop Tabs */}
            <nav className="hidden md:flex space-x-8 px-6" aria-label="Tabs">
              {[
                {
                  id: "pending",
                  label: "Pending Review",
                  count: cases.filter((c) => c.status === "pending_review")
                    .length,
                },
                {
                  id: "reviewed",
                  label: "Reviewed",
                  count: cases.filter((c) => c.status === "reviewed").length,
                },
                { id: "all", label: "All Cases", count: cases.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                  {tab.label}
                  <span className="ml-2 bg-gray-100 text-gray-900 text-xs rounded-full px-2 py-1">
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>

            {/* Mobile Dropdown */}
            <div className="md:hidden px-4 py-3">
              <div className="relative">
                <button
                  onClick={() => setIsTabDropdownOpen(!isTabDropdownOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
                >
                  <div className="flex items-center">
                    <span>{getCurrentTabInfo().label}</span>
                    <span className="ml-2 bg-gray-100 text-gray-900 text-xs rounded-full px-2 py-1">
                      {getCurrentTabInfo().count}
                    </span>
                  </div>
                  <svg
                    className={`w-4 h-4 transform transition-transform ${
                      isTabDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isTabDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                    {[
                      {
                        id: "pending",
                        label: "Pending Review",
                        count: cases.filter(
                          (c) => c.status === "pending_review"
                        ).length,
                      },
                      {
                        id: "reviewed",
                        label: "Reviewed",
                        count: cases.filter((c) => c.status === "reviewed")
                          .length,
                      },
                      { id: "all", label: "All Cases", count: cases.length },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => handleTabChange(tab.id)}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center justify-between transition-colors ${
                          activeTab === tab.id
                            ? "bg-gray-100 text-gray-900 font-medium"
                            : "text-gray-700"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="ml-2 bg-gray-100 text-gray-900 text-xs rounded-full px-2 py-1">
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cases List */}
        <div className="space-y-6">
          {filteredCases.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="text-gray-400 text-4xl mb-4">📋</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No cases found
              </h3>
              <p className="text-gray-500">
                {activeTab === "pending" &&
                  "No pending cases require review at this time."}
                {activeTab === "reviewed" && "No reviewed cases found."}
                {activeTab === "all" && "No cases available in the system."}
              </p>
            </div>
          ) : (
            filteredCases.map((caseItem) => (
              <div
                key={caseItem.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
              >
                {/* Case Header - Always Visible */}
                <div className="px-4 sm:px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-sm md:text-lg font-medium text-gray-900">
                        Case #{caseItem.id}
                      </h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          caseItem.status === "pending_review"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {caseItem.status === "pending_review" ? "Pending Review" : "Reviewed"}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-sm text-gray-500 hidden sm:block">
                        Submitted:{" "}
                        {new Date(caseItem.createdAt).toLocaleDateString()}
                      </div>
                      <button
                        onClick={() => toggleCase(caseItem.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 rounded-md transition-colors"
                        aria-label={
                          expandedCases.has(caseItem.id)
                            ? "Collapse case"
                            : "Expand case"
                        }
                      >
                        <svg
                          className={`w-5 h-5 transform transition-transform ${
                            expandedCases.has(caseItem.id) ? "rotate-180" : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 sm:hidden text-sm text-gray-500">
                    Submitted:{" "}
                    {new Date(caseItem.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Collapsible Content */}
                {expandedCases.has(caseItem.id) && (
                  <div className="p-4 sm:p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Images Section */}
                      <div className="space-y-4">
                        <h4 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
                          Medical Images
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {caseItem.images.map((image, index) => (
                            <div key={index} className="relative group">
                              <div className="aspect-w-1 aspect-h-1 bg-gray-200 rounded-lg overflow-hidden">
                                <img
                                  src={image.url}
                                  alt={`Case ${caseItem.id} image ${index + 1}`}
                                  className="w-full h-48 object-cover group-hover:opacity-90 transition-opacity"
                                />
                              </div>
                              <div className="absolute top-2 right-2 bg-white bg-opacity-90 text-xs text-gray-600 px-2 py-1 rounded">
                                {index + 1}/{caseItem.images.length}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Case Information */}
                      <div className="space-y-6">
                        <h4 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
                          Case Information
                        </h4>

                        <div className="space-y-4">
                          <div>
                            <dt className="text-sm font-medium text-gray-500">
                              Patient Description
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                              {caseItem.conditionDescription}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-sm font-medium text-gray-500">
                              Symptoms
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                              {caseItem.symptoms}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-sm font-medium text-gray-500">
                              Duration
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                              {caseItem.duration}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-sm font-medium text-gray-500">
                              AI Analysis
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-blue-50 p-3 rounded-md border-l-4 border-blue-400">
                              {caseItem.aiResponse}
                            </dd>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Doctor's Review (if reviewed) */}
                    {caseItem.status === "reviewed" && (
                      <div className="mt-8 pt-6 border-t border-gray-200">
                        <h4 className="text-sm font-medium text-gray-900 uppercase tracking-wide mb-4">
                          Doctor's Review
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <dt className="text-sm font-medium text-gray-500">
                              Diagnosis
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-green-50 p-3 rounded-md border-l-4 border-green-400">
                              {caseItem.diagnosis}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">
                              Review Notes
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-green-50 p-3 rounded-md border-l-4 border-green-400">
                              {caseItem.review}
                            </dd>
                          </div>
                        </div>
                        <div className="mt-4 text-xs text-gray-500">
                          Reviewed on:{" "}
                          {new Date(caseItem.reviewedAt).toLocaleString()}
                        </div>
                      </div>
                    )}

                    {/* Review Form (for pending cases) */}
                    {caseItem.status === "pending_review" && (
                      <div className="mt-8 pt-6 border-t border-gray-200">
                        <h4 className="text-lg font-medium text-gray-900 mb-4">
                          Submit Your Review
                        </h4>
                        <form onSubmit={(e) => handleSubmit(e, caseItem.id)} className="space-y-6">
                          <div>
                            <label
                              htmlFor={`diagnosis-${caseItem.id}`}
                              className="block text-sm font-medium text-gray-700 mb-2"
                            >
                              Diagnosis <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="diagnosis"
                              id={`diagnosis-${caseItem.id}`}
                              value={formDataMap[caseItem.id]?.diagnosis || ""}
                              onChange={(e) =>
                                handleInputChange(e, caseItem.id)
                              }
                              placeholder="Enter your diagnosis..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
                              required
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`review-${caseItem.id}`}
                              className="block text-sm font-medium text-gray-700 mb-2"
                            >
                              Review Notes{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <textarea
                              id={`review-${caseItem.id}`}
                              name="review"
                              rows={4}
                              value={formDataMap[caseItem.id]?.review || ""}
                              onChange={(e) =>
                                handleInputChange(e, caseItem.id)
                              }
                              placeholder="Enter your detailed review and recommendations..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
                              required
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={!user?.uid || submittingCases.has(caseItem.id)}
                              className="px-6 py-2 bg-gray-900 text-white text-sm font-medium rounded-md shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                            >
                              {submittingCases.has(caseItem.id) && (
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              )}
                              <span>
                                {!user?.uid
                                  ? "Please log in to submit"
                                  : submittingCases.has(caseItem.id)
                                  ? "Submitting..."
                                  : "Submit Review"}
                              </span>
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default DoctorReviewPage;