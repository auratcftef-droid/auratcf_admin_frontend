import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MoreVertical, Eye, MessageSquare, Ban, CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import styles from './UserActionsDropdown.module.css';

interface UserActionsDropdownProps {
  user: any;
  viewMode?: 'students' | 'all' | 'tutors' | 'admins';
  onView: (user: any) => void;
  onMessage: (user: any) => void;
  onSuspend: (user: any) => void;
}

const UserActionsDropdown: React.FC<UserActionsDropdownProps> = ({
  user,
  viewMode,
  onView,
  onMessage,
  onSuspend
}) => {
  const { t } = useLanguage();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (action: () => void) => {
    console.log('=== DEBUG: Action Called ===');
    console.log('Action function:', action);
    action();
    setIsOpen(false);
  };

  const handleViewProfile = () => {
    console.log('=== DEBUG: UserActionsDropdown.handleViewProfile ===');
    console.log('User ID:', user.id);
    console.log('View Mode:', viewMode);
    console.log('User Role:', user.role);
    
    // If in admin tab and viewing an admin, redirect to own profile
    if (viewMode === 'admins' && (user.role === 'ADMIN' || user.role === 'SENIOR_MANAGER' || user.role === 'JUNIOR_MANAGER')) {
      router.push('/profile');
    } else {
      // Otherwise go to user detail page
      router.push(`/users/${user.id}/profile`);
    }
    
    setIsOpen(false);
  };

  const handleMessage = () => {
    // Use the onMessage prop passed from UsersView
    onMessage(user);
  };

  return (
    <div className={styles.dropdownContainer} ref={dropdownRef}>
      <button
        className={styles.triggerButton}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Actions"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div className={styles.dropdownMenu}>
          <button
            className={styles.dropdownItem}
            onClick={() => {
              console.log('=== DEBUG: View Profile Button Clicked ===');
              handleAction(handleViewProfile);
            }}
          >
            <Eye size={14} />
            <span>{t("admin.users.table.actions.view", "View Profile")}</span>
          </button>

          {(user.role === 'USER' || user.role === 'STUDENT') && (
            <button
              className={styles.dropdownItem}
              onClick={() => handleAction(handleMessage)}
            >
              <MessageSquare size={14} />
              <span>{t("admin.users.table.actions.message", "Message")}</span>
            </button>
          )}

          <div className={styles.divider} />

          {(user.status === 'SUSPENDED' || user.status === 'INACTIVE' || user.status === 'OFFLINE') ? (
            <button
              className={`${styles.dropdownItem} ${styles.success}`}
              onClick={() => handleAction(() => onSuspend(user))}
            >
              <CheckCircle size={14} />
              <span>{t("Activer", "Activate")}</span>
            </button>
          ) : (
            <button
              className={`${styles.dropdownItem} ${styles.danger}`}
              onClick={() => handleAction(() => onSuspend(user))}
            >
              <Ban size={14} />
              <span>{t("Suspendre", "Suspend")}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default UserActionsDropdown;
