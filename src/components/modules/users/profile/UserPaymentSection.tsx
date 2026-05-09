import React, { useEffect, useState } from 'react';
import { CreditCard, Calendar, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmeraldLoader } from '@/components/shared/utils/EmeraldLoader';
import type { EnhancedUser } from '@/types/user';
import styles from './UserPaymentSection.module.css';

// Theme-aware icon wrapper
const ThemeIcon = ({ icon: Icon, className = "" }: { icon: React.ComponentType<{ className?: string }>; className?: string }) => (
  <Icon className={`w-4 h-4 text-slate-600 dark:text-slate-300 ${className}`} />
);

interface PaymentTransaction {
  id: string;
  amount: number;
  currency: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  paymentMethod: string;
  createdAt: string;
  description: string;
  invoiceId?: string;
}

interface SubscriptionInfo {
  plan: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  nextBillingDate?: string;
  lastPaymentDate?: string;
  amount: number;
  currency: string;
}

interface UserPaymentSectionProps {
  user: EnhancedUser;
}

const UserPaymentSection: React.FC<UserPaymentSectionProps> = ({ user }) => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [subscriptionInfo, setSubscriptionInfo] = useState<SubscriptionInfo | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentData();
  }, [user.id]);

  const fetchPaymentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch subscription info
      const subscriptionResponse = await apiClient.get(`/admin/users/${user.id}/subscription`);
      
      // Fetch payment transactions
      const transactionsResponse = await apiClient.get(`/admin/users/${user.id}/payments`);

      if (subscriptionResponse.success && transactionsResponse.success) {
        setSubscriptionInfo(subscriptionResponse.data as SubscriptionInfo);
        setTransactions(transactionsResponse.data as PaymentTransaction[]);
      } else {
        throw new Error('Failed to fetch payment data');
      }
    } catch (error: any) {
      console.error('Error fetching payment data:', error);
      setError(error?.response?.data?.error?.message || error?.message || 'Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ThemeIcon icon={CreditCard} />
            {t("Paiements", "Payments")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <EmeraldLoader message={t("Chargement des données de paiement...", "Loading payment data...")} />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ThemeIcon icon={CreditCard} />
            {t("Paiements", "Payments")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-500">{t("Erreur de chargement", "Loading Error")}</p>
            <p className="text-sm text-muted-foreground mt-2">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ThemeIcon icon={CreditCard} />
          {t("Paiements", "Payments")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Subscription Info */}
        {subscriptionInfo && (
          <div className={styles.subscriptionSection}>
            <h4 className={styles.sectionTitle}>{t("Abonnement actuel", "Current Subscription")}</h4>
            <div className={styles.subscriptionCard}>
              <div className={styles.subscriptionHeader}>
                <div className={styles.planInfo}>
                  <h5 className={styles.planName}>{subscriptionInfo.plan}</h5>
                  <span className={`${styles.statusBadge} ${styles[subscriptionInfo.status.toLowerCase()]}`}>
                    {t(subscriptionInfo.status.toLowerCase(), subscriptionInfo.status)}
                  </span>
                </div>
                <div className={styles.planPricing}>
                  <span className={styles.amount}>
                    ${subscriptionInfo.amount}/{subscriptionInfo.currency.toLowerCase()}
                  </span>
                </div>
              </div>
              
              <div className={styles.billingInfo}>
                <div className={styles.billingItem}>
                  <ThemeIcon icon={Calendar} />
                  <span className={styles.billingLabel}>
                    {subscriptionInfo.status === 'ACTIVE' && subscriptionInfo.nextBillingDate
                      ? `${t("Prochaine facturation", "Next billing")}: ${new Date(subscriptionInfo.nextBillingDate).toLocaleDateString('fr-FR')}`
                      : subscriptionInfo.lastPaymentDate
                      ? `${t("Dernier paiement", "Last payment")}: ${new Date(subscriptionInfo.lastPaymentDate).toLocaleDateString('fr-FR')}`
                      : t("Aucun paiement", "No payments")
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Stats */}
        <div className={styles.paymentStats}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <ThemeIcon icon={DollarSign} />
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>
                ${transactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
              </p>
              <p className={styles.statLabel}>{t("Total payé", "Total Paid")}</p>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <ThemeIcon icon={TrendingUp} />
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>{transactions.length}</p>
              <p className={styles.statLabel}>{t("Transactions", "Transactions")}</p>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <ThemeIcon icon={AlertCircle} />
            </div>
            <div className={styles.statInfo}>
              <p className={styles.statValue}>
                ${transactions.filter(t => t.status === 'PENDING').reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
              </p>
              <p className={styles.statLabel}>{t("En attente", "Pending")}</p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className={styles.transactionsSection}>
          <h4 className={styles.sectionTitle}>{t("Transactions récentes", "Recent Transactions")}</h4>
          <div className={styles.transactionList}>
            {transactions.length > 0 ? (
              transactions.slice(0, 5).map((transaction) => (
                <div key={transaction.id} className={styles.transactionItem}>
                  <div className={styles.transactionInfo}>
                    <div className={styles.transactionHeader}>
                      <span className={styles.transactionDescription}>
                        {transaction.description}
                      </span>
                      <span className={`${styles.paymentStatus} ${styles[transaction.status.toLowerCase()]}`}>
                        {t(transaction.status.toLowerCase(), transaction.status)}
                      </span>
                    </div>
                    <div className={styles.transactionMeta}>
                      <span className={styles.transactionDate}>
                        {new Date(transaction.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                      <span className={styles.paymentMethod}>
                        {transaction.paymentMethod}
                      </span>
                      {transaction.invoiceId && (
                        <span className={styles.invoiceId}>
                          #{transaction.invoiceId}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={styles.transactionAmount}>
                    <span className={styles.amount}>
                      ${transaction.amount} {transaction.currency}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                <p>{t("Aucune transaction", "No transactions")}</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserPaymentSection;
