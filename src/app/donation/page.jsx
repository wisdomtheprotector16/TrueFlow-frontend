"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import {
  Heart,
  User,
  Mail,
  CreditCard,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import PaystackPayment from "@/components/PaymentModal";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import Header, { HeaderDark } from "@/components/Header";

const DONATION_AMOUNTS = [
  { value: 1000, label: "₦1,000" },
  { value: 3000, label: "₦3,000" },
  { value: 5000, label: "₦5,000" },
  { value: 10000, label: "₦10,000" },
  { value: 25000, label: "₦25,000" },
  { value: 50000, label: "₦50,000" },
  { value: 100000, label: "₦100,000" },
  { value: 1000000, label: "₦1,000,000" },
  { value: 5000000, label: "₦5,000,000" },
];

const FORM_STEPS = [
  {
    title: "Donation Amount",
    description: "Choose how much you'd like to donate",
    icon: Heart,
    fields: [
      {
        name: "amount",
        type: "amount-selector",
        required: true,
      },
    ],
  },
  {
    title: "Personal Information",
    description: "Tell us a bit about yourself",
    icon: User,
    fields: [
      {
        name: "fullName",
        label: "Full Name",
        type: "text",
        required: true,
        placeholder: "Enter your full name",
      },
      {
        name: "email",
        label: "Email Address",
        type: "email",
        required: true,
        placeholder: "Enter your email address",
      },
    ],
  },
];

const NavigationButton = ({ direction, onClick, disabled, children }) => (
  <Button
    onClick={onClick}
    disabled={disabled}
    variant={disabled ? "ghost" : "outline"}
    size="sm"
    className={cn(
      "flex items-center gap-2 transition-all duration-200",
      !disabled && "hover:scale-105"
    )}
  >
    {direction === "prev" && <ChevronLeft size={16} />}
    {children}
    {direction === "next" && <ChevronRight size={16} />}
  </Button>
);

