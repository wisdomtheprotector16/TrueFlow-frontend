"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import PaystackPayment from "@/components/PaymentModal";

export default function CertificatePayment() {
  const { handleCertificatePayment2, user } = useAuth();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    educationalStatus: "graduated"
  });

  const handlePaymentSuccess = async (paymentResponse) => {
    try {
      setPaymentLoading(true);
      setError("");

      const payload = {
        paymentReference: paymentResponse.reference,
        paymentDate: new Date().toISOString(),
        isPaidCertificate: true,
        certificate: true,
        ...userData,
        // Include current user ID if exists, otherwise will be handled by backend
        userId: user?.uid
      };

      const result = await handleCertificatePayment2(payload);

      if (!result.success) {
        throw new Error(result.error || "Payment verification failed");
      }

      // Redirect to success page or show success message
      window.location.href = `/certificate/success?reference=${paymentResponse.reference}`;

    } catch (err) {
      console.error("Payment processing error:", err);
      setError(err.message || "Payment processing failed");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <Card className="w-full max-w-md">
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
          <label className="text-sm font-medium text-slate-600">Full Name</label>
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
            className="w-full p-2 border rounded-md mt-1"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-600">Educational Status</label>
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

        <PaystackPayment
          email={userData.email}
          amount={1000}
          onSuccess={handlePaymentSuccess}
          onError={(error) => setError(error.message)}
          disabled={paymentLoading || !userData.email || !userData.fullName}
        >
          <Button 
            disabled={paymentLoading || !userData.email || !userData.fullName} 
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

        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}