"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  User,
  GraduationCap,
  CreditCard,
} from "lucide-react";
import { FACULTIES, DEPARTMENTS, LEVELS } from "@/datas/data";
import PaystackPayment from "@/components/PaymentModal";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import Header from "@/components/Header";

// Constants
const EDUCATIONAL_STATUS = [
  { value: "unilorin", label: "Student of University of Ilorin" },
  { value: "other-school", label: "Student of other school" },
  { value: "graduated", label: "Graduated" },
  { value: "others", label: "Others" },
];

export const SCHOOLS = [
  { value: "unilorin", label: "University of Ilorin" },
  { value: "kwasu", label: "KWASU" },
  { value: "kwarapoly", label: "KWARAPOLY" },
  { value: "others", label: "Others (please specify)" },
];

const INITIAL_DATA = {
  fullName: "",
  email: "",
  educationalStatus: "",
  school: "",
  schoolManual: "",
  faculty: "",
  department: "",
  level: "",
};

const FORM_STEPS = [
  {
    title: "Personal Information",
    description: "Let's start with your basic details",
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
  {
    title: "Educational Background",
    description: "Tell us about your educational status",
    icon: GraduationCap,
    fields: [
      {
        name: "educationalStatus",
        label: "Educational Status",
        type: "select",
        required: true,
        options: "educationalStatus",
        placeholder: "Select your status",
      },
      {
        name: "school",
        label: "School Name",
        type: "select",
        required: false,
        options: "schools",
        placeholder: "Select your school",
        condition: (formData) => formData.educationalStatus === "other-school",
      },
      {
        name: "schoolManual",
        label: "Specify School Name",
        type: "text",
        required: true,
        placeholder: "Enter your school name",
        condition: (formData) => 
          formData.educationalStatus === "other-school" && 
          formData.school === "others",
      },
    ],
  },
  {
    title: "Academic Information",
    description: "Tell us about your academic background",
    icon: GraduationCap,
    fields: [
      {
        name: "faculty",
        label: "Faculty",
        type: "select",
        required: true,
        options: "faculties",
        placeholder: "Select your faculty",
        condition: (formData) => formData.educationalStatus === "unilorin",
      },
      {
        name: "department",
        label: "Department",
        type: "select",
        required: true,
        options: "departments",
        placeholder: "Select your department",
        condition: (formData) => formData.educationalStatus === "unilorin",
      },
      {
        name: "level",
        label: "Current Level",
        type: "select",
        required: true,
        options: "levels",
        placeholder: "Select your level",
        condition: (formData) => formData.educationalStatus === "unilorin",
      },
    ],
  },
  {
    title: "Payment",
    description: "Complete your registration",
    icon: CreditCard,
    fields: [],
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

export default function RegisterForm({
  className,
  setRoute,
  searchParams,
  ...domProps
}) {
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [error, setError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [formData, setFormData] = useState(INITIAL_DATA);
  const [isValidated, setIsValidated] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(null);

  const { register } = useAuth();

  // Calculate visible steps based on user selections
  const getVisibleSteps = () => {
    const visibleSteps = [...FORM_STEPS];
    
    // Skip academic info if not Unilorin student
    if (formData.educationalStatus !== "unilorin") {
      return visibleSteps.filter(step => 
        step.title !== "Academic Information"
      );
    }
    
    return visibleSteps;
  };

  const visibleSteps = getVisibleSteps();
  const currentStep = visibleSteps[currentStepIndex];
  const isLastPage = currentStepIndex === visibleSteps.length - 1;
  const progress = ((currentStepIndex + 1) / visibleSteps.length) * 100;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    if (name === "faculty") {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        department: "",
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validateCurrentStep = () => {
    const requiredFields = currentStep.fields.filter(
      (field) => field.required && (!field.condition || field.condition(formData))
    );
    
    const emptyFields = [];

    for (const field of requiredFields) {
      const value = formData[field.name];
      if (!value || (Array.isArray(value) && value.length === 0)) {
        emptyFields.push(field.label);
      }
    }

    const isValid = emptyFields.length === 0;

    if (!isValid) {
      setError(`Please fill in: ${emptyFields.join(", ")}`);
    } else {
      setError("");
    }

    return isValid;
  };

  useEffect(() => {
    const isValid = validateCurrentStep();
    setIsValidated(isValid);
  }, [formData, currentStepIndex]);

  const handlePaymentSuccess = (response) => {
    setPaymentCompleted(true);
    setError("");
    handleRegistration();
  };

  const handlePaymentError = (errorMessage) => {
    setError(errorMessage);
    setPaymentCompleted(false);
  };

  const handleRegistration = async () => {
    setIsRegistering(true);
    setError("");

    // Prepare school name
    let schoolName = "";
    if (formData.educationalStatus === "other-school") {
      schoolName = formData.school === "others" 
        ? formData.schoolManual 
        : SCHOOLS.find(s => s.value === formData.school)?.label;
    }

    const registrationData = {
      fullName: formData.fullName,
      email: formData.email,
      educationalStatus: formData.educationalStatus,
      school: schoolName,
      faculty: formData.educationalStatus === "unilorin" ? formData.faculty : null,
      department: formData.educationalStatus === "unilorin" ? formData.department : null,
      level: formData.educationalStatus === "unilorin" ? formData.level : null,
    };

    try {
      const result = await register(registrationData);
      if (!result.success) throw new Error(result.error || "Registration failed.");
      setRegistrationSuccess(result.data);
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message);
      setPaymentCompleted(false);
    } finally {
      setIsRegistering(false);
    }
  };

  const goToNextPage = () => {
    if (isValidated && !isLastPage) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
      setError("");
    }
  };

  const renderField = (field) => {
    const { name, type, options, required, placeholder, condition } = field;
    const value = formData[name];

    if (condition && !condition(formData)) return null;

    if (type === "select") {
      let selectOptions = [];
      let isDisabled = false;
      let placeholderText = placeholder;

      if (options === "faculties") {
        selectOptions = FACULTIES;
      } else if (options === "departments") {
        const selectedFaculty = formData.faculty;
        if (selectedFaculty && DEPARTMENTS[selectedFaculty]) {
          selectOptions = DEPARTMENTS[selectedFaculty];
        } else {
          selectOptions = [];
          isDisabled = true;
          placeholderText = "Select faculty first";
        }
      } else if (options === "levels") {
        selectOptions = LEVELS;
      } else if (options === "educationalStatus") {
        selectOptions = EDUCATIONAL_STATUS;
      } else if (options === "schools") {
        selectOptions = SCHOOLS;
      }

      return (
        <Select
          value={value}
          onValueChange={(newValue) => handleSelectChange(name, newValue)}
          disabled={isDisabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={placeholderText} />
          </SelectTrigger>
          <SelectContent>
            {selectOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    return (
      <Input
        name={name}
        type={type}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        required={required}
        className="w-full"
      />
    );
  };

  const StepIcon = currentStep?.icon || User;

  return (
    <div className="relative">
      <div className="fixed top-0 left-0 right-0 z-50">
        <Header />
      </div>
      <div className={cn("min-h-screen grid lg:grid-cols-2", className)} {...domProps}>
        {/* Left side with illustration */}
        <div className="relative hidden lg:flex flex-col items-center justify-center p-8 bg-[#37415171] text-white">
          <div className="max-w-md mx-auto text-center space-y-6">
            <Image
              src="/logo.png"
              alt="Registration illustration"
              width={300}
              height={300}
              className="mx-auto"
            />
            {currentStep && (
              <>
                <h2 className="text-2xl font-medium">{currentStep.title}</h2>
                <p className="text-sm text-white/80">{currentStep.description}</p>
              </>
            )}
            
            {/* Progress dots */}
            <div className="flex justify-center gap-2 pt-4">
              {visibleSteps.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all duration-300",
                    index === currentStepIndex
                      ? "bg-white scale-125"
                      : index < currentStepIndex
                      ? "bg-white/80"
                      : "bg-white/40"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right side with registration form */}
        <div className="flex flex-col items-center justify-center p-8">
          <div className="w-full max-w-sm space-y-8">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-6">Mission:BRAIN</h1>
              <h2 className="text-xl text-gray-600">
                Join the Brain Health Revolution
              </h2>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>
                  Step {currentStepIndex + 1} of {visibleSteps.length}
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

            {/* Success Alert for Payment */}
            {paymentCompleted && !isRegistering && !registrationSuccess && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-700">
                  Payment successful! Creating your account...
                </AlertDescription>
              </Alert>
            )}

            {/* Registration Success Alert */}
            {registrationSuccess && (
              <div className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                    <svg
                      className="h-6 w-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Registration Successful
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">
                      Your user code is:
                    </p>
                    <p className="mt-1 text-xl font-bold text-gray-900 tracking-wider">
                      {registrationSuccess.userCode}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Form Fields */}
            {!isRegistering && !registrationSuccess && (
              <div className="space-y-6">
                {currentStep.fields?.map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={field.name} className="text-sm text-gray-700">
                      {field.label}
                      {field.required && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </Label>
                    {renderField(field)}
                  </div>
                ))}
              </div>
            )}

            {/* Registration Loading State */}
            {isRegistering && (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="text-center">
                  <p className="text-lg font-medium text-gray-900">
                    Creating your account
                  </p>
                  <p className="text-sm text-gray-600">
                    Please wait while we set up your profile...
                  </p>
                </div>
              </div>
            )}

            {/* Navigation */}
            {!isRegistering && !registrationSuccess && (
              <div className="flex justify-between items-center pt-4">
                <NavigationButton
                  direction="prev"
                  onClick={goToPreviousPage}
                  disabled={currentStepIndex === 0}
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
                    amount={3000}
                    onSuccess={handlePaymentSuccess}
                    onError={handlePaymentError}
                    disabled={!isValidated}
                  >
                    <Button
                      disabled={!isValidated}
                      className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white"
                    >
                      <CreditCard size={16} />
                      Pay & Register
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}