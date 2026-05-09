import React from 'react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import styles from './StatusBadge.module.css';

interface StatusBadgeProps {
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { t } = useLanguage();
  
  const getStatusLabel = (s: string) => {
    switch (s) {
      case 'ACTIVE': return t("common.status.active", "Actif");
      case 'INACTIVE': return t("common.status.inactive", "Inactif");
      case 'SUSPENDED': return t("common.status.suspended", "Suspendu");
      default: return s;
    }
  };

  const statusClass = status?.toLowerCase() || 'inactive';

  return (
    <span className={`${styles.badge} ${styles[statusClass]}`}>
      <span className={styles.dot} />
      {getStatusLabel(status)}
    </span>
  );
};

export default StatusBadge;
