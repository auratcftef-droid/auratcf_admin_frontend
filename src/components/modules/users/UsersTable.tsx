import React from 'react';
import { 
  Table, 
  TableBody, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from '@/components/shared/providers/language-provider';
import { EnhancedUser, UserPaginationData } from '@/types/user';
import UserTableRow from './UserTableRow';
import styles from './UsersTable.module.css';

interface UsersTableProps {
  users: EnhancedUser[];
  paginationData: UserPaginationData;
  viewMode: 'students' | 'all' | 'tutors' | 'admins';
  filters: {
    page: number;
    setPage: (page: number) => void;
    limit: number;
    setLimit: (limit: number) => void;
  };
  actions: {
    onView: (user: EnhancedUser) => void;
    onEdit: (user: EnhancedUser) => void;
    onDelete: (user: EnhancedUser) => void;
    onMessage?: (user: EnhancedUser) => void;
    onSuspend: (user: EnhancedUser) => void;
  };
}

const UsersTable: React.FC<UsersTableProps> = ({ 
  users, 
  paginationData, 
  viewMode,
  filters,
  actions
}) => {
  const { t } = useLanguage();

  const handleSuspend = (user: EnhancedUser) => {
    actions.onSuspend(user);
  };

  const handleMessage = (user: EnhancedUser) => {
    if (actions.onMessage) {
      actions.onMessage(user);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper}>
        <Table>
          <TableHeader>
            <TableRow className={styles.headerRow}>
              <TableHead className="w-12 p-3">
                <input type="checkbox" className={styles.checkbox} />
              </TableHead>
              <TableHead className={styles.tableHeader} style={{ minWidth: '200px', textAlign: 'left' }}>
                {viewMode === 'students' ? t("Utilisateur", 'User') : viewMode === 'admins' ? t("Administrateur", 'Admin') : t("Utilisateur", 'User')}
              </TableHead>
              <TableHead className={styles.tableHeader} style={{ minWidth: '140px' }}>
                {t("R\u00f4le", "Role")}
              </TableHead>
              <TableHead className={styles.tableHeader} style={{ minWidth: '120px' }}>
                {t("Statut du compte", "Account Status")}
              </TableHead>
              <TableHead className={styles.tableHeader} style={{ minWidth: '90px', textAlign: 'center' }}>
                {t("Live", "Live")}
              </TableHead>
              {viewMode === 'admins' && (
                <TableHead className={styles.tableHeader}>
                  {t("admin.users.table.liveClasses", "Live Classes")}
                </TableHead>
              )}
              {viewMode === 'admins' && (
                <TableHead className={styles.tableHeader}>
                  {t("admin.users.table.oneOnOne", "1-on-1 Sessions")}
                </TableHead>
              )}
              {viewMode === 'admins' && (
                <TableHead className={styles.tableHeader}>
                  {t("admin.users.table.courses", "Courses")}
                </TableHead>
              )}
              {viewMode === 'admins' && (
                <TableHead className={styles.tableHeader}>
                  {t("admin.users.table.tests", "Tests")}
                </TableHead>
              )}
              {viewMode === 'admins' && (
                <TableHead className={styles.tableHeader}>
                  {t("admin.users.table.reviews", "TCF/TEF")}
                </TableHead>
              )}
              {(viewMode === 'students' || viewMode === 'all') && (
                <TableHead className={styles.tableHeader} style={{ minWidth: '70px' }}>
                  {t("Niveau", 'Level')}
                </TableHead>
              )}
              {(viewMode === 'students' || viewMode === 'all') && (
                <TableHead className={styles.tableHeader} style={{ minWidth: '90px' }}>
                  {t("Langue", 'Language')}
                </TableHead>
              )}
              {(viewMode === 'students' || viewMode === 'all') && (
                <TableHead className={styles.tableHeader} style={{ minWidth: '130px' }}>
                  {t("Progression", 'Progress')}
                </TableHead>
              )}
              {(viewMode === 'students' || viewMode === 'all') && (
                <TableHead className={styles.tableHeader} style={{ minWidth: '70px' }}>
                  {t("Tests", 'Tests')}
                </TableHead>
              )}
              <TableHead className={styles.tableHeader} style={{ minWidth: '110px' }}>
                {t("Abonnement", 'Subscription')}
              </TableHead>
              <TableHead className={styles.tableHeader} style={{ minWidth: '100px' }}>
                {t("Créé le", 'Joined')}
              </TableHead>
              <TableHead className={styles.tableHeader} style={{ minWidth: '80px', textAlign: 'right' }}>
                {t("Actions", 'Actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <UserTableRow 
                key={user.id} 
                user={user} 
                viewMode={viewMode}
                onView={actions.onView}
                onEdit={actions.onEdit}
                onDelete={actions.onDelete}
                onMessage={handleMessage}
                onSuspend={handleSuspend}
              />
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <div className={styles.pageInfo}>
          {t("admin.users.pagination.showing", "Showing")} {((filters.page - 1) * filters.limit) + 1}–{Math.min(filters.page * filters.limit, paginationData.total)} {t("admin.users.pagination.of", "of")} {paginationData.total} {viewMode === 'students' ? t("admin.users.roles.student", "students") : t("admin.users.allUsers", "users")}
        </div>
        
        <div className={styles.paginationActions}>
          <div className={styles.rowsPerPage}>
            <span className={styles.label}>{t("admin.users.pagination.rowsPerPage", "Rows per page")}</span>
            <Select
              value={filters.limit.toString()}
              onValueChange={(val) => {
                filters.setLimit(parseInt(val))
                filters.setPage(1)
              }}
            >
              <SelectTrigger className={styles.rowsTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={styles.rowsContent}>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className={styles.pageNavigation}>
            <button
              onClick={() => filters.setPage(filters.page - 1)}
              disabled={filters.page === 1}
              className={styles.navButton}
            >
              <ChevronLeft size={16} />
            </button>
            
            {Array.from({ length: Math.min(5, paginationData.totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => filters.setPage(pageNum)}
                  className={`${styles.pageButton} ${filters.page === pageNum ? styles.activePage : ''}`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button
              onClick={() => filters.setPage(filters.page + 1)}
              disabled={filters.page === paginationData.totalPages}
              className={styles.navButton}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersTable;
