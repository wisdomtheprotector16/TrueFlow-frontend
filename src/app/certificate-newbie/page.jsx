"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import PaystackPayment from "@/components/PaymentModal";
import Header, { HeaderDark } from "@/components/Header";
import toast from "react-hot-toast";
import { registrationEmails } from "@/datas/registration";
import { conferenceEmails } from "@/datas/conference";

export default function CertificatePayment() {
  const { handleCertificatePayment2, user } = useAuth();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    educationalStatus: "graduated",
  });

  const isEmailAllowed = (email) => {
    const normalizedEmail = email.toLowerCase().trim();
    return (
      registrationEmails.includes(normalizedEmail) ||
      conferenceEmails.includes(normalizedEmail)
    );
  };

  const handlePaymentSuccess = async (paymentResponse) => {
    try {
      // Double-check email validation (backup)
      if (!isEmailAllowed(userData.email)) {
        toast.error("This email is not authorized for certificate payment");
        return;
      }

      setPaymentLoading(true);
      setError("");

      const payload = {
        paymentReference: paymentResponse.reference,
        paymentDate: new Date().toISOString(),
        isPaidCertificate: true,
        certificate: true,
        ...userData,
        userId: user?.uid,
      };

      const result = await handleCertificatePayment2(payload);

      if (!result.success) {
        throw new Error(result.error || "Payment verification failed");
      }

      // Redirect to success page
      window.location.href = `/certificate/success?reference=${paymentResponse.reference}`;
    } catch (err) {
      console.error("Payment processing error:", err);
      setError(err.message || "Payment processing failed");
      toast.error(err.message || "Payment processing failed");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (error) setError("");
  };

  // This function should completely prevent payment initiation
  const handleBeforePayment = () => {
    // Validate required fields
    if (!userData.email || !userData.fullName) {
      toast.error("Please fill in all required fields");
      return false; // Return false to prevent payment
    }

    // Validate email authorization
    if (!isEmailAllowed(userData.email)) {
      setError("This email is not authorized for certificate payment");
      toast.error("This email is not authorized for certificate payment");
      return false; // Return false to prevent payment
    }

    // Clear any previous errors
    setError("");
    return true; // Return true to allow payment
  };

  // Check if form is valid and email is authorized
  const isFormValid = userData.email && userData.fullName && isEmailAllowed(userData.email);

  return (
    <Card className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <HeaderDark />
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Certificate Payment</span>
          <Badge className="bg-amber-100 text-amber-800">
            <XCircle className="w-3 h-3 mr-1" />
            Payment Required
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-600">
            Full Name
          </label>
          <input
            type="text"
            name="fullName"
            value={userData.fullName}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md mt-1"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-600">Email</label>
          <input
            type="email"
            name="email"
            value={userData.email}
            onChange={handleInputChange}
            className={`w-full p-2 border rounded-md mt-1 ${
              userData.email && !isEmailAllowed(userData.email) 
                ? 'border-red-500 bg-red-50' 
                : ''
            }`}
            required
          />
          {userData.email && !isEmailAllowed(userData.email) && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600 mb-2">
                This email is not authorized for certificate payment
              </p>
              <p className="text-sm text-gray-600 mb-2">
                If you believe this is an error, please contact us:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={() => window.open('https://wa.me/2349023244423', '_blank')}
                  variant="outline"
                  size="sm"
                  className="text-green-600 border-green-300 hover:bg-green-50"
                >
                  Contact WhatsApp
                </Button>
                <Button
                  onClick={() => window.open('mailto:aandulas@gmail.com?subject=Certificate%20Payment%20Issue&body=Hello,%0D%0A%0D%0AI%20am%20unable%20to%20make%20certificate%20payment%20with%20my%20email:%20' + encodeURIComponent(userData.email) + '%0D%0A%0D%0APlease%20help%20resolve%20this%20issue.%0D%0A%0D%0AThank%20you.', '_blank')}
                  variant="outline"
                  size="sm"
                  className="text-blue-600 border-blue-300 hover:bg-blue-50"
                >
                  Send Email
                </Button>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-slate-600">
            Educational Status
          </label>
          <select
            name="educationalStatus"
            value={userData.educationalStatus}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md mt-1"
          >
            <option value="graduated">Graduated</option>
            <option value="student">Student</option>
            <option value="professional">Professional</option>
          </select>
        </div>

        {isFormValid ? (
          <PaystackPayment
            email={userData.email}
            amount={1000}
            onSuccess={handlePaymentSuccess}
            onError={(error) => {
              setError(error.message);
              toast.error(error.message);
            }}
            disabled={paymentLoading}
            beforePayment={handleBeforePayment}
          >
            <Button
              disabled={paymentLoading}
              className="w-full gap-2"
            >
              {paymentLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Pay ₦1000 for Certificate
                </>
              )}
            </Button>
          </PaystackPayment>
        ) : (
          <Button
            disabled
            className="w-full gap-2 opacity-50"
          >
            <CreditCard className="w-4 h-4" />
            {!userData.fullName || !userData.email 
              ? "Please fill in all required fields"
              : "Email not authorized for certificate payment"
            }
          </Button>
        )}

        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}