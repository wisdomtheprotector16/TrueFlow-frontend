// import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

// app/layout.jsx
// import { Providers } from "@/providers";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
export default function RootLayout({ children }) {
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
