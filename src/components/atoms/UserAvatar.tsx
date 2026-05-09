import React from 'react';
import styles from './UserAvatar.module.css';

interface UserAvatarProps {
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  role?: string;
  size?: 'sm' | 'md' | 'lg';
  isOnline?: boolean; // ← Add online status prop
}

const UserAvatar: React.FC<UserAvatarProps> = ({ 
  firstName, 
  lastName, 
  imageUrl, 
  role,
  size = 'md',
  isOnline 
}) => {
  const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  
  const getRoleColor = (r?: string) => {
    switch (r) {
      case 'ADMIN': return '#ef4444';
      case 'SENIOR_MANAGER': return '#3b82f6';
      case 'JUNIOR_MANAGER': return '#60a5fa';
      default: return '#10b981';
    }
  };

  const avatarStyles = {
    borderColor: imageUrl ? 'transparent' : getRoleColor(role),
  };

  return (
    <div className={`${styles.avatar} ${styles[size]}`} style={avatarStyles}>
      {imageUrl ? (
        <img src={imageUrl} alt={firstName} className={styles.image} />
      ) : (
        <span className={styles.initials}>{initials || <span className={styles.placeholder} />}</span>
      )}
      {/* Only show online indicator when user is actually online */}
      {isOnline && (
        <div className={styles.onlineIndicator} />
      )}
    </div>
  );
};

export default UserAvatar;
