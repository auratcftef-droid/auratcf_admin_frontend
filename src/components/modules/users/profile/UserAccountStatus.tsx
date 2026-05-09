import React, { useState } from 'react';
import { Shield, AlertTriangle, Power, CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CustomSwitch } from '@/components/ui/custom-switch';
import { useAuth } from '@/contexts/AuthContext';
import { EnhancedUser } from '@/types/user';
import styles from './UserAccountStatus.module.css';

// Theme-aware icon wrapper
const ThemeIcon = ({ icon: Icon, className = "" }: { icon: React.ComponentType<{ className?: string }>; className?: string }) => (
  <Icon className={`w-5 h-5 text-slate-600 dark:text-slate-300 ${className}`} />
);

interface UserAccountStatusProps {
  user: EnhancedUser;
  onUpdate?: (updatedUser: EnhancedUser) => void;
}

const UserAccountStatus: React.FC<UserAccountStatusProps> = ({ user, onUpdate }) => {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [localStatus, setLocalStatus] = useState(user.status);

  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SENIOR_MANAGER';

  const handleStatusToggle = async () => {
    if (!isAdmin) return;
    
    setIsLoading(true);
    try {
      const newStatus = localStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      
      const response = await apiClient.patch(`/admin/users/${user.id}/status`, { 
        status: newStatus 
      });

      if (response.success) {
        setLocalStatus(newStatus);
        
        // Update the user object in parent
        if (onUpdate) {
          onUpdate({
            ...user,
            status: newStatus
          });
        }
      }
    } catch (error) {
      console.error('Failed to update user status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (localStatus) {
      case 'ACTIVE':
        return <ThemeIcon icon={CheckCircle} />;
      case 'SUSPENDED':
        return <ThemeIcon icon={XCircle} />;
      case 'INACTIVE':
        return <ThemeIcon icon={AlertTriangle} />;
      default:
        return <ThemeIcon icon={Shield} />;
    }
  };

  const getStatusColor = () => {
    switch (localStatus) {
      case 'ACTIVE':
        return 'text-green-600 dark:text-green-400';
      case 'SUSPENDED':
        return 'text-red-600 dark:text-red-400';
      case 'INACTIVE':
        return 'text-yellow-600 dark:text-yellow-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getStatusText = () => {
    switch (localStatus) {
      case 'ACTIVE':
        return t("Actif", "Active");
      case 'SUSPENDED':
        return t("Suspendu", "Suspended");
      case 'INACTIVE':
        return t("Inactif", "Inactive");
      default:
        return t("Inconnu", "Unknown");
    }
  };

  const getStatusDescription = () => {
    switch (localStatus) {
      case 'ACTIVE':
        return t("Le compte est actif et l'utilisateur peut se connecter", "The account is active and the user can log in");
      case 'SUSPENDED':
        return t("Le compte est suspendu et l'utilisateur ne peut pas se connecter", "The account is suspended and the user cannot log in");
      case 'INACTIVE':
        return t("Le compte est inactif", "The account is inactive");
      default:
        return t("Statut du compte inconnu", "Unknown account status");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ThemeIcon icon={Shield} />
          {t("Statut du compte", "Account Status")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={styles.statusContainer}>
          {/* Current Status Display */}
          <div className={styles.statusDisplay}>
            <div className={styles.statusInfo}>
              <div className={`flex items-center gap-2 ${getStatusColor()}`}>
                {getStatusIcon()}
                <span className="font-semibold">{getStatusText()}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {getStatusDescription()}
              </p>
            </div>
          </div>

          {/* Admin Controls */}
          {isAdmin && (
            <div className={styles.adminControls}>
              <div className={styles.toggleContainer}>
                <div className="flex items-center justify-between">
                  <div>
                    <label htmlFor="status-toggle" className="text-sm font-medium">
                      {t("Activer/Désactiver le compte", "Enable/Disable Account")}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {localStatus === 'ACTIVE' 
                        ? t("Désactiver le compte empêchera la connexion", "Disabling the account will prevent login")
                        : t("Activer le compte permettra la connexion", "Enabling the account will allow login")
                      }
                    </p>
                  </div>
                  <CustomSwitch
                    id="status-toggle"
                    checked={localStatus === 'ACTIVE'}
                    onCheckedChange={handleStatusToggle}
                    disabled={isLoading}
                    size="md"
                    className="ml-4"
                  />
                </div>
              </div>

              {/* Suspension Warning */}
              {localStatus === 'SUSPENDED' && (
                <div className={styles.suspensionWarning}>
                  <div className="flex items-start gap-2">
                    <ThemeIcon icon={AlertTriangle} />
                    <div>
                      <h4 className="font-medium text-sm">
                        {t("Compte suspendu", "Account Suspended")}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {t("Cet utilisateur ne peut pas se connecter à la plateforme", "This user cannot log in to the platform")}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Role-specific info */}
              {(user.role === 'STUDENT' || user.role === 'JUNIOR_MANAGER' || user.role === 'SENIOR_MANAGER') && localStatus === 'SUSPENDED' && (
                <div className={styles.roleInfo}>
                  <p className="text-xs text-muted-foreground">
                    {user.role === 'STUDENT' 
                      ? t("L'étudiant ne peut pas accéder aux cours et aux ressources", "The student cannot access courses and resources")
                      : t("Le manager ne peut pas accéder au panneau d'administration", "The manager cannot access the admin panel")
                    }
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserAccountStatus;
