import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

interface BusinessMetrics {
  monthlyRevenue: string | null
  revenueCurrency: string
  revenueGrowth: number
  newSubscribers: number
  conversionRate: number
  activePlans: number
}

export function useBusinessMetrics() {
  const { isAuthenticated, isAdmin } = useAuth()
  
  const { data: businessMetricsResponse, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? '/admin/metrics/business' : null,
    fetcher, 
    { refreshInterval: 120000 }
  )

  const [metrics, setMetrics] = useState<BusinessMetrics>({
    monthlyRevenue: null,
    revenueCurrency: 'FCFA',
    revenueGrowth: 0,
    newSubscribers: 0,
    conversionRate: 0,
    activePlans: 0
  })

  useEffect(() => {
    if (businessMetricsResponse?.success && businessMetricsResponse?.data) {
      const d = businessMetricsResponse.data as any
      const rev = d.revenue?.total || d.revenue || d.monthlyRevenue || d.totalRevenue
      const currency = d.revenueCurrency || d.currency || 'FCFA'
      const growth = d.growth || d.revenueGrowth || 0
      const subscribers = d.newSubscribers || 0
      const rate = d.conversionRate || 0
      const plans = d.activePlans || 0

      const num = typeof rev === 'number' ? rev : parseFloat(rev)

      setMetrics({
        monthlyRevenue: !isNaN(num) ? num.toLocaleString() : '0',
        revenueCurrency: currency,
        revenueGrowth: growth,
        newSubscribers: subscribers,
        conversionRate: rate,
        activePlans: plans
      })
    }
  }, [businessMetricsResponse])

  return {
    metrics,
    isLoading,
    refresh: mutate
  }
}
