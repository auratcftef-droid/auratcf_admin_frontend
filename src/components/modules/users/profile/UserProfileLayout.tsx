import React from 'react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import UserProfileHeader from './UserProfileHeader';
import UserProfileStats from './UserProfileStats';
import UserAccountStatus from './UserAccountStatus';
import UserProfileAcademic from './UserProfileAcademic';
import UserAttendanceSection from './UserAttendanceSection';
import UserActivityTimeline from './UserActivityTimeline';
import UserCoursesHistory from './UserCoursesHistory';
import UserPaymentSection from './UserPaymentSection';
import type { EnhancedUser } from '@/types/user';
import styles from './UserProfileLayout.module.css';

interface UserProfileLayoutProps {
  user: EnhancedUser;
}

const UserProfileLayout: React.FC<UserProfileLayoutProps> = ({ user }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.container}>
      {/* Left Panel */}
      <div className={styles.leftPanel}>
        <UserProfileHeader user={user} />
        <UserProfileStats user={user} />
        <UserAccountStatus user={user} />
        <UserProfileAcademic user={user} />
      </div>

      {/* Right Panel */}
      <div className={styles.rightPanel}>
        <UserAttendanceSection user={user} />
        <UserActivityTimeline user={user} />
        <UserCoursesHistory user={user} />
        <UserPaymentSection user={user} />
      </div>
    </div>
  );
};

export default UserProfileLayout;
