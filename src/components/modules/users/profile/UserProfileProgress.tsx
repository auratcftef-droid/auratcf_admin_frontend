import React from 'react';
import { TrendingUp, Target, Clock } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import type { EnhancedUser } from '@/types/user';
import styles from './UserProfileProgress.module.css';

interface UserProfileProgressProps {
  user: EnhancedUser;
}

const UserProfileProgress: React.FC<UserProfileProgressProps> = ({ user }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        <TrendingUp size={16} />
        {t("Progression générale", "Overall Progress")}
      </h3>
      
      <div className={styles.progressSection}>
        <div className={styles.progressHeader}>
          <span className={styles.progressLabel}>{t("Progression totale", "Total Progress")}</span>
          <span className={styles.progressValue}>{user.progress || 0}%</span>
        </div>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{ width: `${user.progress || 0}%` }}
          />
        </div>
      </div>

      <div className={styles.progressGrid}>
        <div className={styles.progressCard}>
          <div className={styles.progressIcon}>
            <Target size={16} />
          </div>
          <div className={styles.progressInfo}>
            <p className={styles.progressTitle}>{t("Objectif atteint", "Goal Achieved")}</p>
            <p className={styles.progressDesc}>{user.level || "A1"}</p>
          </div>
        </div>
        
        <div className={styles.progressCard}>
          <div className={styles.progressIcon}>
            <Clock size={16} />
          </div>
          <div className={styles.progressInfo}>
            <p className={styles.progressTitle}>{t("Temps d'étude", "Study Time")}</p>
            <p className={styles.progressDesc}>{t("Calculé automatiquement", "Auto-calculated")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileProgress;
