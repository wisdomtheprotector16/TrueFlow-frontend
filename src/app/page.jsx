"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Heart,
  ArrowRight,
  Mail,
  Shield,
  Users,
  UserPlus,
  X,
  Download,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { useAuth } from "@/context/AuthContext";

export default function DonationPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [showMembershipPopover, setShowMembershipPopover] = useState(false);
  const { user, verifyUserEmail, loading } = useAuth();
  const router = useRouter();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShowMembershipPopover(false);

    const result = await verifyUserEmail(email);

    if (!result.success) {
      // Check if the error is specifically about user not being found
      if (
        result.error?.toLowerCase().includes("not found") ||
        result.error?.toLowerCase().includes("does not exist") ||
        result.error?.toLowerCase().includes("user not found")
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

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Fixed Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 pt-20 pb-8">
        <div className="w-full max-w-md space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-medium">
              <Shield className="w-4 h-4" />
              Secure Access
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
              Access Your Account
            </h1>
            <p className="text-slate-600 text-lg">
              Enter your email to continue to your dashboard or join our
              community
            </p>
          </div>

          {/* Download CV Section */}
          <Link href={user ? "/certificate" : "/certificate2"}>
            {/* Link content */}
            {/* </Link> */}
            <Card className="border-0 shadow-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 transition-all duration-300 hover:scale-[1.02]">
              <CardContent className="p-0">
                <Button
                  // onClick={handleDownloadCV}
                  className="w-full h-16 bg-transparent hover:bg-white/10 text-white text-lg font-semibold rounded-xl border-0 shadow-none"
                  size="lg"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="text-lg font-bold">
                          Download Certificate
                        </div>
                        <div className="text-sm opacity-90">
                          Get my curriculum vitae
                        </div>
                      </div>
                    </div>
                    <Download className="w-6 h-6" />
                  </div>
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Email Form */}
          <Card className="border-0 shadow-xl bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 text-base border-slate-200 focus:border-slate-900 focus:ring-slate-900"
                    disabled={loading}
                  />
                  {error && <p className="text-sm text-red-600">{error}</p>}
                </div>

                <Popover
                  open={showMembershipPopover}
                  onOpenChange={setShowMembershipPopover}
                >
                  <PopoverTrigger asChild>
                    <Button
                      type="submit"
                      className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-base transition-all duration-200"
                      disabled={loading}
                    >
                      {loading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Verifying...
                        </div>
                      ) : (
                        <div className="flex items-center justify-between w-full">
                          <span>Continue</span>
                          <ArrowRight className="w-5 h-5" />
                        </div>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-0" align="center">
                    <div className="relative bg-white rounded-lg shadow-lg border">
                      {/* Close button */}
                      <button
                        onClick={handleClosePopover}
                        className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      {/* Content */}
                      <div className="p-6">
                        <div className="text-center space-y-4">
                          {/* Icon */}
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                            <UserPlus className="w-6 h-6 text-blue-600" />
                          </div>

                          {/* Title and description */}
                          <div className="space-y-2">
                            <h3 className="text-lg font-semibold text-slate-900">
                              Account Not Found
                            </h3>
                            <p className="text-sm text-slate-600">
                              We couldn't find an account with{" "}
                              <strong>{email}</strong>. Would you like to create
                              a membership account?
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="space-y-3 pt-2">
                            <Button
                              onClick={handleCreateMembership}
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
                            >
                              <UserPlus className="w-4 h-4 mr-2" />
                              Create Membership Account
                            </Button>
                            <Button
                              onClick={handleClosePopover}
                              variant="outline"
                              className="w-full text-slate-600 border-slate-200 hover:bg-slate-50 bg-transparent"
                            >
                              Try Different Email
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </form>
            </CardContent>
          </Card>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-50 text-slate-500 font-medium">
                Or make a direct donation
              </span>
            </div>
          </div>

          {/* Donation Button */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 transition-all duration-300 hover:scale-[1.02]">
            <Link href="/donation">
              <CardContent className="p-0">
                <Button
                  className="w-full h-16 bg-transparent hover:bg-white/10 text-white text-lg font-semibold rounded-xl border-0 shadow-none"
                  size="lg"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Heart className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="text-lg font-bold">Make a Donation</div>
                        <div className="text-sm opacity-90">
                          Support our mission directly
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-6 h-6" />
                  </div>
                </Button>
              </CardContent>
            </Link>
          </Card>

          {/* Info Section */}
          <div className="text-center space-y-2">
            <p className="text-sm text-slate-500">
              New to our platform?{" "}
              <Link
                href="/member-form"
                className="text-slate-900 font-medium hover:underline"
              >
                Join as a member
              </Link>
            </p>
            <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Secure
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                Trusted
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
