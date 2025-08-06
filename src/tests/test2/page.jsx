"use client";

import React, { useState, useEffect } from "react";
import { Connection, PublicKey, Keypair } from "@solana/web3.js";
import { useRouter } from "next/navigation";
import BigNumber from "bignumber.js";

// Use Solana Devnet RPC endpoint
const DEVNET_RPC_ENDPOINT = "https://api.devnet.solana.com";

const SolanaPayCheckout = ({ amount = 3 }) => {
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [generatedAddress, setGeneratedAddress] = useState(null);
  const [reference, setReference] = useState(null);
  const router = useRouter();

  // Use a test SPL token address on Devnet
  const TEST_TOKEN_ADDRESS = "Your_Test_Token_Address_Here"; // Replace with a test token address on Devnet

  useEffect(() => {
    // Validate inputs before proceeding
    if (!amount || amount <= 0) {
      console.error("Invalid amount");
      setPaymentStatus("error");
      return;
    }

    const generatePaymentRequest = async () => {
      try {
        // Generate a new wallet address for this transaction
        const keypair = Keypair.generate();
        const generatedAddress = keypair.publicKey;
        setGeneratedAddress(generatedAddress);

        // Generate a reference public key
        const referenceKeypair = Keypair.generate();
        const referencePublicKey = referenceKeypair.publicKey;
        setReference(referencePublicKey);

        // Start monitoring for the transaction
        monitorPayment(generatedAddress, referencePublicKey);
      } catch (error) {
        console.error("Error generating payment request:", error);
        setPaymentStatus("error");
      }
    };

    generatePaymentRequest();
  }, [amount]);

  const monitorPayment = async (generatedAddress, referenceToCheck) => {
    try {
      // Use the Solana Devnet RPC endpoint
      const connection = new Connection(DEVNET_RPC_ENDPOINT, {
        commitment: "confirmed",
        confirmTransactionInitialTimeout: 60000, // 60 seconds
      });

      console.log(
        "Monitoring for payment to address:",
        generatedAddress.toString()
      );

      let retries = 0;
      const maxRetries = 30; // Retry for 5 minutes (30 * 10 seconds)
      const interval = 10000; // Poll every 10 seconds

      const pollTransaction = async () => {
        try {
          // Poll for the transaction
          const signatures = await connection.getSignaturesForAddress(
            generatedAddress
          );
          if (signatures.length > 0) {
            console.log("Transaction found:", signatures[0].signature);

            // If we get here, the payment was successful
            setPaymentStatus("confirmed");

            // Redirect to dashboard
            setTimeout(() => {
              router.push("/dashboard");
            }, 2000);
          } else {
            if (retries < maxRetries) {
              console.log(
                `Payment not found yet. Retrying in ${
                  interval / 1000
                } seconds... (Attempt ${retries + 1}/${maxRetries})`
              );
              retries++;
              setTimeout(pollTransaction, interval);
            } else {
              console.error("Payment not found after maximum retries");
              setPaymentStatus("error");
            }
          }
        } catch (error) {
          console.error("Error polling transaction:", error);
          setPaymentStatus("error");
        }
      };

      // Start polling
      pollTransaction();
    } catch (error) {
      console.error("Error monitoring payment:", error);

      // Add more detailed error logging
      if (error.message && error.message.includes("403")) {
        console.error(
          "RPC access forbidden. Consider using a paid RPC endpoint."
        );
      }

      // If the payment wasn't found or wasn't valid, keep polling
      setTimeout(
        () => monitorPayment(generatedAddress, referenceToCheck),
        5000
      );
    }
  };

  // Show appropriate UI based on payment status
  const renderPaymentUI = () => {
    switch (paymentStatus) {
      case "pending":
        return (
          <div className="text-center">
            <p className="mb-4 text-lg font-semibold">
              Send {amount} Test Tokens to the following address:
            </p>
            <div className="bg-gray-100 p-4 rounded-lg mb-4">
              <p className="text-sm font-mono break-all">
                {generatedAddress?.toString()}
              </p>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Reference: {reference?.toString()}
            </p>
            <p className="text-sm text-gray-500">Waiting for payment...</p>
          </div>
        );
      case "confirmed":
        return (
          <div className="text-center">
            <p className="text-green-600 font-bold mb-2">Payment Confirmed!</p>
            <p>Redirecting to dashboard...</p>
          </div>
        );
      case "error":
        return (
          <div className="text-center">
            <p className="text-red-600 font-bold mb-2">
              Error processing payment
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-darkgreen text-white rounded hover:bg-blue-600 transition duration-200"
            >
              Try Again
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-6">
          Checkout with Solana Pay (Devnet)
        </h2>
        <p className="text-lg text-center mb-6">Amount: {amount} Test Tokens</p>
        {renderPaymentUI()}
      </div>
    </div>
  );
};

export default SolanaPayCheckout;
