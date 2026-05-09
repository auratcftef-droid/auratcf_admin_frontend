import React from 'react';
import { Mail, Phone, MapPin, Calendar, Shield } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import UserAvatar from '@/components/atoms/UserAvatar';
import OnlineStatusBadge from '@/components/atoms/OnlineStatusBadge';
import SubscriptionBadge from '@/components/atoms/SubscriptionBadge';
import { getComprehensiveProfilePictureUrl } from '@/lib/utils/profilePicture';
import type { EnhancedUser } from '@/types/user';
import styles from './UserProfileHeader.module.css';

interface UserProfileHeaderProps {
  user: EnhancedUser;
}

const UserProfileHeader: React.FC<UserProfileHeaderProps> = ({ user }) => {
  const { t } = useLanguage();
  const profileImage = getComprehensiveProfilePictureUrl(user.email, user.profileImage);

  return (
    <div className={styles.container}>
      <div className={styles.avatarSection}>
        <UserAvatar
          firstName={user.firstName}
          lastName={user.lastName}
          imageUrl={profileImage}
          role={user.role}
          isOnline={user.isOnline}
          size="lg"
        />
      </div>
      
      <div className={styles.infoSection}>
        <h2 className={styles.userName}>
          {user.firstName} {user.lastName}
        </h2>
        
        <div className={styles.userMeta}>
          <OnlineStatusBadge isOnline={user.isOnline || false} />
          <SubscriptionBadge subscription={user.subscription} role={user.role} />
        </div>
        
        <div className={styles.contactInfo}>
          <div className={styles.contactItem}>
            <Mail size={14} />
            <span>{user.email}</span>
          </div>
          
          {user.phone && (
            <div className={styles.contactItem}>
              <Phone size={14} />
              <span>{user.phone}</span>
            </div>
          )}
          
          <div className={styles.contactItem}>
            <MapPin size={14} />
            <span>{user.address || t("Non spécifié", "Not specified")}</span>
          </div>
          
          <div className={styles.contactItem}>
            <Calendar size={14} />
            <span>{t("Inscrit le", "Joined")} {new Date(user.createdAt).toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            })}</span>
          </div>
          
          <div className={styles.contactItem}>
            <Shield size={14} />
            <span>ID: {user.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileHeader;
