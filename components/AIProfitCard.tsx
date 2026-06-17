'use client'

import { t, type Language } from '@/lib/translations'
import { formatCurrency } from '@/lib/calculations'
import type { ProfitCalculation } from '@/lib/calculations'

interface AIProfitCardProps {
  language: Language
  recommendation: ProfitCalculation | null
  loading?: boolean
}

export function AIProfitCard({ language, recommendation, loading = false }: AIProfitCardProps) {
  if (!recommendation) {
    return (
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl border-2 border-primary/30 p-6 shadow-sm transition-colors duration-200">
        <h2 className="text-lg font-bold text-foreground mb-4">{t('ai_recommendation', language)}</h2>
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm font-medium">
            {loading
              ? 'Analyzing mandis...'
              : 'Configure crop, weight, and vehicle to see recommendations'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20 rounded-2xl border-2 border-primary/40 dark:border-primary/50 p-6 shadow-md transition-all duration-200">
      <h2 className="text-lg font-bold text-foreground mb-5">{t('ai_recommendation', language)}</h2>

      <div className="bg-card rounded-xl p-5 border-2 border-primary/20 dark:border-primary/30 shadow-sm">
        <div className="mb-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            {t('recommended_mandi', language)}
          </p>
          <h3 className="text-2xl font-black text-foreground mt-2">{recommendation.mandi_name}</h3>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-primary/5 dark:bg-primary/10 rounded-lg p-3 border-2 border-primary/20 dark:border-primary/30">
            <p className="text-xs text-muted-foreground font-bold uppercase">Distance</p>
            <p className="text-lg font-black text-primary dark:text-primary mt-2">{recommendation.distance} km</p>
          </div>

          <div className="bg-primary/5 dark:bg-primary/10 rounded-lg p-3 border-2 border-primary/20 dark:border-primary/30">
            <p className="text-xs text-muted-foreground font-bold uppercase">Price/QTL</p>
            <p className="text-lg font-black text-primary dark:text-primary mt-2">
              ₹{recommendation.price_per_qt.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="bg-accent/15 dark:bg-accent/25 rounded-xl p-4 border-2 border-accent/50 dark:border-accent/60">
          <p className="text-xs text-accent dark:text-accent font-bold uppercase tracking-widest mb-2">
            {t('net_profit', language)}
          </p>
          <p className="text-3xl font-black text-accent dark:text-accent">
            {formatCurrency(recommendation.net_profit)}
          </p>
          <p className="text-xs text-accent/70 dark:text-accent/75 mt-3 font-semibold">
            After logistics: {formatCurrency(recommendation.logistics_cost)}
          </p>
        </div>

        <div className="mt-5 flex gap-3">
          <div
            className={`flex-1 py-3 px-4 rounded-lg text-center font-bold text-sm transition-all duration-200 ${
              recommendation.status === 'excellent'
                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                : recommendation.status === 'good'
                  ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                  : recommendation.status === 'fair'
                    ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                    : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
            }`}
          >
            {recommendation.status.charAt(0).toUpperCase() + recommendation.status.slice(1)}
          </div>
        </div>
      </div>
    </div>
  )
}
