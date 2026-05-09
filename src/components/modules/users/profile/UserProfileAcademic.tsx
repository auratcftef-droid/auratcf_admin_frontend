import React from 'react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import type { EnhancedUser } from '@/types/user';
import styles from './UserProfileAcademic.module.css';

interface UserProfileAcademicProps {
  user: EnhancedUser;
}

const UserProfileAcademic: React.FC<UserProfileAcademicProps> = ({ user }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Informations académiques", "Academic Information")}</h3>
      <div className={styles.academicInfo}>
        <div className={styles.academicItem}>
          <span className={styles.label}>{t("Niveau", "Level")}:</span>
          <span className={styles.value}>{user.level || "A1"}</span>
        </div>
        <div className={styles.academicItem}>
          <span className={styles.label}>{t("Langue", "Language")}:</span>
          <span className={styles.value}>{user.language || "Français"}</span>
        </div>
        <div className={styles.academicItem}>
          <span className={styles.label}>{t("Abonnement", "Subscription")}:</span>
          <span className={styles.value}>{user.subscription || "FREE"}</span>
        </div>
        <div className={styles.academicItem}>
          <span className={styles.label}>{t("Rôle", "Role")}:</span>
          <span className={styles.value}>{user.role}</span>
        </div>
      </div>
    </div>
  );
};

export default UserProfileAcademic;
