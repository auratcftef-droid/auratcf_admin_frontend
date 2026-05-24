import React from 'react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import styles from './StatusBadge.module.css';

interface StatusBadgeProps {
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DISABLED' | 'ONLINE' | 'OFFLINE' | 'PENDING' | string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { t } = useLanguage();

  const normalizeStatus = (s: string): string => {
    switch (s) {
      case 'ACTIVE':
      case 'ONLINE':
      case 'OFFLINE':
        return 'ACTIVE';
      case 'SUSPENDED':
        return 'SUSPENDED';
      case 'INACTIVE':
      case 'DISABLED':
      case 'PENDING':
        return 'DISABLED';
      default:
        return 'ACTIVE';
    }
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case 'ACTIVE': return t("Actif", "Active");
      case 'SUSPENDED': return t("Suspendu", "Suspended");
      case 'DISABLED': return t("D\u00e9sactiv\u00e9", "Disabled");
      default: return t("Actif", "Active");
    }
  };

  const normalized = normalizeStatus(status);
  const statusClass = normalized.toLowerCase();

  return (
    <span className={`${styles.badge} ${styles[statusClass]}`}>
      <span className={styles.dot} />
      {getStatusLabel(normalized)}
    </span>
  );
};

export default StatusBadge;
