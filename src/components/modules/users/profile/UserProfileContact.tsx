import React from 'react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import type { EnhancedUser } from '@/types/user';
import styles from './UserProfileContact.module.css';

interface UserProfileContactProps {
  user: EnhancedUser;
}

const UserProfileContact: React.FC<UserProfileContactProps> = ({ user }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Contact", "Contact")}</h3>
      <div className={styles.contactInfo}>
        <div className={styles.contactItem}>
          <span className={styles.label}>{t("Email", "Email")}:</span>
          <span className={styles.value}>{user.email}</span>
        </div>
        {user.phone && (
          <div className={styles.contactItem}>
            <span className={styles.label}>{t("Téléphone", "Phone")}:</span>
            <span className={styles.value}>{user.phone}</span>
          </div>
        )}
        <div className={styles.contactItem}>
          <span className={styles.label}>{t("Adresse", "Address")}:</span>
          <span className={styles.value}>{user.address || t("Non spécifié", "Not specified")}</span>
        </div>
      </div>
    </div>
  );
};

export default UserProfileContact;
