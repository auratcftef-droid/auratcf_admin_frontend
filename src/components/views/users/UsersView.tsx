import React from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { EnhancedUser, UserPaginationData, UserStats } from '@/types/user';
import StatsGrid from '@/components/modules/users/StatsGrid';
import UsersFilters from '@/components/modules/users/UsersFilters';
import UsersTable from "@/components/modules/users/UsersTable";
import TutorsTable from "@/components/modules/users/TutorsTable";
import UnifiedLoading from "@/components/shared/loading/UnifiedLoading";
import styles from './UsersView.module.css';

interface UsersViewProps {
  stats: UserStats;
  users: EnhancedUser[];
  paginationData: UserPaginationData;
  isLoading: boolean;
  isLoadingStats?: boolean;
  isLoadingUsers?: boolean;
  filters: {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    page: number;
    setPage: (page: number) => void;
    limit: number;
    setLimit: (limit: number) => void;
    viewMode: 'students' | 'all' | 'tutors' | 'admins';
    setViewMode: (mode: 'students' | 'all' | 'tutors' | 'admins') => void;
  };
  actions: {
    handleDeleteUser: (id: string) => Promise<{ success: boolean }>;
    handleToggleStatus: (id: string, currentStatus: string) => Promise<{ success: boolean }>;
    refresh: () => void;
  };
}

export const UsersView: React.FC<UsersViewProps> = ({
  stats,
  users,
  paginationData,
  isLoading,
  isLoadingStats,
  isLoadingUsers,
  filters,
  actions
}) => {
  const { t } = useLanguage();
  const router = useRouter();

  const handleViewProfile = (user: EnhancedUser) => {
    const url = `/users/${user.id}/profile`;
    console.log('=== DEBUG: UsersView.handleViewProfile ===');
    console.log('User object:', user);
    console.log('Navigation URL:', url);
    
    // Navigate to profile page
    window.location.href = url;
  };

  const handleEdit = (user: EnhancedUser) => {
    console.log('Edit user', user.id);
    // TODO: Implement edit functionality
  };

  const handleDelete = async (user: EnhancedUser) => {
    if (window.confirm(t("admin.users.deleteConfirm", `Are you sure you want to delete this user?`))) {
      await actions.handleDeleteUser(user.id);
    }
  };

  const handleMessage = (user: EnhancedUser) => {
    console.log('=== DEBUG: UsersView.handleMessage ===');
    console.log('User object:', user);
    console.log('Navigation URL:', `/messages?contactId=${user.id}`);
    
    // Navigate to messages page with user ID as contactId parameter
    window.location.href = `/messages?contactId=${user.id}`;
  };

  const handleSuspend = (user: EnhancedUser) => {
    console.log('Suspend user', user.id);
    // TODO: Implement suspend functionality
  };

  return (
    <div className={styles.container}>
      {/* Stats Cards Module */}
      {isLoadingStats ? (
        <div className={styles.loaderContainer}>
          <UnifiedLoading message={t("Chargement des statistiques...", "Loading stats...")} fullPage={false} />
        </div>
      ) : (
        <StatsGrid stats={stats} viewMode={filters.viewMode} />
      )}
      
      {/* Filters Module */}
      <UsersFilters filters={filters} />
      
      {/* Users Table Module */}
      {isLoadingUsers ? (
        <div className={styles.loaderContainer}>
          <UnifiedLoading message={t("Chargement des utilisateurs...", "Loading users...")} fullPage={false} />
        </div>
      ) : (
        <>
          {filters.viewMode === 'tutors' ? (
            <TutorsTable 
              tutors={users as any}
              paginationData={paginationData}
              filters={{
                page: filters.page,
                setPage: filters.setPage,
                limit: filters.limit,
                setLimit: filters.setLimit
              }}
              actions={{
                onView: handleViewProfile as any,
                onDelete: handleDelete as any,
                onMessage: handleMessage as any,
                onSuspend: handleSuspend as any
              }}
            />
          ) : (
            <UsersTable 
              users={users}
              paginationData={paginationData}
              viewMode={filters.viewMode}
              filters={{
                page: filters.page,
                setPage: filters.setPage,
                limit: filters.limit,
                setLimit: filters.setLimit
              }}
              actions={{
                onView: handleViewProfile,
                onEdit: handleEdit,
                onDelete: handleDelete,
                onMessage: handleMessage,
                onSuspend: handleSuspend
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

export default UsersView;
