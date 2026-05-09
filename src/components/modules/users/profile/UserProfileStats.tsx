import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock, TestTube, Volume2, Globe } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { apiClient } from '@/lib/api-client';
import type { EnhancedUser } from '@/types/user';
import styles from './UserProfileStats.module.css';

// Theme-aware icon wrapper
const ThemeIcon = ({ icon: Icon, className = "" }: { icon: React.ComponentType<{ className?: string }>; className?: string }) => (
  <Icon className={`w-4 h-4 text-slate-600 dark:text-slate-300 ${className}`} />
);

interface UserProfileStatsProps {
  user: EnhancedUser;
}

const UserProfileStats: React.FC<UserProfileStatsProps> = ({ user }) => {
  const { t } = useLanguage();
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserStats();
  }, [user.id]);

  const fetchUserStats = async () => {
    try {
      setLoading(true);
      
      // Fetch real user statistics from database
      const response = await apiClient.get(`/admin/users/${user.id}/stats`);
      const data = (response.data as any)?.data || (response.data as any) || {};

      const userStats = [
        {
          icon: <ThemeIcon icon={TestTube} />,
          value: data.testsCompleted || 0,
          label: t("Tests complétés", "Completed Tests"),
        },
        {
          icon: <ThemeIcon icon={Volume2} />,
          value: data.voiceSimulationsCompleted || 0,
          label: t("Simulations vocales", "Voice Simulations"),
        },
        {
          icon: <ThemeIcon icon={Globe} />,
          value: data.immigrationSimulationsCompleted || 0,
          label: t("Simulations immigration", "Immigration Simulations"),
        },
        {
          icon: <ThemeIcon icon={BookOpen} />,
          value: data.coursesCompleted || 0,
          label: t("Cours complétés", "Courses Completed"),
        },
        {
          icon: <ThemeIcon icon={Calendar} />,
          value: data.tcfTefCompleted || 0,
          label: t("TCF/TEF complétés", "TCF/TEF Completed"),
        },
        {
          icon: <ThemeIcon icon={Clock} />,
          value: user.lastLoginAt ? 
            new Date(user.lastLoginAt).toLocaleDateString('fr-FR') : 
            t("Jamais", "Never"),
          label: t("Dernière connexion", "Last Login"),
        }
      ];

      setStats(userStats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      // Fallback to basic stats
      const fallbackStats = [
        {
          icon: <ThemeIcon icon={TestTube} />,
          value: user.completedTests || 0,
          label: t("Tests complétés", "Completed Tests"),
        },
        {
          icon: <ThemeIcon icon={BookOpen} />,
          value: user.enrollments || 0,
          label: t("Cours inscrits", "Enrolled Courses"),
        },
        {
          icon: <ThemeIcon icon={Clock} />,
          value: user.lastLoginAt ? 
            new Date(user.lastLoginAt).toLocaleDateString('fr-FR') : 
            t("Jamais", "Never"),
          label: t("Dernière connexion", "Last Login"),
        }
      ];
      setStats(fallbackStats);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>{t("Statistiques", "Statistics")}</h3>
        <div className="text-center py-4 text-muted-foreground">
          <p>{t("Chargement...", "Loading...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Statistiques", "Statistics")}</h3>
      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div key={index} className={styles.statCard}>
            <div className={styles.statIcon}>
              {stat.icon}
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>
                {stat.value}
              </p>
              <p className={styles.statLabel}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserProfileStats;
