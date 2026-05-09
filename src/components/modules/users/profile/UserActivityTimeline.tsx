import React, { useEffect, useState } from 'react';
import { Calendar, Award, BookOpen, TestTube } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { apiClient } from '@/lib/api-client';
import type { EnhancedUser } from '@/types/user';
import styles from './UserActivityTimeline.module.css';

// Theme-aware icon wrapper
const ThemeIcon = ({ icon: Icon, className = "" }: { icon: React.ComponentType<{ className?: string }>; className?: string }) => (
  <Icon className={`w-4 h-4 text-slate-600 dark:text-slate-300 ${className}`} />
);

interface UserActivityTimelineProps {
  user: EnhancedUser;
}

interface Activity {
  id: string;
  type: 'test' | 'course' | 'achievement' | 'login' | 'registration';
  title: string;
  description: string;
  timestamp: string;
  data?: any;
}

const UserActivityTimeline: React.FC<UserActivityTimelineProps> = ({ user }) => {
  const { t } = useLanguage();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserActivity();
  }, [user.id]);

  const fetchUserActivity = async () => {
    try {
      setLoading(true);
      
      // For now, create activity from user data only
      // TODO: Implement real activity tracking API
      const userActivities: Activity[] = [
        {
          id: 'registration',
          type: 'registration',
          title: t("Inscription", "Registration"),
          description: t("Nouvel utilisateur", "New user"),
          timestamp: user.createdAt
        }
      ];

      // Add last login if available
      if (user.lastLoginAt) {
        userActivities.unshift({
          id: 'last_login',
          type: 'login',
          title: t("Dernière connexion", "Last Login"),
          description: t("Utilisateur connecté", "User logged in"),
          timestamp: user.lastLoginAt
        });
      }

      setActivities(userActivities);
    } catch (error) {
      console.error('Error fetching user activity:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'test': return TestTube;
      case 'course': return BookOpen;
      case 'achievement': return Award;
      case 'login': return Calendar;
      case 'registration': return Calendar;
      default: return Calendar;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return t("Hier", "Yesterday");
    if (diffDays < 7) return t(`Il y a ${diffDays} jours`, `${diffDays} days ago`);
    if (diffDays < 30) return t(`Il y a ${Math.floor(diffDays / 7)} semaines`, `${Math.floor(diffDays / 7)} weeks ago`);
    return date.toLocaleDateString('fr-FR');
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>{t("Activité récente", "Recent Activity")}</h3>
        <div className="text-center py-4 text-muted-foreground">
          <p>{t("Chargement...", "Loading...")}</p>
        </div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>{t("Activité récente", "Recent Activity")}</h3>
        <div className="text-center py-4 text-muted-foreground">
          <Calendar size={48} className="mx-auto mb-4 opacity-50" />
          <p>{t("Aucune activité récente", "No recent activity")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Activité récente", "Recent Activity")}</h3>
      <div className={styles.timeline}>
        {activities.map((activity, index) => (
          <div key={activity.id} className={styles.activity}>
            <div className={styles.activityIcon}>
              <ThemeIcon icon={getActivityIcon(activity.type)} />
            </div>
            <div className={styles.activityContent}>
              <h4 className={styles.activityTitle}>{activity.title}</h4>
              <p className={styles.activityDesc}>{activity.description}</p>
              <span className={styles.activityTime}>{formatTime(activity.timestamp)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserActivityTimeline;
