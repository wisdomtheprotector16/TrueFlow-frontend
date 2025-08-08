"use client"

// import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

// app/layout.jsx
// import { Providers } from "@/providers";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { useEffect } from "react";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";


export default function RootLayout({ children }) {
  useEffect(() => {
    // Only run on client side
    if (typeof window !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);

      // Enable scroll normalization
      ScrollTrigger.normalizeScroll(true);

      // Optional: Add configuration
      // ScrollTrigger.normalizeScroll({
      //   type: "touch,wheel,pointer",
      //   momentum: self => Math.min(3, self.velocityY / 1000),
      // })

      return () => {
        // Cleanup
        ScrollTrigger.normalizeScroll(false);
        ScrollTrigger.getAll().forEach((instance) => instance.kill());
      };
    }
  }, []);
  return (
    <html lang="en">
      {/* <body className=" h-screen overflow-y-hidden flex flex-col"> */}
      <body className=" ">
        <div className="">
          <AuthProvider>
            <DataProvider>{children}</DataProvider>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
