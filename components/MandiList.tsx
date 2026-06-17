'use client'

import { t, type Language } from '@/lib/translations'
import { formatCurrency, getStatusColor, getStatusTextColor } from '@/lib/calculations'
import type { ProfitCalculation } from '@/lib/calculations'

interface MandiListProps {
  language: Language
  mandis: ProfitCalculation[]
}

export function MandiList({ language, mandis }: MandiListProps) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border/50 p-6 shadow-sm transition-colors duration-200">
      <h2 className="text-lg font-bold text-foreground mb-6">{t('nearby_mandis', language)}</h2>

      {mandis.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm font-medium">Configure crop, weight, and vehicle to see mandis</p>
        </div>
      ) : (
        <div className="space-y-4">
          {mandis.map((mandi, index) => (
            <MandiCard key={mandi.mandi_id} mandi={mandi} language={language} rank={index + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

interface MandiCardProps {
  language: Language
  mandi: ProfitCalculation
  rank: number
}

function MandiCard({ language, mandi, rank }: MandiCardProps) {
  const statusColor = getStatusColor(mandi.status)
  const statusTextColor = getStatusTextColor(mandi.status)

  return (
    <div className={`rounded-xl border-2 p-5 transition-all duration-200 ${statusColor}`}>
      {/* Header with rank */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary dark:bg-primary text-primary-foreground text-xs font-bold">
              {rank}
            </span>
            <h3 className="text-lg font-bold text-foreground">{mandi.mandi_name}</h3>
          </div>
        </div>

        {/* Status Badge */}
        <div
          className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors duration-200 ${statusTextColor}`}
        >
          {mandi.status.charAt(0).toUpperCase() + mandi.status.slice(1)}
        </div>
      </div>

      {/* Three column grid for key metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Distance */}
        <div className="bg-card/60 dark:bg-card/40 rounded-lg p-3 border border-border/50 dark:border-border/30">
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">{t('distance', language)}</p>
          <p className="text-base font-black text-foreground mt-1.5">{mandi.distance}km</p>
        </div>

        {/* Price per QTL */}
        <div className="bg-card/60 dark:bg-card/40 rounded-lg p-3 border border-border/50 dark:border-border/30">
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">{t('price', language)}</p>
          <p className="text-base font-black text-foreground mt-1.5">₹{mandi.price_per_qt}</p>
        </div>

        {/* Logistics Cost */}
        <div className="bg-card/60 dark:bg-card/40 rounded-lg p-3 border border-border/50 dark:border-border/30">
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">{t('logistics', language)}</p>
          <p className="text-base font-black text-foreground mt-1.5">
            {formatCurrency(mandi.logistics_cost)}
          </p>
        </div>
      </div>

      {/* Net Value highlight */}
      <div className="bg-card/80 dark:bg-card/60 rounded-lg p-4 border-2 border-primary/30 dark:border-primary/40">
        <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2">
          {t('net_value', language)}
        </p>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-2xl font-black text-foreground">
            {formatCurrency(mandi.net_profit)}
          </p>
          <p className="text-xs font-bold text-primary dark:text-primary">
            ₹{mandi.net_profit_per_qt.toFixed(0)}/QTL
          </p>
        </div>
      </div>
    </div>
  )
}
