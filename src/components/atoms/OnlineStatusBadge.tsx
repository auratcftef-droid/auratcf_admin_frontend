import React from 'react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import styles from './OnlineStatusBadge.module.css';

interface OnlineStatusBadgeProps {
  isOnline: boolean;
  lastActivity?: string;
}

const OnlineStatusBadge: React.FC<OnlineStatusBadgeProps> = ({ isOnline, lastActivity }) => {
  const { t } = useLanguage();
  
  const getStatusLabel = () => {
    if (isOnline) {
      return t("common.status.online", "En ligne");
    } else {
      return t("common.status.offline", "Hors ligne");
    }
  };

  const statusClass = isOnline ? 'online' : 'offline';

  return (
    <span className={`${styles.badge} ${styles[statusClass]}`}>
      <span className={styles.dot} />
      {getStatusLabel()}
    </span>
  );
};

export default OnlineStatusBadge;
