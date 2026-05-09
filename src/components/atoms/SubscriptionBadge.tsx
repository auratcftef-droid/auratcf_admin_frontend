import React from 'react';
import { Sparkles, Shield, User } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import styles from './SubscriptionBadge.module.css';

interface SubscriptionBadgeProps {
  subscription?: 'FREE' | 'PREMIUM' | 'ENTERPRISE' | string;
  role?: string;
}

const SubscriptionBadge: React.FC<SubscriptionBadgeProps> = ({ subscription, role }) => {
  const { t } = useLanguage();

  if (role === 'ADMIN') {
    return (
      <span className={`${styles.badge} ${styles.admin}`}>
        <Shield size={12} />
        {t("admin.users.roles.admin", "Admin")}
      </span>
    );
  }

  if (role === 'JUNIOR_MANAGER') {
    return (
      <span className={`${styles.badge} ${styles.tutor}`}>
        <User size={12} />
        {t("admin.users.roles.junior", "Junior Tutor")}
      </span>
    );
  }

  if (role === 'SENIOR_MANAGER') {
    return (
      <span className={`${styles.badge} ${styles.tutor}`}>
        <User size={12} />
        {t("admin.users.roles.senior", "Senior Tutor")}
      </span>
    );
  }

  const sub = subscription?.toUpperCase() || 'FREE';

  return (
    <span className={`${styles.badge} ${styles[sub.toLowerCase()]}`}>
      {sub === 'PREMIUM' && <Sparkles size={12} className={styles.sparkle} />}
      {sub}
    </span>
  );
};

export default SubscriptionBadge;
