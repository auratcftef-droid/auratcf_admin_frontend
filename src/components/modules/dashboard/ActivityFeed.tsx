import React from 'react';
import { Clock } from 'lucide-react';
import { RecentActivity } from '@/types/dashboard';
import { useLanguage } from '@/components/language-provider';
import UserAvatar from '@/components/atoms/UserAvatar';
import styles from './ActivityFeed.module.css';

interface ActivityFeedProps {
  activities: RecentActivity[];
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  const { t } = useLanguage();

  const getActionColor = (type: string) => {
    switch (type) {
      case 'enrollment': return '#8b5cf6';
      case 'completion': return '#10b981';
      case 'payment': return '#f97316';
      case 'system': return '#ef4444';
      default: return '#3b82f6';
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffInDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(diffInDays, 'day');
    } catch {
      return isoString;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t("admin.dashboard.recentActivity", "Recent Activity")}</h2>
      </div>
      
      <div className={styles.feed}>
        {activities && activities.length > 0 ? (
          activities.map((activity, index) => (
            <div key={activity.id || index} className={styles.item}>
              <div className={styles.timeline}>
                <div className={styles.dot} style={{ backgroundColor: getActionColor(activity.type) }} />
                {index !== activities.length - 1 && <div className={styles.line} />}
              </div>
              
              <div className={styles.content}>
                <div className={styles.avatarWrapper}>
                   <UserAvatar 
                      firstName={activity.user?.name || 'System'} 
                      imageUrl={activity.user?.avatar}
                      size="sm"
                   />
                </div>
                
                <div className={styles.details}>
                  <p className={styles.message}>
                    <span className={styles.name}>{activity.user?.name || 'System'}</span>{' '}
                    <span className={styles.action}>{activity.action}</span>
                  </p>
                  <p className={styles.timeWrapper}>
                    <Clock size={10} className={styles.timeIcon} />
                    <span className={styles.time}>{formatTime(activity.timestamp)}</span>
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className={styles.empty}>
            <p>{t("admin.dashboard.noActivity", "No recent activity")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
