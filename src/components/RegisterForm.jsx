"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
// import ToggleRoleSwitch from "./ToggleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

const ArrowButton = ({ direction, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-200 ${
      disabled
        ? "border-gray-300 text-gray-300 cursor-not-allowed"
        : "border-blue-500 text-blue-500 hover:bg-blue-50 hover:scale-105"
    }`}
  >
    {direction === "down" ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
  </button>
);

const FORM_OPTIONS = {
  age: [
    { value: "13-17", label: "13-17" },
    { value: "18-25", label: "18-25" },
    { value: "26-35", label: "26-35" },
    { value: "36-45", label: "36-45" },
    { value: "46-55", label: "46-55" },
    { value: "56+", label: "56+" },
  ],
  gender: [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "non-binary", label: "Non-binary" },
    { value: "prefer-not-to-say", label: "Prefer not to say" },
  ],
  skinType: [
    { value: "oily", label: "Oily" },
    { value: "dry", label: "Dry" },
    { value: "combination", label: "Combination" },
    { value: "normal", label: "Normal" },
    { value: "sensitive", label: "Sensitive" },
  ],
  skinConcerns: [
    { value: "acne", label: "Acne" },
    { value: "dark-spots", label: "Dark Spots" },
    { value: "wrinkles", label: "Wrinkles" },
    { value: "dryness", label: "Dryness" },
    { value: "oiliness", label: "Oiliness" },
    { value: "sensitivity", label: "Sensitivity" },
    { value: "large-pores", label: "Large Pores" },
    { value: "uneven-tone", label: "Uneven Skin Tone" },
  ],
  skinConditions: [
    { value: "eczema", label: "Eczema" },
    { value: "psoriasis", label: "Psoriasis" },
    { value: "rosacea", label: "Rosacea" },
    { value: "dermatitis", label: "Dermatitis" },
    { value: "melasma", label: "Melasma" },
    { value: "vitiligo", label: "Vitiligo" },
  ],
  skincareGoals: [
    { value: "prevent-aging", label: "Prevent Aging" },
    { value: "clear-acne", label: "Clear Acne" },
    { value: "brighten-skin", label: "Brighten Skin" },
    { value: "hydrate-skin", label: "Hydrate Skin" },
    { value: "reduce-inflammation", label: "Reduce Inflammation" },
    { value: "minimize-pores", label: "Minimize Pores" },
    { value: "even-skin-tone", label: "Even Skin Tone" },
  ],
  yesNo: [
    { value: "no", label: "No" },
    { value: "yes", label: "Yes" },
  ],
};

const INITIAL_DATA = {
  doctor: {
    fullName: "",
    email: "",
    phone: "",
    whatsappNumber: "",
    password: "",
    confirmPassword: "",
  },
  patient: {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    skinType: "",
    countryState: "",
    skinConcerns: [],
    hasAllergies: "no",
    allergiesList: [],
    isPregnantOrBreastfeeding: "no",
    skinConditions: [],
    otherSkinCondition: "",
    skincareGoals: [],
  },
};

const FORM_STEPS = {
  doctor: [
    {
      title: "Basic Information",
      fields: [
        { name: "fullName", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "phone", label: "Phone", type: "tel", required: true },
        {
          name: "whatsappNumber",
          label: "WhatsApp Number",
          type: "tel",
          required: true,
        },
      ],
    },
    {
      title: "Security",
      fields: [
        {
          name: "password",
          label: "Password",
          type: "password",
          required: true,
        },
        {
          name: "confirmPassword",
          label: "Confirm Password",
          type: "password",
          required: true,
        },
      ],
    },
  ],
  patient: [
    {
      title: "Basic Information",
      fields: [
        { name: "fullName", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "phone", label: "Phone", type: "tel", required: true },
      ],
    },
    {
      title: "Security",
      fields: [
        {
          name: "password",
          label: "Password",
          type: "password",
          required: true,
        },
        {
          name: "confirmPassword",
          label: "Confirm Password",
          type: "password",
          required: true,
        },
      ],
    },
    {
      title: "Personal Details",
      fields: [
        {
          name: "age",
          label: "Age Range",
          type: "select",
          required: true,
          options: "age",
        },
        {
          name: "gender",
          label: "Gender",
          type: "select",
          required: true,
          options: "gender",
        },
        {
          name: "countryState",
          label: "Country / State",
          type: "text",
          required: true,
        },
      ],
    },
    {
      title: "Skin Information",
      fields: [
        {
          name: "skinType",
          label: "Skin Type",
          type: "select",
          required: true,
          options: "skinType",
        },
        {
          name: "skinConcerns",
          label: "Skin Concerns",
          type: "multiselect",
          options: "skinConcerns",
        },
        {
          name: "skinConditions",
          label: "Skin Conditions",
          type: "multiselect",
          options: "skinConditions",
        },
        {
          name: "otherSkinCondition",
          label: "Other Skin Condition",
          type: "text",
        },
      ],
    },
    {
      title: "Health & Goals",
      fields: [
        {
          name: "hasAllergies",
          label: "Do you have allergies?",
          type: "select",
          required: true,
          options: "yesNo",
        },
        {
          name: "isPregnantOrBreastfeeding",
          label: "Are you pregnant or breastfeeding?",
          type: "select",
          required: true,
          options: "yesNo",
        },
        {
          name: "skincareGoals",
          label: "Skincare Goals",
          type: "multiselect",
          options: "skincareGoals",
        },
      ],
    },
  ],
};

export default function RegisterForm({ className, setRoute, ...props }) {
  const router = useRouter();
  const { registerDoctor, registerPatient } = useAuth();
  const [role, setRole] = useState("patient");
  const [currentPage, setCurrentPage] = useState(0);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState(INITIAL_DATA.patient);

  const steps = FORM_STEPS[role];
  const currentStep = steps[currentPage];
  const isLastPage = currentPage === steps.length - 1;

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setFormData(INITIAL_DATA[newRole]);
    setCurrentPage(0);
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMultiSelectChange = (name, selectedValues) => {
    setFormData((prev) => ({ ...prev, [name]: selectedValues }));
  };

  const handleArrayInputChange = (name, value) => {
    const arrayValue = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    setFormData((prev) => ({ ...prev, [name]: arrayValue }));
  };

  const validateCurrentStep = () => {
    const requiredFields = currentStep.fields.filter((field) => field.required);
    const emptyFields = [];

    for (const field of requiredFields) {
      const value = formData[field.name];
      if (!value || (Array.isArray(value) && value.length === 0)) {
        emptyFields.push(field.label);
      }
    }

    if (emptyFields.length > 0) {
      setError(`Please fill in: ${emptyFields.join(", ")}`);
      return false;
    }

    if (currentStep.fields.some((f) => f.name === "confirmPassword")) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        return false;
      }
    }

    setError("");
    return true;
  };

  const goToNextPage = () => {
    if (validateCurrentStep()) {
      if (isLastPage) {
        handleSubmit();
      } else {
        setCurrentPage((prev) => prev + 1);
      }
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
      setError("");
    }
  };

  const handleSubmit = async () => {
    setError("");
    setIsLoading(true);

    try {
      const { email, password, confirmPassword, ...otherData } = formData;

      if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
      }

      const registerFn = role === "doctor" ? registerDoctor : registerPatient;
      const result = await registerFn(email, password, otherData);

      if (!result.success) {
        throw new Error(result.error || "Signup failed.");
      }

      const redirectPath =
        role === "doctor" ? "/doctor/pending" : "/patient/dashboard";
      router.push(redirectPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderField = (field) => {
    const { name, type, options, required, placeholder } = field;
    const value = formData[name];

    if (type === "select") {
      const selectOptions = FORM_OPTIONS[options];
      return (
        <select
          name={name}
          value={value}
          onChange={handleInputChange}
          required={required}
          className="border border-gray-300 px-3 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select {field.label.toLowerCase()}</option>
          {selectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    if (type === "multiselect") {
      const multiselectOptions = FORM_OPTIONS[options];
      return (
        <div className="grid grid-cols-2 gap-2 mt-2">
          {multiselectOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={value.includes(option.value)}
                onChange={(e) => {
                  if (e.target.checked) {
                    handleMultiSelectChange(name, [...value, option.value]);
                  } else {
                    handleMultiSelectChange(
                      name,
                      value.filter((item) => item !== option.value)
                    );
                  }
                }}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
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
      />
    );
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* <ToggleRoleSwitch selected={role} onChange={handleRoleChange} /> */}

      <div className="text-center">
        <h1 className="text-2xl font-bold">Create an account</h1>
        <p className="text-sm text-gray-600 mt-2">
          Step {currentPage + 1} of {steps.length}: {currentStep.title}
        </p>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentPage + 1) / steps.length) * 100}%` }}
        />
      </div>

      {error && (
        <div className="text-sm text-red-600 border border-red-200 bg-red-50 rounded p-2">
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {currentStep.fields.map((field) => (
          <div key={field.name} className="grid gap-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            {renderField(field)}

            {field.name === "hasAllergies" &&
              formData.hasAllergies === "yes" && (
                <div className="mt-2 grid gap-2">
                  <Label htmlFor="allergiesList">
                    List your allergies (comma-separated)
                  </Label>
                  <Input
                    name="allergiesList"
                    value={
                      Array.isArray(formData.allergiesList)
                        ? formData.allergiesList.join(", ")
                        : ""
                    }
                    onChange={(e) =>
                      handleArrayInputChange("allergiesList", e.target.value)
                    }
                    placeholder="e.g. Peanuts, Shellfish, Latex"
                  />
                </div>
              )}
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-4">
        <ArrowButton
          direction="up"
          onClick={goToPreviousPage}
          disabled={currentPage === 0}
        />

        <div className="flex gap-2">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentPage
                  ? "bg-blue-600"
                  : index < currentPage
                  ? "bg-green-500"
                  : "bg-gray-300"
              }`}
            />
          ))}
        </div>

        <ArrowButton
          direction="down"
          onClick={goToNextPage}
          disabled={isLoading}
        />
      </div>

      {isLastPage && (
        <Button
          onClick={goToNextPage}
          disabled={isLoading}
          className="w-full bg-white text-black flex items-center justify-center gap-2"
        >
          {isLoading && (
            <svg
              className="animate-spin h-4 w-4 text-black"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
              />
            </svg>
          )}
          {isLoading ? "Creating account..." : "Sign Up"}
        </Button>
      )}

      <div
        onClick={() => setRoute("login")}
        className="text-center text-sm cursor-pointer"
      >
        Already have an account?{" "}
        <span className="underline underline-offset-4 text-blue-600 hover:text-blue-800">
          Log in
        </span>
      </div>
    </div>
  );
}
