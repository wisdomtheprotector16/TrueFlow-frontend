"use client";
import { useAuth } from "@/context/AuthContext";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Header, { HeaderDark } from "@/components/Header";
import Link from "next/link"

const MissionBrainWebsite = () => {
  const [email, setEmail] = useState("");
  const router = useRouter();
  const [error, setError] = useState("");
  const [showMembershipPopover, setShowMembershipPopover] = useState(false);
  const { user, verifyUserEmail, loading } = useAuth();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShowMembershipPopover(false);
    
    const result = await verifyUserEmail(email);
    if (!result.success) {
      // Check if the error is specifically about user not being found (404 or similar)
      if (
        result.error?.toLowerCase().includes("not found") ||
        result.error?.toLowerCase().includes("does not exist") ||
        result.error?.toLowerCase().includes("user not found") ||
        result.error?.toLowerCase().includes("404")
      ) {
        setShowMembershipPopover(true);
      } else {
        setError(result.error);
      }
    }
    // If successful, the verifyUserEmail function handles navigation
  };

  const handleCreateMembership = () => {
    setShowMembershipPopover(false);
    router.push(`/member-form`);
  };

  const handleClosePopover = () => {
    setShowMembershipPopover(false);
  };

  const handleDownloadCertificate = () => {
    console.log("Download certificate clicked");
    user ? router.push(`/certificate`) : router.push(`/certificate-newbie`);
  };

  const handleCertificateHelp = () => {
    router.push(`/certificate-newbie`);
  };

  const handleDonation = () => {
    console.log("Make donation clicked");
    router.push(`/donation`);
  };

  const handleJoinMember = (e) => {
    e.preventDefault();
    console.log("Join as member clicked");
    router.push(`/member-form`);
  };

  return (
    <div className="bg-gray-100 min-h-screen lg:h-screen lg:overflow-hidden">
      <div className="flex flex-col lg:flex-row min-h-screen lg:h-full">
        {/* Left Side - Brand Section */}
        <div className="w-full lg:w-1/2 bg-blue-900 p-6 lg:p-16 flex flex-col justify-between text-white relative overflow-hidden lg:h-full">
          <Header />
          
          {/* Main Content */}
          <main className="z-10 mt-8 lg:mt-0">
            <h2 className="text-3xl lg:text-6xl font-extrabold leading-tight">
              Unlock the <span className="text-amber-400">Future</span> of
              Neuroscience.
            </h2>
            <p className="mt-4 lg:mt-6 text-base lg:text-lg text-amber-100 max-w-md">
              Join a vibrant community dedicated to advancing brain research and
              innovation across Africa. Access resources, connect with peers,
              and make a difference.
            </p>
          </main>
          
          {/* Footer */}
          <footer className="z-10 mt-8 lg:mt-0">
            <p className="text-sm text-amber-200">
              © {new Date().getFullYear()} Mission:BRAIN. All rights reserved.
            </p>
          </footer>
        </div>

        {/* Right Side - Form Section */}
        <div className="w-full lg:w-1/2 bg-white flex items-start justify-center min-h-screen lg:h-full lg:overflow-y-auto">
          <div className="w-full p-6 lg:p-16 py-6 lg:py-12">
            {/* Secure Access Button */}
            <button className="w-full flex items-center justify-center space-x-2 border border-gray-300 rounded-lg py-3 px-4 mb-8 text-gray-700 font-semibold hover:bg-gray-50 transition-colors">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
              </svg>
              <span>Secure Access</span>
            </button>

            {/* Title */}
            <h2 className="text-3xl font-bold text-gray-900">
              Access Your Account
            </h2>
            <p className="mt-2 text-gray-600">
              Enter your email to continue to your dashboard or join our
              community.
            </p>

            {/* Action Buttons */}
            <div className="space-y-4 my-8">
              <button
                onClick={handleDownloadCertificate}
                className="w-full flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-4 text-left text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <svg
                    className="w-6 h-6 text-blue-900"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                  </svg>
                  <span className="font-medium">Download Certificate</span>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                </svg>
              </button>

              <button
                onClick={handleCertificateHelp}
                className="w-full flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-4 text-left text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <svg
                    className="w-6 h-6 text-blue-900"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
                  </svg>
                  <span className="font-medium">
                    Get certificate without membership
                  </span>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
                </svg>
              </button>
            </div>

            {/* Email Form */}
            <div className="bg-gray-50 border border-gray-200 p-6 rounded-xl">
              <label
                className="block text-sm font-medium text-gray-700 mb-2"
                htmlFor="email"
              >
                Email Verification
              </label>
              <div>
                <div className="relative">
                  <input
                    className="w-full p-4 pl-12 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900 focus:outline-none"
                    id="email"
                    name="email"
                    placeholder="you@example.com"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <svg
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                  </svg>
                </div>
                
                {/* Error message display */}
                {error && (
                  <div className="mt-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2">
                    {error}
                  </div>
                )}
                
                <button
                  onClick={handleEmailSubmit}
                  disabled={loading}
                  className="w-full mt-4 bg-blue-900 text-white font-bold py-4 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Continue</span>
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Donation Section */}
            <div className="text-center my-6 text-gray-500 text-sm">
              Or make a direct donation
            </div>
            <button
              onClick={handleDonation}
              className="w-full bg-amber-400 text-blue-900 font-bold py-4 rounded-lg flex items-center justify-center space-x-3 hover:bg-amber-300 transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span>Make a Donation</span>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
              </svg>
            </button>

            {/* Footer Links */}
            <p className="text-center mt-8 text-sm text-gray-600">
              New to our platform?
              <Link
                href="/member-form"
                onClick={handleJoinMember}
                className="font-bold text-blue-900 hover:underline ml-1"
              >
                Join as a member
              </Link>
            </p>
            <div className="flex items-center justify-center space-x-4 mt-2 text-xs text-gray-400">
              <span className="flex items-center space-x-1">
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
                </svg>
                <span>Secure</span>
              </span>
              <span className="flex items-center space-x-1">
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                </svg>
                <span>Trusted</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Membership Popover/Modal */}
      {showMembershipPopover && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 relative animate-in fade-in zoom-in duration-200">
            {/* Close button */}
            <button
              onClick={handleClosePopover}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>

            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-900" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Account Not Found
              </h3>
              <p className="text-gray-600 mb-6">
                We couldn't find an account with that email address. Would you like to create a new membership account?
              </p>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleClosePopover}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Try Another Email
                </button>
                <button
                  onClick={handleCreateMembership}
                  className="flex-1 px-4 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MissionBrainWebsite;