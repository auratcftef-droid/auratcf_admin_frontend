import React from 'react';
import { TrendingUp } from 'lucide-react';
import StatsCard from './StatsCard';
import styles from './StatsGrid.module.css';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { UserStats } from '@/types/user';

interface StatsGridProps {
  stats: UserStats;
  viewMode: 'students' | 'all' | 'tutors' | 'admins';
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats, viewMode }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.grid}>
      {viewMode === 'students' && (
        <>
          <StatsCard 
            title={t("admin.users.stats.totalStudents", 'Total Students')}
            value={stats.totalStudents.toLocaleString()}
            subtitle={`+12 ${t("common.week", 'this week')}`}
          />
          <StatsCard 
            title={t("admin.users.stats.activeNow", 'Active Now')}
            value={stats.activeStudents}
            subtitle={t("admin.users.stats.within5min", 'within 5 min')}
            variant="active"
          />
          <StatsCard 
            title={t("admin.users.stats.avgProgress", 'Avg. Progress')}
            value={`${stats.averageProgress}%`}
            subtitle={t("admin.users.stats.acrossAllLevels", 'across all levels')}
          />
          <StatsCard 
            title={t("admin.users.stats.eligibleTCF", 'TCF/TEF Eligible')}
            value={stats.eligibleTCF}
            subtitle={t("admin.users.stats.examReady", 'exam-ready')}
          />
        </>
      )}

      {viewMode === 'all' && (
        <>
          <StatsCard 
            title={t("admin.users.stats.totalUsers", 'Total Users')}
            value={stats.totalUsers.toLocaleString()}
            subtitle={
              <div className={styles.growth}>
                <TrendingUp size={12} />
                <span>+{stats.newThisMonth} {t("admin.users.stats.newThisMonth", 'this month')}</span>
              </div>
            }
          />
          <StatsCard 
            title={t("admin.users.stats.onlineUsers", 'Online Users')}
            value={stats.onlineUsers}
            subtitle={`${stats.premiumSubscribers} ${t("admin.users.stats.premiumSubscribers", 'premium')}`}
          />
          <StatsCard 
            title={t("admin.users.stats.premiumSubscribers", 'Premium Subscribers')}
            value={stats.premiumSubscribers}
            subtitle={`92% ${t("common.active", 'active')}`}
          />
          <StatsCard 
            title={t("admin.users.stats.newThisMonth", "New This Month")}
            value={stats.newThisMonth}
            subtitle={`+12% ${t("common.date.growth", 'growth')}`}
          />
        </>
      )}

      {viewMode === 'tutors' && (
        <>
          <StatsCard 
            title={t("admin.users.stats.totalTutors", 'Total Tutors')}
            value={stats.tutorsCount}
            subtitle={`${stats.tutorsCount} ${t("admin.users.stats.activeTutors", 'active')}`}
          />
          <StatsCard 
            title={t("admin.users.stats.avgScore", 'Average Score')}
            value={`${stats.averageScore}%`}
            subtitle={`${stats.totalEnrollments} ${t("admin.users.stats.studentsManaged", 'students managed')}`}
          />
          <StatsCard 
            title={t("admin.users.stats.studentsManaged", 'Students Managed')}
            value={stats.totalEnrollments}
            subtitle={`8 ${t("common.active", 'active sessions')}`}
          />
        </>
      )}

      {viewMode === 'admins' && (
        <>
          <StatsCard 
            title={t("admin.users.stats.totalAdmins", 'Total Admins')}
            value={stats.adminsCount}
            subtitle={`${stats.adminsCount} ${t("admin.users.stats.activeAdmins", 'active')}`}
          />
          <StatsCard 
            title={t("admin.users.stats.systemHealth", 'System Health')}
            value="98%"
            subtitle={<span className={styles.online}>{t("common.active", 'Online')}</span>}
          />
          <StatsCard 
            title={t("admin.users.stats.totalUsers", 'Total Users')}
            value={stats.totalUsers.toLocaleString()}
            subtitle={t("admin.users.stats.platformWide", 'platform-wide')}
          />
        </>
      )}
    </div>
  );
};

export default StatsGrid;