export default function DonationPage({ className, ...domProps }) {
  const [currentPage, setCurrentPage] = useState(0);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    amount: 5000,
    customAmount: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");
  const [useCustomAmount, setUseCustomAmount] = useState(false);
  const [isValidated, setIsValidated] = useState(false);

  const { donationFunction } = useAuth();

  const steps = FORM_STEPS;
  const currentStep = steps[currentPage];
  const isLastPage = currentPage === steps.length - 1;
  const progress = ((currentPage + 1) / steps.length) * 100;
  const StepIcon = currentStep.icon;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleAmountSelect = (amount) => {
    setFormData((prev) => ({ ...prev, amount }));
    setUseCustomAmount(false);
  };

  const handleCustomAmountToggle = () => {
    setUseCustomAmount(!useCustomAmount);
    if (!useCustomAmount) {
      setFormData((prev) => ({ ...prev, customAmount: "" }));
    }
  };

  const getDonationAmount = () => {
    return useCustomAmount
      ? parseInt(formData.customAmount) || 0
      : formData.amount;
  };

  const validateCurrentStep = () => {
    if (currentPage === 0) {
      // Amount selection validation
      if (useCustomAmount) {
        const customAmountNum = parseInt(formData.customAmount);
        if (!formData.customAmount || isNaN(customAmountNum)) {
          setError("Please enter a valid custom amount");
          return false;
        }
        if (customAmountNum < 100) {
          setError("Minimum donation amount is ₦100");
          return false;
        }
      }
    } else if (currentPage === 1) {
      // Personal info validation
      if (!formData.fullName.trim()) {
        setError("Please enter your full name");
        return false;
      }
      if (!formData.email.trim()) {
        setError("Please enter your email address");
        return false;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError("Please enter a valid email address");
        return false;
      }
    }

    setError("");
    return true;
  };

  useEffect(() => {
    const isValid = validateCurrentStep();
    setIsValidated(isValid);
  }, [formData, currentPage, useCustomAmount]);

  const goToNextPage = () => {
    if (isValidated && !isLastPage) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
      setError("");
    }
  };

  const handlePaymentSuccess = async (response) => {
    console.log("Payment successful!", response);
    setPaymentReference(response.reference);
    await submitDonation(response);
  };

  const submitDonation = async (paymentResponse) => {
    setIsSubmitting(true);
    setError("");

    try {
      const donationData = {
        email: formData.email.trim(),
        fullname: formData.fullName.trim(),
        amount: getDonationAmount(),
      };

      const response = await donationFunction(
        donationData.email,
        donationData.fullname,
        donationData.amount
      );

      if (response.success) {
        setSuccess(true);
        console.log("Donation recorded successfully:", response);
      } else {
        throw new Error(response.error || "Failed to record donation");
      }
    } catch (err) {
      console.error("Error submitting donation:", err);
      setError(`Donation failed to record: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentError = (errorMessage) => {
    setError(errorMessage);
  };

  const handlePaymentClose = () => {
    if (!success) {
      console.log("Payment window closed without completion");
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      amount: 5000,
      customAmount: "",
    });
    setError("");
    setSuccess(false);
    setPaymentReference("");
    setUseCustomAmount(false);
    setCurrentPage(0);
  };

  const renderField = (field) => {
    if (field.type === "amount-selector") {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {DONATION_AMOUNTS.map((option) => (
              <Button
                key={option.value}
                variant={
                  formData.amount === option.value && !useCustomAmount
                    ? "default"
                    : "outline"
                }
                className="h-12 text-sm font-medium"
                onClick={() => handleAmountSelect(option.value)}
                type="button"
              >
                {option.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant={useCustomAmount ? "default" : "outline"}
              onClick={handleCustomAmountToggle}
              className="h-10 text-sm"
              type="button"
            >
              Custom Amount
            </Button>

            {useCustomAmount && (
              <div className="flex-1">
                <Input
                  name="customAmount"
                  type="number"
                  placeholder="Enter amount"
                  value={formData.customAmount}
                  onChange={handleInputChange}
                  className="h-10"
                  min="100"
                />
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-blue-700 font-medium">Your Donation:</span>
              <span className="text-2xl font-bold text-blue-600">
                ₦{getDonationAmount().toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <Label
          htmlFor={field.name}
          className="text-sm font-medium flex items-center gap-2"
        >
          {field.name === "fullName" ? <User size={16} /> : <Mail size={16} />}
          {field.label} <span className="text-red-500">*</span>
        </Label>
        <Input
          id={field.name}
          name={field.name}
          type={field.type}
          placeholder={field.placeholder}
          value={formData[field.name]}
          onChange={handleInputChange}
          className="h-12"
          required={field.required}
        />
      </div>
    );
  };

  if (success) {
    return (
      <div
        className={cn("min-h-screen grid lg:grid-cols-2", className)}
        {...domProps}
      >
        <div className="relative hidden lg:flex flex-col items-center justify-center p-8 bg-[#B5CCBE] text-white">
          <div className="max-w-md mx-auto text-center space-y-6">
            <Image
              src="/logo.png"
              alt="Thank you illustration"
              width={300}
              height={300}
              className="mx-auto"
            />
            <h2 className="text-2xl font-medium">Thank You!</h2>
            <p className="text-sm text-white/80">
              Your donation makes a difference
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center p-8">
          <div className="w-full max-w-sm space-y-8">
            <div className="text-center">
              <h1 className="text-2xl font-script mb-6">Thank You</h1>
              <h2 className="text-xl text-gray-600">
                Your generous donation has been received
              </h2>
            </div>

            <Card className="border-0 shadow-lg">
              <CardContent className="pt-8">
                <div className="text-center space-y-6">
                  <div className="flex items-center justify-center">
                    <div className="p-4 rounded-full bg-green-100 text-green-600">
                      <CheckCircle size={48} />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Thank You for Your Donation!
                    </h2>
                    <p className="text-gray-600">
                      Your generous donation of{" "}
                      <span className="font-semibold text-green-600">
                        ₦{getDonationAmount().toLocaleString()}
                      </span>{" "}
                      has been received successfully.
                    </p>
                    <p className="text-sm text-gray-500">
                      Reference: {paymentReference}
                    </p>
                  </div>

                  <div className="pt-4">
                    <Button onClick={resetForm} className="w-full">
                      Make Another Donation
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="fixed top-0 left-0 right-0 z-50 ">{/* <Header /> */}</div>
      <div
        className={cn("min-h-screen grid lg:grid-cols-2 ", className)}
        {...domProps}
      >
        {/* Left side with illustration */}
        <div className="relative hidden lg:flex flex-col items-center justify-center p-8 bg-[#a3891570] text-white">
          <HeaderDark />
          <div className="max-w-md mx-auto text-center space-y-6">
            <Image
              src="/logo.png"
              alt="Donation illustration"
              width={300}
              height={300}
              className="mx-auto"
            />
            <h2 className="text-2xl font-medium">{currentStep.title}</h2>
            <p className="text-sm text-white/80">{currentStep.description}</p>

            {/* Progress dots */}
            <div className="flex justify-center gap-2 pt-4">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all duration-300",
                    index === currentPage
                      ? "bg-white scale-125"
                      : index < currentPage
                      ? "bg-white/80"
                      : "bg-white/40"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right side with form */}
        <div className="flex flex-col items-center justify-center p-4">
         <div className="md:hidden">
           <HeaderDark/>
         </div>

          <div className="w-full max-w-sm space-y-8">
            <div className="text-center">
              <h1 className="text-2xl font-script mb-6">Make a Donation</h1>
              <h2 className="text-xl text-gray-600">
                Your contribution makes a difference
              </h2>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>
                  Step {currentPage + 1} of {steps.length}
                </span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Error Alert */}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Form Fields */}
            <div className="space-y-6">
              {currentStep.fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  {renderField(field)}
                </div>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-4">
              <NavigationButton
                direction="prev"
                onClick={goToPreviousPage}
                disabled={currentPage === 0}
              >
                Previous
              </NavigationButton>

              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                  <StepIcon size={16} />
                </div>
              </div>

              {isLastPage ? (
                <PaystackPayment
                  email={formData.email}
                  amount={getDonationAmount()}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                  onClose={handlePaymentClose}
                  disabled={!isValidated || isSubmitting}
                >
                  <Button
                    disabled={!isValidated || isSubmitting}
                    className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} />
                        Donate ₦{getDonationAmount().toLocaleString()}
                      </>
                    )}
                  </Button>
                </PaystackPayment>
              ) : (
                <NavigationButton
                  direction="next"
                  onClick={goToNextPage}
                  disabled={!isValidated}
                >
                  Next
                </NavigationButton>
              )}
            </div>

            {/* Security Notice */}
            <div className="text-center pt-2">
              <p className="text-xs text-gray-500">
                🔒 Secure payment powered by Paystack
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
