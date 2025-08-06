"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { User, GraduationCap, Calendar, Shield, CheckCircle, XCircle, LogOut } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"

export default function Dashboard() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Log missing properties to console
    if (user) {
      const expectedProperties = [
        "id",
        "uid",
        "fullName",
        "email",
        "department",
        "faculty",
        "level",
        "userCode",
        "educationalStatus",
        "profileComplete",
        "emailVerified",
        "isPaidCertificate",
        "isActive",
        "createdAt",
        "updatedAt",
      ]

      expectedProperties.forEach((prop) => {
        if (!user.hasOwnProperty(prop) || user[prop] === undefined || user[prop] === null) {
          console.warn(`Missing or null property: ${prop}`)
        }
      })
    }
  }, [user])

  // Redirect if not authenticated
  // useEffect(() => {
  //   if (!loading && !user) {
  //     router.push("/donation-page")
  //   }
  // }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-600">Loading dashboard...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect
  }

  const formatDate = (dateString) => {
    if (!dateString) return "Not available"
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch (error) {
      console.warn("Invalid date format:", dateString)
      return "Invalid date"
    }
  }

  const getStatusColor = (status) => {
    if (status === true || status === "true") return "bg-green-100 text-green-800"
    if (status === false || status === "false") return "bg-red-100 text-red-800"
    return "bg-gray-100 text-gray-800"
  }

  const getStatusIcon = (status) => {
    if (status === true || status === "true") return <CheckCircle className="w-4 h-4" />
    if (status === false || status === "false") return <XCircle className="w-4 h-4" />
    return <Shield className="w-4 h-4" />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-sm text-slate-500">Welcome back, {user?.fullName?.split(" ")[0] || "User"}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Profile Information */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">Full Name</label>
                  <p className="text-slate-900 font-medium">{user?.fullName || "Not provided"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">User Code</label>
                  <p className="text-slate-900 font-mono">{user?.userCode || "Not assigned"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Email</label>
                  <p className="text-slate-900">{user?.email || "Not provided"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">User ID</label>
                  <p className="text-slate-900 font-mono text-sm">{user?.id || user?.uid || "Not available"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Account Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Profile Complete</span>
                <Badge className={getStatusColor(user?.profileComplete)}>
                  {getStatusIcon(user?.profileComplete)}
                  {user?.profileComplete ? "Complete" : "Incomplete"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Email Verified</span>
                <Badge className={getStatusColor(user?.emailVerified)}>
                  {getStatusIcon(user?.emailVerified)}
                  {user?.emailVerified ? "Verified" : "Unverified"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Account Active</span>
                <Badge className={getStatusColor(user?.isActive)}>
                  {getStatusIcon(user?.isActive)}
                  {user?.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Paid Certificate</span>
                <Badge className={getStatusColor(user?.isPaidCertificate)}>
                  {getStatusIcon(user?.isPaidCertificate)}
                  {user?.isPaidCertificate === "true" ? "Paid" : "Unpaid"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Academic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Academic Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-sm font-medium text-slate-600">Department</label>
                <p className="text-slate-900 capitalize">{user?.department || "Not specified"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Faculty</label>
                <p className="text-slate-900 capitalize">{user?.faculty?.replace("-", " ") || "Not specified"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Level</label>
                <p className="text-slate-900">{user?.level ? `${user.level} Level` : "Not specified"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Institution</label>
                <p className="text-slate-900 uppercase">{user?.educationalStatus || "Not specified"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Account Timeline */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Account Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">Account Created</label>
                  <p className="text-slate-900">{formatDate(user?.createdAt)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Last Updated</label>
                  <p className="text-slate-900">{formatDate(user?.updatedAt)}</p>
                </div>
              </div>
              {user?.tempPassword && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-amber-800">Temporary Password</span>
                  </div>
                  <p className="text-sm text-amber-700">
                    Your temporary password is:{" "}
                    <code className="bg-amber-100 px-2 py-1 rounded font-mono">{user.tempPassword}</code>
                  </p>
                  <p className="text-xs text-amber-600 mt-1">Please change this password as soon as possible.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
