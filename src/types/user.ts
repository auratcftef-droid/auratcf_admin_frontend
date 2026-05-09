export interface EnhancedUser {
  id: string
  firstName: string
  lastName: string
  email: string  // ← Ensure email is included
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
  completedTests: number  // ← Added completed tests count
  averageScore: number
  createdAt: string
  achievements: any[]
  profileImage?: string
  role: 'USER' | 'STUDENT' | 'JUNIOR_MANAGER' | 'SENIOR_MANAGER' | 'ADMIN'
  subscriptionTier?: string
  lastLoginAt?: string
  isOnline?: boolean  // ← Added online status
  // Admin-specific content creation metrics
  createdLiveSessions?: number
  createdCourses?: number
  createdTests?: number
  tcfTefSimulations?: number
  oneOnOneSessions?: number
  _count?: {
    courseEnrollments?: number
    testAttempts?: number
    createdLiveSessions?: number
    createdCourses?: number
    createdTests?: number
  }
}

export interface UserPaginationData {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface UserStats {
  totalStudents: number
  activeStudents: number
  averageProgress: number
  totalEnrollments: number
  completedCourses: number
  eligibleTCF: number
  totalUsers: number
  onlineUsers: number
  suspendedUsers: number
  premiumSubscribers: number
  averageScore: number
  newThisMonth: number
  tutorsCount: number
  adminsCount: number
  monthlyGrowth: number
}
