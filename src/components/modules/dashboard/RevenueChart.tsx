import React from 'react';
import { DollarSign, TrendingUp, TrendingDown, Maximize2 } from 'lucide-react';
import { BusinessMetric } from '@/types/dashboard';
import { useLanguage } from '@/components/language-provider';
import styles from './RevenueChart.module.css';

interface RevenueChartProps {
  metrics: BusinessMetric[];
}

const RevenueChart: React.FC<RevenueChartProps> = ({ metrics }) => {
  const { t } = useLanguage();

  const dataPoints = [40, 60, 45, 80, 50, 90, 100];
  const maxPoint = Math.max(...dataPoints);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <DollarSign size={16} className={styles.icon} />
          {t("admin.dashboard.revenueMetrics", "Revenue Metrics")}
        </h2>
        <button className={styles.expandBtn}>
          <Maximize2 size={14} />
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.chartWrapper}>
          <div className={styles.bars}>
            {dataPoints.map((point, index) => {
               const heightPct = (point / maxPoint) * 100;
               return (
                 <div key={index} className={styles.barContainer}>
                   <div 
                     className={styles.bar} 
                     style={{ height: `${heightPct}%` }}
                   >
                     <div className={styles.barGlow} />
                   </div>
                 </div>
               )
            })}
          </div>
        </div>

        <div className={styles.metricsGrid}>
          {metrics && metrics.slice(0, 2).map((metric, index) => (
            <div key={index} className={styles.metricItem}>
              <span className={styles.metricLabel}>{metric.label}</span>
              <div className={styles.metricValueWrapper}>
                <span className={styles.metricValue}>{metric.value.toLocaleString()}</span>
                {metric.change !== 0 && (
                   <span className={`${styles.change} ${metric.change > 0 ? styles.positive : styles.negative}`}>
                     {metric.change > 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                     {Math.abs(metric.change)}%
                   </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;
