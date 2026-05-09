import React, { ReactNode } from 'react';
import styles from './StatsCard.module.css';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string | ReactNode;
  icon?: ReactNode;
  variant?: 'default' | 'active';
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon,
  variant = 'default'
}) => {
  const containerClass = `${styles.card} ${variant === 'active' ? styles.active : ''}`;

  return (
    <div className={containerClass}>
      <div className={styles.header}>
        <div className={styles.title}>{title}</div>
        {icon && <div className={styles.icon}>{icon}</div>}
      </div>
      <div className={styles.value}>{value}</div>
      {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
    </div>
  );
};

export default StatsCard;
