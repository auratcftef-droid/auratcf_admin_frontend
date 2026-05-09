import React from 'react';
import { Search, Filter, Download, ChevronDown } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { Input } from "@/components/ui/input";
import styles from './UsersFilters.module.css';

interface UsersFiltersProps {
  filters: {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    viewMode: 'students' | 'all' | 'tutors' | 'admins';
    setViewMode: (mode: 'students' | 'all' | 'tutors' | 'admins') => void;
  };
}

const UsersFilters: React.FC<UsersFiltersProps> = ({ filters }) => {
  const { t } = useLanguage();

  return (
    <div className={styles.container}>
      {/* View Toggle */}
      <div className={styles.toggleGroup}>
        {(['all', 'students', 'tutors', 'admins'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => filters.setViewMode(mode)}
            className={`${styles.toggleButton} ${filters.viewMode === mode ? styles.active : ''}`}
          >
            {mode === 'students' ? t("admin.users.roles.student", 'Students') : 
             mode === 'all' ? t("tests.filter.all", 'All Users') :
             mode === 'tutors' ? t("admin.users.tutors", 'Tutors') : t("admin.users.roles.admin", 'Admins')}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className={styles.searchWrapper}>
        <Search className={styles.searchIcon} size={14} />
        <Input
          placeholder={t("admin.users.searchPlaceholder", "Search by name or email…")}
          value={filters.searchTerm}
          onChange={(e) => filters.setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {/* Date Filter */}
      <button className={styles.filterButton}>
        <Filter className={styles.filterIcon} size={14} />
        {t("common.date.last30days", 'Last 30 days')}
        <ChevronDown size={10} />
      </button>

      {/* Export */}
      <button className={styles.exportButton}>
        <Download size={16} />
        {t("admin.users.export", "Export")}
      </button>
    </div>
  );
};

export default UsersFilters;
