import React from 'react';
import { Video, Users, PlayCircle, Clock } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { LiveSession } from '@/types/dashboard';
import styles from './LiveSessionsWidget.module.css';

interface LiveSessionsWidgetProps {
  sessions: LiveSession[];
}

const LiveSessionsWidget: React.FC<LiveSessionsWidgetProps> = ({ sessions }) => {
  const { t } = useLanguage();

  const getStatusClass = (status: string) => {
    switch(status.toLowerCase()) {
      case 'live': return styles.statusLive;
      case 'upcoming': return styles.statusUpcoming;
      case 'ended': return styles.statusEnded;
      default: return styles.statusUpcoming;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <Video size={16} className={styles.headerIcon} />
          {t("admin.dashboard.liveSessions", "Live Sessions")}
          <span className={styles.badge}>{sessions ? sessions.length : 0}</span>
        </h2>
      </div>

      <div className={styles.content}>
        {sessions && sessions.length > 0 ? (
          sessions.map((session) => (
            <div key={session.id} className={styles.sessionCard}>
              <div className={styles.sessionInfo}>
                <h3 className={styles.sessionTitle}>{session.title}</h3>
                <p className={styles.instructor}>{session.tutor}</p>
                
                <div className={styles.metaData}>
                  <div className={styles.metaItem}>
                    <Users size={12} />
                    <span>{session.studentsCount || 0}</span>
                  </div>
                  <div className={styles.metaItem}>
                    <Clock size={12} />
                    <span>{session.startTime ? new Date(session.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className={styles.sessionAction}>
                <span className={`${styles.statusBadge} ${getStatusClass(session.status)}`}>
                  {session.status === 'live' && <span className={styles.pulse} />}
                  {session.status}
                </span>
                {session.status === 'live' && (
                  <button className={styles.joinBtn}>
                    <PlayCircle size={16} />
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <Video size={32} className={styles.emptyIcon} />
            <p>{t("admin.dashboard.noLiveSessions", "No active live sessions")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveSessionsWidget;
