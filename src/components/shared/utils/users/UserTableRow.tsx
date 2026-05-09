import React from 'react';
import { Eye, Edit, Trash2, MessageSquare } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { EnhancedUser } from '@/types/user';
import StatusBadge from '@/components/atoms/StatusBadge';
import SubscriptionBadge from '@/components/atoms/SubscriptionBadge';
import UserAvatar from '@/components/atoms/UserAvatar';
import styles from './UserTableRow.module.css';

interface UserTableRowProps {
  user: EnhancedUser;
  viewMode: 'students' | 'all' | 'tutors' | 'admins';
  onView: (user: EnhancedUser) => void;
  onEdit: (user: EnhancedUser) => void;
  onDelete: (user: EnhancedUser) => void;
}

const UserTableRow: React.FC<UserTableRowProps> = ({ 
  user, 
  viewMode, 
  onView, 
  onEdit, 
  onDelete 
}) => {
  const { t } = useLanguage();

  return (
    <tr className={styles.row}>
      <td className={styles.cell}>
        <input type="checkbox" className={styles.checkbox} />
      </td>
      <td className={styles.cell}>
        <div className={styles.userInfo}>
          {(viewMode === 'students' || viewMode === 'all') && (
            <UserAvatar 
              firstName={user.firstName} 
              lastName={user.lastName} 
              role={user.role} 
              imageUrl={user.profileImage}
            />
          )}
          <div className={styles.nameContainer}>
            <div className={styles.name}>
              {user.firstName} {user.lastName}
              {['B2', 'C1', 'C2'].includes(user.level) && (
                <span className={styles.tcfBadge}>TCF</span>
              )}
            </div>
            <div className={styles.email}>{user.email}</div>
          </div>
        </div>
      </td>
      <td className={styles.cell}>
        <StatusBadge status={user.status} />
      </td>
      
      {(viewMode === 'students' || viewMode === 'all') && (
        <td className={styles.cell}>{user.level || 'A1'}</td>
      )}
      
      {(viewMode === 'students' || viewMode === 'all') && (
        <td className={styles.cell}>{user.language || 'French'}</td>
      )}
      
      {(viewMode === 'students' || viewMode === 'all') && (
        <td className={styles.cell}>
          <div className={styles.progressContainer}>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${user.progress || 0}%` }}
              />
            </div>
            <span className={styles.progressText}>{user.progress || 0}%</span>
          </div>
        </td>
      )}
      
      <td className={styles.cell}>
        <span className={styles.mono}>{user.testAttempts || 0}</span>
      </td>
      <td className={styles.cell}>
        <span className={styles.mono}>
          {user.averageScore || 0}
          <span className={styles.dim}>/100</span>
        </span>
      </td>
      
      {viewMode !== 'admins' && (
        <td className={styles.cell}>
          <SubscriptionBadge subscription={user.subscription} role={user.role} />
        </td>
      )}
      
      {(viewMode === 'students' || viewMode === 'all') && (
        <td className={styles.cell}>
          <span className={styles.mono}>{user.enrollments || 0}</span>
        </td>
      )}
      
      <td className={styles.cell}>
        <div className={styles.actions}>
          {(viewMode === 'students' || (viewMode === 'all' && (user.role === 'USER' || user.role === 'STUDENT'))) && (
            <button className={styles.actionButton} title={t("common.message", "Message")}>
              <MessageSquare size={14} />
            </button>
          )}
          <button onClick={() => onView(user)} className={styles.actionButton} title={t("common.viewProfile", "View")}>
            <Eye size={14} />
          </button>
          <button onClick={() => onEdit(user)} className={styles.actionButton} title={t("common.edit", "Edit")}>
            <Edit size={14} />
          </button>
          <button onClick={() => onDelete(user)} className={`${styles.actionButton} ${styles.delete}`} title={t("common.delete", "Delete")}>
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default UserTableRow;
