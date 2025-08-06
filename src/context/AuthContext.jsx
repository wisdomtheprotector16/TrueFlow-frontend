"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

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

  // Check if user is eligible for free certificate
  const isEligibleForCertificate = () => {
    if (!user) return false;
    return user.isPaidCertificate === "true" || user.isPaidCertificate === true;
  };

  // Update certificate status in both context and Firestore
  const updateCertificateStatus = async (status = true) => {
    try {
      if (!user?.email) {
        throw new Error("User email not available");
      }

      setLoading(true);

      // Update local state
      const updatedUser = { ...user, isPaidCertificate: status };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      // Update Firestore
      await setDoc(
        doc(db, "users", user.email),
        {
          name: user.fullName,
          email: user.email,
          userId: user.id || user.uid,
          userCode: user.userCode,
          certificate: status,
          paymentDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        },
        { merge: true }
      );

      return true;
    } catch (error) {
      console.error("Error updating certificate status:", error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Handle successful certificate payment
  // const handleCertificatePayment = async (paymentData) => {
  //   try {
  //     setLoading(true);

  //     if (!user?.id && !user?.uid) {
  //       throw new Error("Missing user ID");
  //     }

  //     // Only update the necessary fields
  //     const updateData = {
  //       isPaidCertificate: true,
  //       certificate: true,
  //       paymentDate: new Date().toISOString(),
  //       paymentReference: paymentData.reference,
  //       lastUpdated: new Date().toISOString(),
  //     };

  //     // Update Firestore (only modifies specified fields)
  //     await setDoc(
  //       doc(db, "users", user.id || user.uid),
  //       updateData,
  //       { merge: true } // This ensures we only update these fields
  //     );

  //     // Update local state
  //     const updatedUser = {
  //       ...user,
  //       ...updateData, // Destructure the update data
  //     };
  //     setUser(updatedUser);
  //     localStorage.setItem("user", JSON.stringify(updatedUser));

  //     return { success: true };
  //   } catch (error) {
  //     console.error("Certificate payment error:", {
  //       message: error.message,
  //       code: error.code,
  //       stack: error.stack,
  //     });
  //     return {
  //       success: false,
  //       error: "Payment processing failed",
  //       details: error.message,
  //     };
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleCertificatePayment = async (
    paymentData,
    additionalUpdates = {}
  ) => {
    try {
      setLoading(true);

      if (!user?.id && !user?.uid) {
        throw new Error("Missing user ID");
      }

      // Base payment update fields
      const baseUpdateData = {
        isPaidCertificate: true,
        certificate: true,
        paymentDate: new Date().toISOString(),
        paymentReference: paymentData.reference,
        lastUpdated: new Date().toISOString(),
      };

      // Combine with any additional updates
      const updateData = {
        ...baseUpdateData,
        ...additionalUpdates,
      };

      // Update Firestore
      await setDoc(doc(db, "users", user.id || user.uid), updateData, {
        merge: true,
      });

      // Update local state
      const updatedUser = {
        ...user,
        ...updateData,
      };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      return {
        success: true,
        updatedUser,
      };
    } catch (error) {
      console.error("Certificate payment error:", {
        message: error.message,
        code: error.code,
        stack: error.stack,
      });
      return {
        success: false,
        error: "Payment processing failed",
        details: error.message,
      };
    } finally {
      setLoading(false);
    }
  };

  // In your AuthContext provider
  // Fixed version of handleCertificatePayment2 with better error handling and logging
  const handleCertificatePayment2 = async (paymentData) => {
    try {
      console.log("Starting payment processing with data:", paymentData);

      // Generate a user ID if one doesn't exist
      const userId = user?.uid || paymentData.userId || generateId();

      if (!userId) {
        throw new Error("Missing user ID");
      }

      console.log("Using userId:", userId);

      const updateData = {
        isPaidCertificate: true,
        certificate: true,
        paymentDate: paymentData.paymentDate || new Date().toISOString(),
        paymentReference: paymentData.paymentReference,
        lastUpdated: new Date().toISOString(),
        // Add userId to the document
        userId: userId,
        ...(paymentData.fullName && { fullName: paymentData.fullName }),
        ...(paymentData.email && { email: paymentData.email }),
        ...(paymentData.educationalStatus && {
          educationalStatus: paymentData.educationalStatus,
        }),
      };

      console.log("Attempting to save to Firestore with data:", updateData);

      // Update Firestore - will create doc if doesn't exist
      const docRef = doc(db, "users", userId);
      await setDoc(docRef, updateData, { merge: true });

      console.log("Successfully saved to Firestore");

      // Update local state if current user exists
      if (user) {
        const updatedUser = { ...user, ...updateData };
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        console.log("Updated local user state");
      } else {
        console.log("No current user, creating new user object");
        const newUser = { uid: userId, ...updateData };
        setUser(newUser);
        localStorage.setItem("user", JSON.stringify(newUser));
      }

      return {
        success: true,
        userId,
        message: "Payment processed successfully",
      };
    } catch (error) {
      console.error("Payment processing error:", error);
      console.error("Error details:", {
        message: error.message,
        code: error.code,
        stack: error.stack,
      });

      return {
        success: false,
        error: error.message || "Payment processing failed",
      };
    }
  };

  // Enhanced generateId function with timestamp
  function generateId() {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substr(2, 9);
    return `user_${timestamp}_${randomStr}`;
  }

  // Simple ID generator for example
  function generateId() {
    return "user_" + Math.random().toString(36).substr(2, 9);
  }
  // return {
  //   handleCertificatePayment,
  //   loading,
  // };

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

  // ... (keep all your existing functions like register, donationFunction, etc.)

  const value = {
    user,
    setUser,
    donator,
    setDonator,
    loading,
    setLoading,
    // Certificate functions
    isEligibleForCertificate,
    updateCertificateStatus,
    handleCertificatePayment,
    handleCertificatePayment2,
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
