"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  Award,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Edit,
  Trash2,
  MessageCircle,
  User,
  GraduationCap,
  Globe,
  Home
} from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

interface StudentDetails {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  level: string
  subscription: string
  language: string
  progress: number
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  lastActivity?: string
  enrollments: number
  testAttempts: number
  averageScore: number
  createdAt: string
  achievements: any[]
  profileImage?: string
  fatherName?: string
  motherName?: string
  fatherOccupation?: string
  motherOccupation?: string
  dateOfBirth?: string
  religion?: string
  class?: string
  section?: string
  roll?: string
  admissionDate?: string
  primaryPhone?: string
  secondaryPhone?: string
  primaryEmail?: string
  secondaryEmail?: string
  streetAddress?: string
  houseName?: string
  houseNumber?: string
}

export default function StudentDetailsPage() {
  const { t } = useLanguage()
  const { user, isAuthenticated, isAdmin } = useAuth()
  const router = useRouter()
  const params = useParams()
  const studentId = params.id as string

  const [student, setStudent] = useState<StudentDetails | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStudentDetails = async () => {
      if (!isAuthenticated || !isAdmin || !studentId) return

      try {
        setLoading(true)
        const response = await apiClient.get(`/admin/users/${studentId}`)

        if (response.success && response.data) {
          const studentData = response.data as any

          const studentDetails: StudentDetails = {
            id: studentData.id,
            firstName: studentData.firstName || '',
            lastName: studentData.lastName || '',
            email: studentData.email,
            phone: studentData.phone,
            address: studentData.address,
            level: studentData.level || 'A1',
            subscription: studentData.subscriptionTier || 'FREE',
            language: studentData.language || 'French',
            progress: studentData.progress || 0,
            status: studentData.status || 'ACTIVE',
            lastActivity: studentData.lastLoginAt || studentData.lastActivityAt,
            enrollments: studentData._count?.courseEnrollments || 0,
            testAttempts: studentData._count?.testAttempts || 0,
            averageScore: studentData.averageScore || 0,
            createdAt: studentData.createdAt,
            achievements: studentData.achievements || [],
            profileImage: studentData.profileImage,
            fatherName: studentData.fatherName || 'Not provided',
            motherName: studentData.motherName || 'Not provided',
            fatherOccupation: studentData.fatherOccupation || 'Not provided',
            motherOccupation: studentData.motherOccupation || 'Not provided',
            dateOfBirth: studentData.dateOfBirth || 'Not provided',
            religion: studentData.religion || 'Not provided',
            class: studentData.class || 'Not assigned',
            section: studentData.section || 'Not assigned',
            roll: studentData.roll || 'Not assigned',
            admissionDate: studentData.admissionDate || studentData.createdAt,
            primaryPhone: studentData.phone || 'Not provided',
            secondaryPhone: studentData.secondaryPhone || 'Not provided',
            primaryEmail: studentData.email,
            secondaryEmail: studentData.secondaryEmail || 'Not provided',
            streetAddress: studentData.streetAddress || 'Not provided',
            houseName: studentData.houseName || 'Not provided',
            houseNumber: studentData.houseNumber || 'Not provided'
          }

          setStudent(studentDetails)
        }
      } catch (error) {
        console.error('Error fetching student details:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStudentDetails()
  }, [isAuthenticated, isAdmin, studentId])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="w-4 h-4 text-[hsl(var(--success))]" />
      case 'INACTIVE':
        return <XCircle className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
      case 'SUSPENDED':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <Clock className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800'
      case 'SUSPENDED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getSubscriptionColor = (subscription: string) => {
    switch (subscription) {
      case 'PRO':
        return 'bg-purple-100 text-purple-800'
      case 'PREMIUM':
        return 'bg-blue-100 text-blue-800'
      case 'ESSENTIAL':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleMessageStudent = () => {
    if (student) {
      router.push(`/admin/messages/compose?to=${student.id}&name=${student.firstName}+${student.lastName}&role=student`)
    }
  }

  const handleEditStudent = () => {
    // TODO: Implement edit functionality
    console.log('Edit student:', student)
  }

  const handleDeleteStudent = () => {
    // TODO: Implement delete functionality
    console.log('Delete student:', student)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[hsl(var(--card))] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-[hsl(var(--primary))] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[hsl(var(--muted-foreground))]">Loading student details...</p>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-[hsl(var(--card))] flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-[hsl(var(--muted-foreground))] mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[hsl(var(--foreground))] mb-2">Student not found</h2>
          <p className="text-[hsl(var(--muted-foreground))] mb-4">The student you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/admin/students')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Students
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--card))]">
      {/* Header */}
      <div className="bg-[hsl(var(--background))] border-b border-[hsl(var(--border))]">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.push('/admin/students')}
                className="p-2 hover:bg-[hsl(var(--card))]"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Student Details</h1>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Home / Students / {student.firstName} {student.lastName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={handleMessageStudent}
                className="flex items-center space-x-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message</span>
              </Button>
              <Button
                variant="outline"
                onClick={handleEditStudent}
                className="flex items-center space-x-2"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* About Me Card */}
          <Card className="bg-[hsl(var(--background))] border border-[hsl(var(--border))]">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-[hsl(var(--foreground))]">About Me</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Header */}
              <div className="text-center">
                <div className="relative inline-block">
                  <Avatar className="w-20 h-20 mx-auto">
                    <AvatarImage src={student.profileImage} />
                    <AvatarFallback className="bg-purple-100 text-[var(--color-tier-pro)] text-2xl font-bold">
                      {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1">
                    <Home className="w-3 h-3 text-white" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-[hsl(var(--foreground))] mt-3">
                  {student.firstName} {student.lastName}
                </h3>
                <p className="text-sm text-[hsl(var(--foreground))]0">Student</p>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">First Name</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.firstName}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Last Name</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.lastName}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Father Name</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.fatherName}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Mother Name</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.motherName}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Father Occupation</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.fatherOccupation}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Mother Occupation</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.motherOccupation}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Date of Birth</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.dateOfBirth}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Religion</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.religion}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Class</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.class}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Section</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.section}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Roll</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.roll}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Admission Date</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">
                    {student.admissionDate ? new Date(student.admissionDate as string).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information Card */}
          <Card className="bg-[hsl(var(--background))] border border-[hsl(var(--border))]">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-[hsl(var(--foreground))]">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Contact Header */}
              <div className="text-center">
                <h3 className="text-lg font-semibold text-[hsl(var(--foreground))]">Student</h3>
              </div>

              {/* Contact Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Primary Phone</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.primaryPhone}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Secondary Phone</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.secondaryPhone}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Primary Email</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.primaryEmail}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Secondary Email</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.secondaryEmail}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Address</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.address}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">Street Address</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.streetAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">House Name</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.houseName}</p>
                </div>
                <div>
                  <p className="text-xs text-[hsl(var(--foreground))]0 uppercase tracking-wide">House Number</p>
                  <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.houseNumber}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Academic Information */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-[hsl(var(--background))] border border-[hsl(var(--border))]">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-[hsl(var(--foreground))]">Academic Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Current Level</span>
                  <Badge variant="outline" className="font-medium">
                    {student.level}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Language</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.language}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Progress</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.progress}%</span>
                </div>
                <div className="w-full bg-[hsl(var(--muted))] rounded-full h-2">
                  <div
                    className="bg-[hsl(var(--primary))] h-2 rounded-full"
                    style={{ width: `${student.progress}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--background))] border border-[hsl(var(--border))]">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-[hsl(var(--foreground))]">Subscription & Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Subscription</span>
                  <Badge className={`${getSubscriptionColor(student.subscription)} font-medium`}>
                    {student.subscription}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Status</span>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(student.status)}
                    <Badge className={`${getStatusColor(student.status)} font-medium`}>
                      {student.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Enrollments</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.enrollments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Test Attempts</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.testAttempts}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--background))] border border-[hsl(var(--border))]">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-[hsl(var(--foreground))]">Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Average Score</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.averageScore}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Last Activity</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
                    {student.lastActivity ? new Date(student.lastActivity).toLocaleDateString() : 'Never'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Member Since</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">Achievements</span>
                  <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{student.achievements.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-end space-x-4">
          <Button
            variant="outline"
            onClick={handleDeleteStudent}
            className="text-[hsl(var(--destructive))] border-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Remove
          </Button>
          <Button
            onClick={handleEditStudent}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>
    </div>
  )
}
