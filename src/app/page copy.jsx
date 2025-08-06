import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Heart, ArrowRight, Calendar, Target } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";

export default function DonationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br bg-amber-50">
      
      {/* Fixed Header */}
      <Header />
      {/* </div> */}

      {/* Main Content - grows to push footer down */}
      <main className="mx-auto px-4 pt-24 pb-8 max-w-md flex-1">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Calendar className="w-4 h-4" />
            Today's Event
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
            Join Our Mission
          </h2>
        </div>

        {/* Action Buttons */}
        <div className="space-y-6">
          {/* Purchase Membership */}
          <Card className="border-0 bg-gradient-to-r from-amber-500 to-amber-400 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
            <Link href="/member-form">
              <CardContent className="p-0">
                <Button
                  className="w-full h-20 bg-transparent hover:bg-white/10 text-white text-lg font-semibold rounded-2xl border-0 shadow-none"
                  size="lg"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="text-lg font-bold">
                          Become a member
                        </div>
                        <div className="text-sm opacity-90">
                          Join our community
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-6 h-6" />
                  </div>
                </Button>
              </CardContent>
            </Link>
          </Card>

          {/* Make Donation */}
          <Card className="border-2 border-gray-900 bg-gray-900 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
            <Link href="/donation">
              <CardContent className="p-0">
                <Button
                  className="w-full h-20 bg-transparent hover:bg-white/10 text-white text-lg font-semibold rounded-2xl border-0 shadow-none"
                  size="lg"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center">
                        <Heart className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-left">
                        <div className="text-lg font-bold">Make Donation</div>
                        <div className="text-sm opacity-90">
                          Support the cause
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-6 h-6" />
                  </div>
                </Button>
              </CardContent>
            </Link>
          </Card>
        </div>
      </main>

     
    </div>
  );
}
