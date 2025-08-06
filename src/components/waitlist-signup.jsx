"use client"

import { useState } from "react";
import WaitlistForm from "./waitlist-form";
import Button from "@/components/Button"


// Main WaitlistSignup component
export default function WaitlistSignup() {
  const [waitlistCount, setWaitlistCount] = useState(0);

  const handleSuccess = (count) => {
    setWaitlistCount(count + 100);
  };

  return (
    <div className="w-full max-w-xl mx-auto p-8 flex flex-col justify-between min-h-screen">
      <div className="flex-1 flex flex-col justify-center items-center text-center">
        <div>
          <h2 className="text-4xl sm:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-br from-gray-200 to-gray-600">
            Join Our Product Launch Waitlist
          </h2>
        </div>
        <div>
          <p className="text-lg sm:text-xl mb-8 text-gray-300">
            Be part of something truly extraordinary. Join thousands of others
            already gaining early access to our revolutionary new product.
          </p>
        </div>
        <div className="w-full">
          <WaitlistForm onSuccess={handleSuccess} />
        </div>
        <div className="mt-4">
          <Button variant="special">
            Become a Member
          </Button>
        </div>
      
      </div>
      <div className="pt-8 flex justify-center space-x-6"></div>
    </div>
  );
}