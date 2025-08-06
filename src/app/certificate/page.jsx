"use client"

import { useEffect, useRef, useState } from "react"
import { CertificateDisplay } from "./CertificateDisplay"
import { CertificateDownload } from "./downloadCertificate"
import PaystackPayment from "@/components/PaymentModal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Download, CreditCard, CheckCircle, XCircle, User } from "lucide-react"
import { useAuth } from "@/context/AuthContext"

export default function CertificateDemo() {
  const { 
    user, 
    loading: authLoading, 
    isEligibleForCertificate, 
    handleCertificatePayment 
  } = useAuth();
  
  const [demoName, setDemoName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const certificateRef = useRef(null)

  // Set user name when user data is available
  useEffect(() => {
    if (user?.fullName) {
      setDemoName(user.fullName)
    }
  }, [user])

  const handlePaymentSuccess = async (response) => {
    try {
      setLoading(true)
      const result = await handleCertificatePayment(response)
      if (!result.success) {
        setError("Payment successful but failed to update records. Please contact support.")
      }
    } catch (err) {
      console.error("Payment processing error:", err)
      setError("Payment processing failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handlePaymentError = (error) => {
    console.error("Payment error:", error)
    setError("Payment failed. Please try again.")
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-600">Loading user data...</span>
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <User className="w-5 h-5" />
              Authentication Required
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-slate-600">Please log in to access your certificate.</p>
            <Button onClick={() => (window.location.href = "/donation-page")} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  const isEligible = isEligibleForCertificate()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 gap-8">
      {/* User Info Card */}
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Certificate Status
            </span>
            <Badge className={isEligible ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
              {isEligible ? (
                <>
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Eligible
                </>
              ) : (
                <>
                  <XCircle className="w-3 h-3 mr-1" />
                  Payment Required
                </>
              )}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-sm font-medium text-slate-600">Name</label>
            <p className="text-slate-900">{user.fullName || "Not provided"}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600">Email</label>
            <p className="text-slate-900">{user.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600">User Code</label>
            <p className="text-slate-900 font-mono">{user.userCode || "Not assigned"}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600">Certificate Status</label>
            <p className="text-slate-900">{isEligible ? "✅ Paid - Ready to download" : "❌ Payment required"}</p>
          </div>
        </CardContent>
      </Card>

      {/* Name input (editable) */}
      <div className="w-full max-w-md space-y-2">
        <label className="text-sm font-medium text-slate-700">Certificate Name</label>
        <input
          type="text"
          value={demoName}
          onChange={(e) => setDemoName(e.target.value)}
          placeholder="Enter name for certificate"
          className="w-full p-3 border border-slate-200 rounded-lg text-center text-lg focus:border-slate-900 focus:ring-slate-900"
          required
        />
      </div>

      {/* Certificate display */}
      {demoName && <CertificateDisplay name={demoName} ref={certificateRef} />}

      {/* Download or Payment section */}
      {demoName && (
        <div className="w-full max-w-md">
          {isEligible ? (
            <CertificateDownload targetRef={certificateRef} fileName={`certificate_${demoName.replace(/\s+/g, "_")}`}>
              <Button className="w-full h-12 bg-green-600 hover:bg-green-700 text-white text-lg font-semibold">
                <Download className="w-5 h-5 mr-2" />
                Download Certificate
              </Button>
            </CertificateDownload>
          ) : (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-800">Payment Required</span>
                </div>
                <p className="text-sm text-amber-700">You need to complete payment to download your certificate.</p>
              </div>

              <PaystackPayment
                email={user.email}
                amount={1000} // ₦10.00
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
                disabled={loading}
              >
                <Button
                  disabled={loading}
                  className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white text-lg font-semibold"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Pay ₦1000 & Download Certificate
                    </>
                  )}
                </Button>
              </PaystackPayment>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="w-full max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}
    </main>
  )
}