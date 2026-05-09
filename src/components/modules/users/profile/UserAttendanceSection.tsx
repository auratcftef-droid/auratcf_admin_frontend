import React, { useEffect, useState } from 'react';
import { Calendar, Clock, TrendingUp, Users, Video, BookOpen, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmeraldLoader } from '@/components/shared/utils/EmeraldLoader';
import type { EnhancedUser } from '@/types/user';
import styles from './UserAttendanceSection.module.css';

// Theme-aware icon wrapper
const ThemeIcon = ({ icon: Icon, className = "" }: { icon: React.ComponentType<{ className?: string }>; className?: string }) => (
  <Icon className={`w-4 h-4 text-slate-600 dark:text-slate-300 ${className}`} />
);

interface LiveSessionAttendance {
  sessionId: string;
  sessionTitle: string;
  courseName: string;
  courseTitle: string;
  scheduledTime: string;
  duration: number;
  attended: boolean;
  instructorName: string;
  joinTime?: string;
  leaveTime?: string;
  attendanceDuration?: number;
}

interface MonthlyAttendanceData {
  month: string;
  totalSessions: number;
  attendedSessions: number;
  missedSessions: number;
  attendanceRate: number;
}

interface UserAttendanceSectionProps {
  user: EnhancedUser;
}

const UserAttendanceSection: React.FC<UserAttendanceSectionProps> = ({ user }) => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState<MonthlyAttendanceData[]>([]);
  const [recentSessions, setRecentSessions] = useState<LiveSessionAttendance[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLiveAttendanceData();
  }, [user.id]);

  const fetchLiveAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch monthly attendance from live sessions
      const monthlyResponse = await apiClient.get(`/admin/users/${user.id}/live-attendance/monthly`);
      
      // Fetch recent live sessions attendance
      const sessionsResponse = await apiClient.get(`/admin/users/${user.id}/live-attendance/sessions`);

      if (monthlyResponse.success && sessionsResponse.success) {
        setMonthlyData(monthlyResponse.data as MonthlyAttendanceData[]);
        setRecentSessions(sessionsResponse.data as LiveSessionAttendance[]);
      } else {
        throw new Error('Failed to fetch live attendance data');
      }
    } catch (error: any) {
      console.error('Error fetching live attendance data:', error);
      setError(error?.response?.data?.error?.message || error?.message || 'Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ThemeIcon icon={Video} />
            {t("Assiduité aux classes en direct", "Live Class Attendance")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <EmeraldLoader message={t("Chargement des données d'assiduité...", "Loading attendance data...")} />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ThemeIcon icon={Video} />
            {t("Assiduité aux classes en direct", "Live Class Attendance")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-500">{t("Erreur de chargement", "Loading Error")}</p>
            <p className="text-sm text-muted-foreground mt-2">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalSessions = monthlyData.reduce((sum, month) => sum + month.totalSessions, 0);
  const totalAttended = monthlyData.reduce((sum, month) => sum + month.attendedSessions, 0);
  const overallAttendanceRate = totalSessions > 0 ? Math.round((totalAttended / totalSessions) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ThemeIcon icon={Video} />
          {t("Assiduité aux classes en direct", "Live Class Attendance")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Attendance Stats */}
        <div className={styles.attendanceStats}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <ThemeIcon icon={Users} />
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>{overallAttendanceRate}%</p>
              <p className={styles.statLabel}>{t("Taux de présence", "Attendance Rate")}</p>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <ThemeIcon icon={Video} />
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>{totalAttended}/{totalSessions}</p>
              <p className={styles.statLabel}>{t("Classes assistées", "Classes Attended")}</p>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <ThemeIcon icon={AlertCircle} />
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>{totalSessions - totalAttended}</p>
              <p className={styles.statLabel}>{t("Classes manquées", "Classes Missed")}</p>
            </div>
          </div>
        </div>

        {/* Attendance Chart */}
        {monthlyData.length > 0 && (
          <div className={styles.chartSection}>
            <h4 className={styles.chartTitle}>{t("Assiduité mensuelle des classes en direct", "Monthly Live Class Attendance")}</h4>
            <div className={styles.chart}>
              {monthlyData.map((month, index) => (
                <div key={index} className={styles.monthBar}>
                  <div className={styles.barContainer}>
                    <div 
                      className={styles.presentBar}
                      style={{ height: `${(month.attendedSessions / month.totalSessions) * 100}%` }}
                    />
                    <div 
                      className={styles.absentBar}
                      style={{ height: `${(month.missedSessions / month.totalSessions) * 100}%` }}
                    />
                  </div>
                  <span className={styles.monthLabel}>{month.month}</span>
                  <div className={styles.monthStats}>
                    <span className={styles.presentCount}>{month.attendedSessions}</span>
                    <span className={styles.absentCount}>{month.missedSessions}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Live Sessions */}
        <div className={styles.recentSessions}>
          <h4 className={styles.recentTitle}>{t("Classes en direct récentes", "Recent Live Classes")}</h4>
          <div className={styles.sessionList}>
            {recentSessions.length > 0 ? (
              recentSessions.map((session) => (
                <div key={session.sessionId} className={styles.sessionItem}>
                  <div className={styles.sessionInfo}>
                    <div className={styles.sessionHeader}>
                      <span className={styles.sessionName}>{session.sessionTitle}</span>
                      <span className={`${styles.sessionStatus} ${styles[session.attended ? 'present' : 'absent']}`}>
                        {session.attended ? 
                          t("Présent", "Present") : 
                          t("Absent", "Absent")
                        }
                      </span>
                    </div>
                    <div className={styles.sessionDetails}>
                      <div className={styles.courseInfo}>
                        <BookOpen size={12} />
                        <span>{session.courseTitle}</span>
                      </div>
                      <div className={styles.timeInfo}>
                        <Calendar size={12} />
                        <span>{new Date(session.scheduledTime).toLocaleDateString('fr-FR')} {new Date(session.scheduledTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className={styles.durationInfo}>
                        <Clock size={12} />
                        <span>{session.duration} {t("minutes", "minutes")}</span>
                      </div>
                      {session.instructorName && (
                        <div className={styles.instructorInfo}>
                          <Users size={12} />
                          <span>{session.instructorName}</span>
                        </div>
                      )}
                      {session.attended && session.attendanceDuration && (
                        <div className={styles.attendanceDuration}>
                          <Clock size={12} />
                          <span>{t("Présent pour", "Attended for")} {session.attendanceDuration} {t("minutes", "minutes")}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                <Video size={48} className="mx-auto mb-4 opacity-50" />
                <p>{t("Aucune classe en direct récente", "No recent live classes")}</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserAttendanceSection;
