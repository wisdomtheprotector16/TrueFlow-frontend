// app/api/donation/route.js
import { db } from "@/lib/firebase"; // Adjust path as needed
import { doc, setDoc, getDoc } from "firebase/firestore";

export async function POST(request) {
  try {
    const { email, fullname, amount } = await request.json();

    // Validate required fields
    if (!email || !fullname || !amount) {
      return Response.json(
        { 
          error: "Missing required fields: email, fullname, and amount are required" 
        }, 
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json(
        { error: "Invalid email format" }, 
        { status: 400 }
      );
    }

    // Validate amount
    if (isNaN(amount) || parseFloat(amount) <= 0) {
      return Response.json(
        { error: "Invalid amount" }, 
        { status: 400 }
      );
    }

    // Check if donator already exists
    const donatorRef = doc(db, "donations", email);
    const existingDonator = await getDoc(donatorRef);

    if (existingDonator.exists()) {
      // Update existing donation
      const existingData = existingDonator.data();
      const updatedDonation = {
        ...existingData,
        lastDonationAmount: parseFloat(amount),
        totalDonations: (existingData.totalDonations || 0) + parseFloat(amount),
        lastDonationDate: new Date().toISOString(),
        donationHistory: [
          ...(existingData.donationHistory || []),
          {
            amount: parseFloat(amount),
            date: new Date().toISOString(),
          }
        ]
      };

      await setDoc(donatorRef, updatedDonation);

      return Response.json({
        success: true,
        message: "Donation updated successfully",
        user: {
          email: updatedDonation.email,
          fullname: updatedDonation.fullname,
          totalDonations: updatedDonation.totalDonations,
          lastDonationAmount: updatedDonation.lastDonationAmount,
        }
      });
    } else {
      // Create new donator record
      const newDonation = {
        email: email.toLowerCase().trim(),
        fullname: fullname.trim(),
        totalDonations: parseFloat(amount),
        lastDonationAmount: parseFloat(amount),
        firstDonationDate: new Date().toISOString(),
        lastDonationDate: new Date().toISOString(),
        donationHistory: [
          {
            amount: parseFloat(amount),
            date: new Date().toISOString(),
          }
        ],
        createdAt: new Date().toISOString(),
      };

      await setDoc(donatorRef, newDonation);

      return Response.json({
        success: true,
        message: "Donation created successfully",
        user: {
          email: newDonation.email,
          fullname: newDonation.fullname,
          totalDonations: newDonation.totalDonations,
          lastDonationAmount: newDonation.lastDonationAmount,
        }
      }, { status: 201 });
    }

  } catch (error) {
    console.error("Donation API error:", error);
    
    // Handle specific Firebase errors
    if (error.code === 'permission-denied') {
      return Response.json(
        { error: "Permission denied. Check your Firebase rules." }, 
        { status: 403 }
      );
    }
    
    if (error.code === 'unavailable') {
      return Response.json(
        { error: "Service temporarily unavailable. Please try again." }, 
        { status: 503 }
      );
    }

    return Response.json(
      { 
        error: "Internal server error. Please try again later." 
      }, 
      { status: 500 }
    );
  }
}

// Optional: Add other HTTP methods if needed
export async function GET() {
  return Response.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}

export async function PUT() {
  return Response.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}

export async function DELETE() {
  return Response.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}