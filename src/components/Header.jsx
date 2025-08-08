"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";

const Header = () => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <header className=" border-b border-gray-200 z-50 ">
      <div className=" mx-auto px-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-amber-200 rounded-xl flex items-center justify-center shadow-lg">
              <img
                src="/logo.png"
                alt="Mission:BRAIN Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="ml-3">
              <h1 className="text-sm md:text-xl font-bold text-gray-200">
                Mission:BRAIN
              </h1>
              <p className="text-[8px] md:text-xs text-gray-100">
                Advancing Neuroscience in Africa
              </p>
            </div>
          </div>

          {!isHomePage && (
            <Link href="/">
              <button
                className={`flex items-center gap-1 p-2 rounded-full transition-colors ${
                  isHomePage
                    ? "bg-gray-100 text-gray-400 cursor-default"
                    : "bg-amber-100 text-amber-600 hover:bg-amber-200"
                }`}
                aria-label="Home"
                disabled={isHomePage}
              >
                <Home className="w-5 h-5" />
                <span>Home</span>
              </button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};


export const HeaderDark = () => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <header className="border-b border-gray-700 z-50 my-2">
      <div className="mx-auto px-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center shadow-lg">
              <img
                src="/logo.png"
                alt="Mission:BRAIN Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="ml-3">
              <h1 className="text-sm md:text-xl font-bold text-gray-700">
                Mission:BRAIN
              </h1>
              <p className="text-[8px] md:text-xs text-gray-800">
                Advancing Neuroscience in Africa
              </p>
            </div>
          </div>

          {!isHomePage && (
            <Link href="/">
              <button
                className={`flex items-center gap-1 p-2 rounded-full transition-colors ${
                  isHomePage
                    ? "bg-gray-700 text-gray-500 cursor-default"
                    : "bg-amber-900 text-amber-300 hover:bg-amber-800"
                }`}
                aria-label="Home"
                disabled={isHomePage}
              >
                <Home className="w-5 h-5" />
                <span>Home</span>
              </button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
export default Header;
