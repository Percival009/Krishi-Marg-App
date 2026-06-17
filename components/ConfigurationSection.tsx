'use client'

import { t, type Language } from '@/lib/translations'
import { crops } from '@/lib/mockData'

interface ConfigurationSectionProps {
  language: Language
  selectedCrop: string
  onCropChange: (cropId: string) => void
  weight: number
  onWeightChange: (weight: number) => void
}

export function ConfigurationSection({
  language,
  selectedCrop,
  onCropChange,
  weight,
  onWeightChange,
}: ConfigurationSectionProps) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border/50 p-6 shadow-sm transition-colors duration-200">
      <h2 className="text-lg font-bold text-foreground mb-6">{t('config_title', language)}</h2>

      {/* Crop Selector */}
      <div className="mb-6">
        <label className="block text-sm font-bold text-foreground mb-3 uppercase tracking-wide">
          {t('select_crop', language)}
        </label>
        <select
          value={selectedCrop}
          onChange={(e) => onCropChange(e.target.value)}
          className="w-full h-12 px-4 rounded-lg border-2 border-border bg-secondary/50 dark:bg-secondary text-foreground font-semibold text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all duration-200 appearance-none cursor-pointer"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 0.75rem center',
            paddingRight: '2.5rem',
          }}
        >
          <option value="" disabled>
            {t('select_crop', language)}
          </option>
          {crops.map((crop) => (
            <option key={crop.id} value={crop.id}>
              {language === 'en' ? crop.name_en : crop.name_hi}
            </option>
          ))}
        </select>
      </div>

      {/* Weight Input */}
      <div>
        <label className="block text-sm font-bold text-foreground mb-3 uppercase tracking-wide">
          {t('total_weight', language)}
        </label>
        <div className="relative">
          <input
            type="number"
            value={weight || ''}
            onChange={(e) => onWeightChange(parseFloat(e.target.value) || 0)}
            placeholder={t('weight_placeholder', language)}
            min="0"
            step="0.5"
            className="w-full h-12 px-4 rounded-lg border-2 border-border bg-secondary/50 dark:bg-secondary text-foreground font-semibold text-base placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all duration-200"
          />
          {weight > 0 && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground pointer-events-none">
              {t('quintals', language)}
            </span>
          )}
        </div>
        {weight > 0 && (
          <p className="text-xs text-muted-foreground mt-3 font-semibold">
            ✓ {weight} {t('quintals', language)} configured
          </p>
        )}
      </div>
    </div>
  )
}
