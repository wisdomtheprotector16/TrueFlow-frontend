"use client";

import React, { useEffect, useState } from "react";

const PaystackPayment = ({ 
  email, 
  amount = 3000, 
  onSuccess, 
  onError, 
  onClose,
  disabled = false,
  children,
  className = "",
  publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "pk_test_defaultPublicKeyHere"
}) => {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Check if script is already loaded
    if (window.PaystackPop) {
      setIsScriptLoaded(true);
      return;
    }

    // Load Paystack script
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => {
      console.log("Paystack script loaded successfully.");
      setIsScriptLoaded(true);
    };
    script.onerror = () => {
      console.error("Failed to load Paystack script.");
      if (onError) {
        onError("Failed to load payment system. Please try again.");
      }
    };
    document.body.appendChild(script);

    return () => {
      // Clean up by removing the script tag when component unmounts
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [onError]);

  const handlePayment = () => {
    if (!email) {
      if (onError) {
        onError("Please enter your email address");
      }
      return;
    }

    if (!isScriptLoaded || typeof window.PaystackPop === "undefined") {
      if (onError) {
        onError("Payment system is not loaded. Please try again.");
      }
      return;
    }

    setIsProcessing(true);

    const PaystackPop = window.PaystackPop;
    const handler = PaystackPop.setup({
      key: publicKey,
      email: email,
      amount: amount * 100, // Amount in kobo
      currency: "NGN",
      callback: (response) => {
        try {
          if (response && response.reference) {
            console.log("Payment successful!", response);
            setIsProcessing(false);
            if (onSuccess) {
              onSuccess(response);
            }
          } else {
            console.error("Invalid response from Paystack:", response);
            setIsProcessing(false);
            if (onError) {
              onError("Payment failed. Please try again.");
            }
          }
        } catch (error) {
          console.error("Error in Paystack callback:", error);
          setIsProcessing(false);
          if (onError) {
            onError("An error occurred during payment processing.");
          }
        }
      },
      onClose: () => {
        console.log("Payment window closed.");
        setIsProcessing(false);
        if (onClose) {
          onClose();
        }
      },
    });

    handler.openIframe();
  };

  // If children are provided, render them as a clickable element
  if (children) {
    return React.cloneElement(children, {
      onClick: handlePayment,
      disabled: disabled || isProcessing || !isScriptLoaded,
      className: `${children.props.className || ''} ${className}`.trim()
    });
  }

  // Default button if no children provided
  return (
    <button
      onClick={handlePayment}
      disabled={disabled || isProcessing || !isScriptLoaded}
      className={`px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {isProcessing ? "Processing..." : `Pay ₦${amount.toLocaleString()}`}
    </button>
  );
};

export default PaystackPayment;