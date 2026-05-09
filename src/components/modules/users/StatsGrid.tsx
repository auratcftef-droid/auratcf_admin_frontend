import React from 'react';
import { 
  Users, 
  UserPlus, 
  UserCheck, 
  UserX,
  UserCircle
} from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { UserStats } from '@/types/user';
import StatsCard from './StatsCard';
import styles from './StatsGrid.module.css';

// Theme-aware icon wrapper
const ThemeIcon = ({ icon: Icon, className = "" }: { icon: React.ComponentType<{ className?: string }>; className?: string }) => (
  <Icon className={`w-5 h-5 text-slate-600 dark:text-slate-300 ${className}`} />
);

interface StatsGridProps {
  stats: UserStats;
  viewMode: 'students' | 'all' | 'tutors' | 'admins';
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats, viewMode }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.grid}>
      {/* Total Users on Platform */}
      <StatsCard 
        title={t("Total des utilisateurs", "Total Users")} 
        value={stats.totalUsers} 
        icon={Users} 
        color="#8b5cf6"
      />
      
      {/* Number of Students */}
      <StatsCard 
        title={t("Nombre d'étudiants", "Number of Students")} 
        value={stats.totalStudents} 
        icon={UserCircle} 
        color="#3b82f6"
      />
      
      {/* Number of Active Accounts */}
      <StatsCard 
        title={t("Comptes actifs", "Active Accounts")} 
        value={stats.onlineUsers} 
        icon={UserCheck} 
        color="#10b981"
      />
      
      {/* Number of Suspended Accounts */}
      <StatsCard 
        title={t("Comptes suspendus", "Suspended Accounts")} 
        value={stats.suspendedUsers || 0} 
        icon={UserX} 
        color="#ef4444"
      />
    </div>
  );
};

export default StatsGrid;
