'use client'

import { t, type Language } from '@/lib/translations'
import { vehicles, type Vehicle } from '@/lib/mockData'

interface VehiclePickerProps {
  language: Language
  selectedVehicle: string
  onVehicleSelect: (vehicleId: string) => void
}

export function VehiclePicker({ language, selectedVehicle, onVehicleSelect }: VehiclePickerProps) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border/50 p-6 shadow-sm transition-colors duration-200">
      <h2 className="text-lg font-bold text-foreground mb-6">{t('vehicle_title', language)}</h2>

      <div className="grid grid-cols-1 gap-4">
        {vehicles.map((vehicle) => (
          <button
            key={vehicle.id}
            onClick={() => onVehicleSelect(vehicle.id)}
            className={`p-4 rounded-xl border-3 transition-all duration-200 active:scale-95 ${
              selectedVehicle === vehicle.id
                ? 'border-primary bg-primary/10 dark:bg-primary/20 shadow-md'
                : 'border-border/50 bg-secondary/50 dark:bg-secondary hover:border-primary/60 dark:hover:border-primary/50'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-left flex-1">
                <h3 className="font-bold text-base text-foreground">
                  {language === 'en' ? vehicle.name_en : vehicle.name_hi}
                </h3>
                <p className="text-sm text-muted-foreground mt-1.5 font-medium">
                  {t('capacity', language)}: {vehicle.capacity} {t('quintals', language)}
                </p>
              </div>

              {/* Enhanced Radio button indicator */}
              <div
                className={`w-6 h-6 rounded-full border-3 flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
                  selectedVehicle === vehicle.id
                    ? 'border-primary bg-primary dark:border-primary dark:bg-primary'
                    : 'border-primary/30 bg-card dark:bg-card/50'
                }`}
              >
                {selectedVehicle === vehicle.id && (
                  <div className="w-2.5 h-2.5 bg-primary-foreground rounded-full" />
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
