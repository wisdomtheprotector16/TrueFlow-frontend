"use client";

import React, { useEffect, useRef, useState } from "react";
import Head from "next/head";
import { CertificateDisplay } from "./CertificateDisplay";
import { CertificateDownload } from "./downloadCertificate";
import PaystackPayment from "@/components/PaymentModal";
import { useAuth } from "@/context/AuthContext";
import { HeaderDark } from "@/components/Header";

const CertificatePage = () => {
  const {
    user,
    loading: authLoading,
    isEligibleForCertificate,
    handleCertificatePayment,
  } = useAuth();

  const [certificateName, setCertificateName] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const certificateRef = useRef(null);

  // Set user name when user data is available
  useEffect(() => {
    if (user?.fullName) {
      setCertificateName(user.fullName);
    }
  }, [user]);

  const handlePaymentSuccess = async (response) => {
    try {
      setLoading(true);
      const result = await handleCertificatePayment(response);
      if (!result.success) {
        setError(
          "Payment successful but failed to update records. Please contact support."
        );
      }
    } catch (err) {
      console.error("Payment processing error:", err);
      setError("Payment processing failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentError = (error) => {
    console.error("Payment error:", error);
    setError("Payment failed. Please try again.");
  };

  if (authLoading) {
    return (
      <>
        <Head>
          <title>Certificate Page - Mission:BRAIN</title>
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
          <link
            href="https://fonts.googleapis.com/icon?family=Material+Icons"
            rel="stylesheet"
          />
        </Head>
        <div className="bg-gray-50 text-gray-900 min-h-screen font-inter flex items-center justify-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 border-4 border-blue-800 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-lg text-gray-600">Loading user data...</span>
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Head>
          <title>Certificate Page - Mission:BRAIN</title>
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
          <link
            href="https://fonts.googleapis.com/icon?family=Material+Icons"
            rel="stylesheet"
          />
        </Head>
        <div className="bg-gray-50 text-gray-900 min-h-screen font-inter flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full mx-4">
            <div className="text-center space-y-6">
              <div className="bg-brand-amber p-4 rounded-full inline-block">
                <span className="material-icons text-4xl brand-blue">
                  person
                </span>
              </div>
              <h2 className="text-2xl font-bold brand-blue">
                Authentication Required
              </h2>
              <p className="text-gray-600">
                Please log in to access your certificate.
              </p>
              <button
                onClick={() => (window.location.href = "/donation-page")}
                className="w-full h-12 btn-primary rounded-xl text-lg font-bold"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const isEligible = isEligibleForCertificate();

  return (
    <>
      <Head>
        <title>Certificate Page - Mission:BRAIN</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/icon?family=Material+Icons"
          rel="stylesheet"
        />
      </Head>

      <div className="bg-gray-50 text-gray-900 min-h-screen font-inter">
        <style jsx>{`
          .font-inter {
            font-family: "Inter", sans-serif;
          }
          .brand-amber {
            color: #ffc700;
          }
          .bg-brand-amber {
            background-color: #ffc700;
          }
          .border-brand-amber {
            border-color: #ffc700;
          }
          .brand-blue {
            color: #0a2540;
          }
          .bg-brand-blue {
            background-color: #0a2540;
          }
          .border-brand-blue {
            border-color: #0a2540;
          }
          .btn-primary {
            background-color: #0a2540;
            color: white;
            transition: all 0.3s ease;
          }
          .btn-primary:hover {
            background-color: #1a3d66;
          }
          .btn-secondary {
            background-color: #ffc700;
            color: #0a2540;
            transition: all 0.3s ease;
          }
          .btn-secondary:hover {
            background-color: #ffd84d;
          }
          .btn-success {
            background-color: #10b981;
            color: white;
            transition: all 0.3s ease;
          }
          .btn-success:hover {
            background-color: #059669;
          }
        `}</style>

        {/* Header */}
        <HeaderDark />

        {/* Main Content */}
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
            {/* Left Column - Certificate Section */}
            <div className="lg:col-span-2 order-2 lg:order-1">
              <div className="space-y-8">
                {/* <div>
                  <label className="text-lg font-semibold brand-blue mb-2 block" htmlFor="certificate-name">
                    Certificate Name
                  </label>
                  <input 
                    className="w-full p-4 border-2 border-gray-200 rounded-xl text-lg focus:border-blue-800 focus:ring-2 focus:ring-blue-200 transition outline-none"
                    id="certificate-name"
                    placeholder="Enter name for certificate"
                    type="text"
                    value={certificateName}
                    onChange={(e) => setCertificateName(e.target.value)}
                  />
                </div> */}
                <div className="w-full p-4 border-2 border-gray-200 rounded-xl text-lg focus:border-blue-800 focus:ring-2 focus:ring-blue-200 transition outline-none">
                  {certificateName}
                </div>

                {/* Certificate Display */}
                {certificateName && (
                  <CertificateDisplay
                    name={certificateName}
                    ref={certificateRef}
                  />
                )}
              </div>
            </div>

            {/* Right Column - Status and Download */}
            <div className="lg:col-span-1 order-1 lg:order-2">
              <div className="sticky top-28 space-y-8">
                {/* Status Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg border-l-8 border-brand-amber">
                  {/* <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold brand-blue flex items-center">
                      <span className="material-icons mr-3 brand-amber">verified_user</span>
                      Your Status
                    </h2>
                    <span className={`text-sm font-semibold px-3 py-1 rounded-full flex items-center ${
                      isEligible 
                        ? "bg-green-100 text-green-800" 
                        : "bg-amber-100 text-amber-800"
                    }`}>
                      <span className="material-icons text-sm mr-1">
                        {isEligible ? "check_circle" : "schedule"}
                      </span>
                      {isEligible ? "Eligible" : "Payment Required"}
                    </span>
                  </div> */}

                  <div className="space-y-4 text-gray-700">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Name:</span>
                      <span className="font-semibold text-right">
                        {user.fullName || "Not provided"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Email:</span>
                      <span className="font-semibold text-right">
                        {user.email}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">User Code:</span>
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                        {user.userCode || "Not assigned"}
                      </span>
                    </div>
                    {/* <div className="flex justify-between items-center pt-2">
                      <span className="font-medium">Certificate:</span>
                      <span
                        className={`font-semibold flex items-center ${
                          isEligible ? "text-green-600" : "text-amber-600"
                        }`}
                      >
                        <span className="material-icons text-lg mr-1">
                          {isEligible ? "check_circle" : "payment"}
                        </span>
                        {isEligible ? "Ready to download" : "Payment required"}
                      </span>
                    </div> */}
                  </div>
                </div>

                {/* Download/Payment Section */}
                {certificateName && (
                  <div className="space-y-4">
                    {isEligible ? (
                      <CertificateDownload
                        targetRef={certificateRef}
                        fileName={`certificate_${certificateName.replace(
                          /\s+/g,
                          "_"
                        )}`}
                      >
                        <button className="w-full h-14 btn-success rounded-xl text-lg font-bold flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300">
                          <span className="material-icons mr-2">download</span>
                          Download Certificate
                        </button>
                      </CertificateDownload>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-amber-50 border-l-4 border-amber-400 text-amber-800 p-4 rounded-r-lg">
                          <div className="flex">
                            <div className="py-1">
                              <span className="material-icons text-amber-500 mr-3">
                                credit_card
                              </span>
                            </div>
                            <div>
                              <p className="font-bold">Payment Required</p>
                              <p className="text-sm">
                                Complete payment to unlock and download your
                                certificate.
                              </p>
                            </div>
                          </div>
                        </div>

                        <PaystackPayment
                          email={user.email}
                          amount={1000} // ₦10.00
                          onSuccess={handlePaymentSuccess}
                          onError={handlePaymentError}
                          disabled={loading}
                        >
                          <button
                            disabled={loading}
                            className="w-full h-14 btn-secondary rounded-xl text-lg font-bold flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                          >
                            {loading ? (
                              <>
                                <svg
                                  className="animate-spin -ml-1 mr-3 h-5 w-5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  ></circle>
                                  <path
                                    className="opacity-75"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    fill="currentColor"
                                  ></path>
                                </svg>
                                Processing...
                              </>
                            ) : (
                              <>
                                <span className="material-icons mr-2">
                                  credit_card
                                </span>
                                Pay ₦1000 & Download
                              </>
                            )}
                          </button>
                        </PaystackPayment>
                      </div>
                    )}
                  </div>
                )}

                {/* Error Display */}
                {error && (
                  <div
                    className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg"
                    role="alert"
                  >
                    <div className="flex">
                      <div className="py-1">
                        <span className="material-icons text-red-500 mr-3">
                          error
                        </span>
                      </div>
                      <div>
                        <p className="font-bold">Error</p>
                        <p className="text-sm">{error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-brand-blue text-white mt-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
            <p>© 2024 Mission:BRAIN. All Rights Reserved.</p>
            <p className="text-sm text-gray-400 mt-1">
              Advancing Neuroscience in Africa
            </p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default CertificatePage;
