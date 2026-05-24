import { LucideIcon } from 'lucide-react';

export interface DashboardStat {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isUp: boolean;
  };
  color: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalRevenue: number;
  engagementRate: number;
  newSignups: number;
  growth: number;
  /** Published courses count (admin API) */
  totalCourses?: number;
  /** Published tests count */
  totalTests?: number;
  /** Users with role STUDENT */
  totalStudents?: number;
  /** Approximate completion / success rate from attempts */
  successRate?: number;
  userGrowthRate?: number;
}

export interface RecentActivity {
  id: string;
  user: {
    name: string;
    avatar?: string;
    role: string;
  };
  action: string;
  target?: string;
  timestamp: string;
  type: 'enrollment' | 'completion' | 'payment' | 'system' | 'login';
}

export interface LiveSession {
  id: string;
  title: string;
  tutor: string;
  studentsCount: number;
  startTime: string;
  status: 'upcoming' | 'live' | 'ended';
  thumbnail?: string;
}

export interface BusinessMetric {
  label: string;
  value: number;
  previousValue: number;
  change: number;
}

export interface DashboardData {
  stats: DashboardStats;
  activities: RecentActivity[];
  liveSessions: LiveSession[];
  businessMetrics: BusinessMetric[];
  isLoading: boolean;
}
