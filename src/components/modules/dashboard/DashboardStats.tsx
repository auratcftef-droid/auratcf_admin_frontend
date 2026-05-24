import React from 'react';
import { Users, UserCheck, DollarSign, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import StatsCard from '@/components/modules/users/StatsCard';
import styles from './DashboardStats.module.css';

interface DashboardStatsProps {
  stats: {
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    growth: number;
  };
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.grid}>
      <StatsCard 
        title={t("admin.dashboard.stats.totalUsers", "Total Users")} 
        value={stats.totalUsers || 0} 
        icon={Users} 
        color="#8b5cf6"
      />
      <StatsCard 
        title={t("admin.dashboard.stats.activeUsers", "Active Users")} 
        value={stats.activeUsers || 0} 
        icon={UserCheck} 
        color="#10b981"
      />
      <StatsCard 
        title={t("admin.dashboard.stats.revenue", "Total Revenue")} 
        value={`${stats.totalRevenue ? stats.totalRevenue.toLocaleString() : '0'} FCFA`} 
        icon={DollarSign} 
        color="#f97316"
      />
      <StatsCard 
        title={t("admin.dashboard.stats.growth", "Growth")} 
        value={`${stats.growth || 0}%`} 
        icon={TrendingUp} 
        color="#3b82f6"
        trend={{ value: stats.growth || 0, isUp: (stats.growth || 0) >= 0 }}
      />
    </div>
  );
};

export default DashboardStats;
