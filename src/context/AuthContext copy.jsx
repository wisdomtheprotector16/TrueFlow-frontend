"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [donator, setDonator] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        // Check for existing user in localStorage
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        }

        // Check for existing donator in localStorage
        const storedDonator = localStorage.getItem("donator");
        if (storedDonator) {
          const donatorData = JSON.parse(storedDonator);
          setDonator(donatorData);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        // Clear corrupted data
        localStorage.removeItem("user");
        localStorage.removeItem("donator");
      } finally {
        // Always set loading to false after initialization
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Enhanced register function with additional user data parameter
  const register = async (userData) => {
    try {
      setLoading(true);
      // Prepare the payload - remove undefined fields
      const payload = Object.fromEntries(
        Object.entries(userData).filter(([_, v]) => v !== undefined)
      );

      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Step 2: Prepare email data
      const firstName = data.data.fullName.split(" ")[0]; // Get first name
      const emailData = {
        email: data.data.email,
        name: firstName,
        code: data.data.userCode,
      };

      // Step 3: Send welcome email
      const emailResponse = await fetch("/api/mailer/membership", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailData),
      });

      if (!emailResponse.ok) {
        console.warn("Registration succeeded but email failed to send");
        // Continue even if email fails since registration was successful
      }

      // Update auth state
      setUser(data.data);
      localStorage.setItem("user", JSON.stringify(data.data));

      return {
        success: true,
        data: data.data,
        message: data.message,
      };
    } catch (error) {
      console.error("Registration error:", error);
      return {
        success: false,
        error: error.message || "Registration failed. Please try again.",
      };
    } finally {
      setLoading(false);
    }
  };

  const donationFunction = async (email, fullname, amount) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/donation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          fullname,
          amount,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setDonator(data.user);
        localStorage.setItem("donator", JSON.stringify(data.user));
        return { success: true, user: data.user };
      } else {
        throw new Error(data.error || "Donation failed");
      }
    } catch (error) {
      console.error("Donation error:", error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Email verification function - moved from donation page
  const verifyUserEmail = async (email) => {
    try {
      setLoading(true);

      if (!email) {
        throw new Error("Please enter your email address");
      }

      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        // If user exists, set user data in context
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
        // if (data.exists && data.user) {

        // }

        // Navigate to appropriate page
        router.push("/dashboard");

        return {
          success: true,
          exists: data.exists,
          redirectTo: data.redirectTo,
          user: data.user || null,
        };
      } else {
        throw new Error(data.error || "Something went wrong");
      }
    } catch (error) {
      console.error("Email verification error:", error);
      return {
        success: false,
        error: error.message || "Network error. Please try again.",
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setDonator(null);
    localStorage.removeItem("user");
    localStorage.removeItem("donator");
    router.push("/");
  };

  // Separate registration functions for different user types
  const registerPatient = async (email, password, patientData) => {
    const userData = {
      ...patientData,
      userType: "patient",
      registrationDate: new Date().toISOString(),
    };
    return await register(userData);
  };

  const registerDoctor = async (email, password, doctorData) => {
    const userData = {
      ...doctorData,
      userType: "doctor",
      registrationDate: new Date().toISOString(),
      status: "pending", // Doctors might need approval
    };
    return await register(userData);
  };

  const value = {
    user,
    setUser,
    donator,
    setDonator,
    loading,
    setLoading,
    // Registration functions
    register,
    registerPatient,
    registerDoctor,
    donationFunction,
    // Email verification function
    verifyUserEmail,
    // Auth utilities
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
