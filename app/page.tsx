'use client'

import { useState, useMemo, useId, useEffect } from 'react'
import {
  Wheat,
  Scale,
  Truck,
  IndianRupee,
  TrendingUp,
  MapPin,
  Languages,
  ChevronDown,
  Check,
  Sparkles,
  Navigation,
  Tag,
  Package,
  Coins,
  Activity,
  Moon,
  Sun,
  Fuel,
  Users,
  Landmark,
  Search,
  PencilLine,
} from 'lucide-react'
import { crops, vehicles, mandis, baseHubs, type BaseHub } from '@/lib/mockData'
import {
  rankMandis,
  formatCurrency,
  getStatusColor,
  getStatusTextColor,
  calculateFuelSurcharge,
  calculateHamaali,
  calculateNhaiToll,
  HAMAALI_RATE_PER_QT,
  type ProfitCalculation,
} from '@/lib/calculations'
import { t, type Language } from '@/lib/translations'

function useCardClass(isDark: boolean) {
  return isDark
    ? 'bg-zinc-900 border border-zinc-800 rounded-2xl shadow-md shadow-black/20 p-6 transition-all duration-300 hover:shadow-lg hover:border-zinc-750'
    : 'bg-white border border-slate-200 rounded-2xl shadow-md p-6 transition-all duration-300 hover:shadow-lg hover:border-slate-350'
}

export default function Home() {
  const [language, setLanguage] = useState<Language>('en')
  const [selectedCrop, setSelectedCrop] = useState('')
  const [weight, setWeight] = useState(0)
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [location, setLocation] = useState<BaseHub>('Ambala')
  const [showLanguageMenu, setShowLanguageMenu] = useState(false)
  const [showLocationMenu, setShowLocationMenu] = useState(false)
  const [locationSearch, setLocationSearch] = useState('')
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)

  // API Integration states
  const [isLoading, setIsLoading] = useState(false)
  const [apiResult, setApiResult] = useState<{
    mandis: ProfitCalculation[]
    sourceStatus: 'LIVE_SCRA_REALTIME' | 'LOCAL_FALLBACK_CACHE'
    aiRecommendation: {
      optimalMarketChoice: string
      preciseMarginDifferential: number
      advisoryNotification: string
    }
    geminiKeyMissing: boolean
  } | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const cropSelectId = useId()
  const weightInputId = useId()
  const vehicleGroupId = useId()
  const locationSearchId = useId()

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('theme')
    const prefersDark =
      stored === 'dark' ||
      (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)
    setIsDark(prefersDark)
    document.documentElement.classList.toggle('dark', prefersDark)
  }, [])

  const toggleDarkMode = () => {
    const next = !isDark
    setIsDark(next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  // Handle changes and clear API results to force re-analysis
  const handleCropChange = (cropId: string) => {
    setSelectedCrop(cropId)
    setApiResult(null)
  }

  const handleWeightChange = (w: number) => {
    setWeight(w)
    setApiResult(null)
  }

  const handleVehicleChange = (vId: string) => {
    setSelectedVehicle(vId)
    setApiResult(null)
  }

  const handleLocationChange = (loc: BaseHub) => {
    setLocation(loc)
    setApiResult(null)
  }

  const handleAnalyze = async () => {
    if (!selectedCrop || !selectedVehicle || weight <= 0) {
      setToastMessage('Please configure your Crop, Weight, and Vehicle before analysis.')
      return
    }
    setIsLoading(true)
    setToastMessage(null)
    try {
      const response = await fetch('/api/arbitrage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId: selectedCrop,
          weight,
          vehicleId: selectedVehicle,
          location,
        }),
      })
      if (!response.ok) {
        throw new Error('Failed to retrieve live market data')
      }
      const data = await response.json()
      setApiResult(data)
      if (data.geminiKeyMissing) {
        setToastMessage('Warning: GEMINI_API_KEY environment variable is missing. Hydrating local algorithm recommendation instead.')
      }
    } catch (err: any) {
      console.error(err)
      setToastMessage('Error: ' + (err.message || 'Arbitrage engine connection failure.'))
    } finally {
      setIsLoading(false)
    }
  }

  const cropData = crops.find((c) => c.id === selectedCrop)
  const vehicleData = vehicles.find((v) => v.id === selectedVehicle)

  const rankedMandis: ProfitCalculation[] = useMemo(() => {
    if (!cropData || !vehicleData || weight <= 0) {
      return []
    }

    return rankMandis(
      mandis,
      weight,
      vehicleData.mileage,
      cropData.msp,
    )
  }, [cropData, vehicleData, weight])

  const activeMandis = apiResult ? apiResult.mandis : rankedMandis
  const activeBestMandi = activeMandis.length > 0 ? activeMandis[0] : null

  const isConfigured = Boolean(cropData && vehicleData && weight > 0)
  const cardClass = useCardClass(isDark)

  const filteredHubs = baseHubs.filter((hub) =>
    hub.toLowerCase().includes(locationSearch.toLowerCase()),
  )

  const liveMatrix = useMemo(() => {
    const distance = activeBestMandi?.distance ?? 0
    const mileage = vehicleData?.mileage ?? 0
    const fuelSurcharge =
      distance > 0 && mileage > 0
        ? calculateFuelSurcharge(distance, mileage)
        : 0
    const hamaali = weight > 0 ? calculateHamaali(weight) : 0
    const toll = distance > 0 ? calculateNhaiToll(distance) : null
    const total =
      fuelSurcharge + hamaali + (toll?.amount ?? 0)

    return { distance, fuelRate: mileage, fuelSurcharge, hamaali, toll, total }
  }, [activeBestMandi, vehicleData, weight])

  if (!mounted) return null

  const inputClass =
    'h-12 w-full rounded-xl border px-4 text-base font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ' +
    (isDark
      ? 'border-zinc-700 bg-zinc-800 text-slate-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:bg-zinc-900'
      : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white')

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-zinc-950 text-slate-100' : 'bg-zinc-50 text-slate-900'
      }`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-50 border-b shadow-sm backdrop-blur-sm transition-colors duration-300 ${
          isDark
            ? 'border-zinc-800 bg-zinc-950/95'
            : 'border-slate-100 bg-white/95'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <div className="min-w-0 flex-1">
            <h1
              className={`text-2xl font-bold tracking-tight lg:text-3xl ${
                isDark ? 'text-slate-100' : 'text-slate-900'
              }`}
            >
              {t('header_title', language)}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <MapPin
                  className="h-4 w-4 shrink-0 text-emerald-500"
                  aria-hidden="true"
                />
                <span
                  className={`text-sm font-medium ${
                    isDark ? 'text-slate-400' : 'text-slate-700'
                  }`}
                >
                  {t('header_location', language)}:
                </span>
                <span
                  className={`text-sm font-semibold ${
                    isDark ? 'text-slate-100' : 'text-slate-900'
                  }`}
                >
                  {location}
                </span>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowLocationMenu((o) => !o)
                    setLocationSearch('')
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-95 cursor-pointer shadow-sm ${
                    isDark
                      ? 'border-zinc-700 bg-zinc-900 text-emerald-400 hover:bg-zinc-800 hover:border-emerald-500'
                      : 'border-zinc-900 bg-white text-emerald-700 hover:bg-emerald-50 hover:border-emerald-700'
                  }`}
                  aria-expanded={showLocationMenu}
                  aria-haspopup="listbox"
                >
                  <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                  Change Location
                </button>

                {showLocationMenu && (
                  <div
                    className={`absolute left-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border-2 shadow-xl ${
                      isDark
                        ? 'border-zinc-700 bg-zinc-900'
                        : 'border-zinc-900 bg-white'
                    }`}
                  >
                    <div
                      className={`border-b p-3 ${
                        isDark ? 'border-zinc-800' : 'border-slate-100'
                      }`}
                    >
                      <label htmlFor={locationSearchId} className="sr-only">
                        Search regional hub
                      </label>
                      <div className="relative">
                        <Search
                          className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                            isDark ? 'text-zinc-500' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <input
                          id={locationSearchId}
                          type="text"
                          value={locationSearch}
                          onChange={(e) => setLocationSearch(e.target.value)}
                          placeholder="Search hub (Ambala, Karnal…)"
                          className={`h-9 w-full rounded-lg border pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                            isDark
                              ? 'border-zinc-700 bg-zinc-800 text-slate-100 placeholder:text-zinc-500'
                              : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400'
                          }`}
                        />
                      </div>
                    </div>
                    <ul role="listbox" aria-label="Regional base hubs" className="max-h-48 overflow-y-auto">
                      {filteredHubs.map((hub) => (
                        <li key={hub}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={location === hub}
                            onClick={() => {
                              handleLocationChange(hub)
                              setShowLocationMenu(false)
                              setLocationSearch('')
                            }}
                            className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                              location === hub
                                ? isDark
                                  ? 'bg-emerald-950/50 text-emerald-400'
                                  : 'bg-emerald-50 text-emerald-800'
                                : isDark
                                  ? 'text-slate-300 hover:bg-zinc-800'
                                  : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {hub}
                            {location === hub && (
                              <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`relative flex h-11 items-center justify-between rounded-xl border-2 px-3 font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-95 cursor-pointer shadow-sm ${
                isDark
                  ? 'border-zinc-700 bg-zinc-900 text-yellow-400 hover:bg-zinc-800'
                  : 'border-zinc-900 bg-white text-zinc-900 hover:bg-slate-100'
              }`}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              <span className="mr-2 text-xs uppercase tracking-wider">
                {isDark ? 'Dark' : 'Light'}
              </span>
              {isDark ? (
                <Sun className="h-4 w-4 text-yellow-400 fill-yellow-400/20" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-zinc-900 fill-zinc-900/10" aria-hidden="true" />
              )}
            </button>

            {/* Language */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLanguageMenu((open) => !open)}
                className={`flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold shadow-sm transition-all duration-200 hover:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-95 ${
                  isDark
                    ? 'border-zinc-700 bg-zinc-800 text-slate-300 hover:bg-zinc-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-emerald-50/50'
                }`}
                aria-label={t('language', language)}
                aria-expanded={showLanguageMenu}
                aria-haspopup="listbox"
              >
                <Languages className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                {language === 'en' ? 'EN' : 'हि'}
                <ChevronDown
                  className={`h-3.5 w-3.5 ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
              </button>

              {showLanguageMenu && (
                <ul
                  role="listbox"
                  aria-label={t('language', language)}
                  className={`absolute right-0 mt-2 min-w-[148px] overflow-hidden rounded-xl border shadow-lg ${
                    isDark ? 'border-zinc-700 bg-zinc-900' : 'border-slate-100 bg-white'
                  }`}
                >
                  {(['en', 'hi'] as const).map((lang) => (
                    <li key={lang}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={language === lang}
                        onClick={() => {
                          setLanguage(lang)
                          setShowLanguageMenu(false)
                        }}
                        className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium transition-colors ${
                          language === lang
                            ? isDark
                              ? 'bg-emerald-950/50 text-emerald-400'
                              : 'bg-emerald-50 text-emerald-800'
                            : isDark
                              ? 'text-slate-300 hover:bg-zinc-800'
                              : 'text-slate-700 hover:bg-slate-50'
                        } ${lang === 'hi' ? 'border-t ' + (isDark ? 'border-zinc-800' : 'border-slate-100') : ''}`}
                      >
                        {lang === 'en' ? 'English' : 'हिंदी'}
                        {language === lang && (
                          <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12">
        {/* Left column — Configuration */}
        <div className="space-y-6 lg:col-span-5">
          {toastMessage && (
            <div className={`rounded-xl border p-4 shadow-sm flex items-start justify-between gap-3 transition-all duration-300 ${
              toastMessage.startsWith('Error')
                ? 'bg-red-500/10 text-red-500 border-red-500/20'
                : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
            }`}>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-current animate-pulse shrink-0" />
                <p className="text-sm font-semibold">{toastMessage}</p>
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                className="text-xs font-bold uppercase tracking-wider opacity-60 hover:opacity-100 cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          <section aria-labelledby="config-heading">
            <div className={cardClass}>
              <h2
                id="config-heading"
                className={`mb-6 text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
              >
                {t('config_title', language)}
              </h2>

              <div className="mb-6">
                <label
                  htmlFor={cropSelectId}
                  className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-zinc-400"
                >
                  <Wheat className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  {t('select_crop', language)}
                </label>
                <div className="relative">
                  <select
                    id={cropSelectId}
                    value={selectedCrop}
                    onChange={(e) => handleCropChange(e.target.value)}
                    className={`${inputClass} cursor-pointer appearance-none pr-10`}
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
                  <ChevronDown
                    className={`pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 ${
                      isDark ? 'text-zinc-500' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={weightInputId}
                  className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-zinc-400"
                >
                  <Scale className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  {t('total_weight', language)}
                </label>
                <div className="relative">
                  <input
                    id={weightInputId}
                    type="number"
                    inputMode="decimal"
                    value={weight || ''}
                    onChange={(e) => handleWeightChange(parseFloat(e.target.value) || 0)}
                    placeholder={t('weight_placeholder', language)}
                    min="0"
                    step="0.5"
                    className={inputClass}
                  />
                  {weight > 0 && (
                    <span
                      className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold ${
                        isDark ? 'text-zinc-500' : 'text-slate-500'
                      }`}
                    >
                      {t('quintals', language)}
                    </span>
                  )}
                </div>
                {weight > 0 && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {weight} {t('quintals', language)} configured
                  </p>
                )}
              </div>
            </div>
          </section>

          <section aria-labelledby="vehicle-heading">
            <div className={cardClass}>
              <h2
                id="vehicle-heading"
                className={`mb-6 flex items-center gap-2 text-lg font-bold ${
                  isDark ? 'text-slate-100' : 'text-slate-900'
                }`}
              >
                <Truck className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                {t('vehicle_title', language)}
              </h2>

              <div
                role="radiogroup"
                id={vehicleGroupId}
                aria-labelledby="vehicle-heading"
                className="grid grid-cols-1 gap-3 mb-6"
              >
                {vehicles.map((vehicle) => {
                  const isSelected = selectedVehicle === vehicle.id
                  return (
                    <button
                      key={vehicle.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleVehicleChange(vehicle.id)}
                      className={`rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-[0.98] cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-sm shadow-emerald-500/10 dark:bg-emerald-950/30 dark:shadow-emerald-500/20'
                          : isDark
                            ? 'border-zinc-700 bg-zinc-800/50 hover:border-emerald-600 hover:bg-zinc-800'
                            : 'border-slate-200 bg-slate-50 hover:border-emerald-300 hover:bg-white hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-1 items-start gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                              isSelected
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400'
                                : isDark
                                  ? 'bg-zinc-700 text-zinc-400'
                                  : 'bg-white text-slate-600'
                            }`}
                          >
                            <Truck className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div>
                            <h3
                              className={`text-base font-semibold ${
                                isDark ? 'text-slate-100' : 'text-slate-900'
                              }`}
                            >
                              {language === 'en' ? vehicle.name_en : vehicle.name_hi}
                            </h3>
                            <p
                              className={`mt-0.5 text-sm font-medium ${
                                isDark ? 'text-slate-400' : 'text-slate-700'
                              }`}
                            >
                              {t('capacity', language)}: {vehicle.capacity}{' '}
                              {t('quintals', language)}
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              Mileage: {vehicle.mileage} km/l
                            </p>
                          </div>
                        </div>

                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-500'
                              : isDark
                                ? 'border-zinc-600 bg-zinc-800'
                                : 'border-slate-300 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected && (
                            <div className="h-2 w-2 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Submit Action */}
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isLoading || !isConfigured}
                className={`w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-200 shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer ${
                  isLoading || !isConfigured
                    ? 'bg-zinc-400 dark:bg-zinc-800 cursor-not-allowed text-zinc-200 dark:text-zinc-600 shadow-none'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10'
                }`}
              >
                <Sparkles className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
                {isLoading ? 'Analyzing Live Arbitrage...' : 'Analyze Live Arbitrage'}
              </button>
            </div>
          </section>
        </div>

        {/* Right column — Results */}
        <div className="space-y-6 lg:col-span-7">
          {/* AI Recommendation */}
          <section aria-labelledby="ai-heading" aria-live="polite">
            <div className={cardClass}>
              <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50">
                    <IndianRupee
                      className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <Sparkles
                      className="absolute -right-1 -top-1 h-3.5 w-3.5 text-amber-500"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <h2
                      id="ai-heading"
                      className={`text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
                    >
                      {t('ai_recommendation', language)}
                    </h2>
                    <TrendingUp
                      className="h-5 w-5 text-emerald-500"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Source Status Badge */}
                {apiResult && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border transition-colors shadow-sm ${
                      apiResult.sourceStatus === 'LIVE_SCRA_REALTIME'
                        ? 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300'
                        : 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${apiResult.sourceStatus === 'LIVE_SCRA_REALTIME' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span>{apiResult.sourceStatus === 'LIVE_SCRA_REALTIME' ? 'Live' : 'Cache'}</span>
                  </span>
                )}
              </div>

              {isLoading ? (
                <SkeletonCard isDark={isDark} />
              ) : !activeBestMandi ? (
                <div
                  className={`rounded-xl border border-dashed px-4 py-10 text-center ${
                    isDark
                      ? 'border-zinc-700 bg-zinc-800/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <Package
                    className={`mx-auto mb-3 h-8 w-8 ${
                      isDark ? 'text-zinc-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <p
                    className={`text-sm font-medium ${
                      isDark ? 'text-slate-400' : 'text-slate-700'
                    }`}
                  >
                    Configure crop, weight, and vehicle to see recommendations
                  </p>
                </div>
              ) : (
                <div
                  className="rounded-xl border p-5 transition-all duration-300 hover:shadow-lg bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-100"
                >
                  <p
                    className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-zinc-400"
                  >
                    {t('recommended_mandi', language)}
                  </p>
                  <h3
                    className={`mt-1.5 text-2xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
                  >
                    {apiResult ? apiResult.aiRecommendation.optimalMarketChoice : activeBestMandi.mandi_name}
                  </h3>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <MetricTile
                      icon={Navigation}
                      label={t('distance', language)}
                      value={`${activeBestMandi.distance} ${t('km', language)}`}
                      isDark={isDark}
                    />
                    <MetricTile
                      icon={Tag}
                      label={t('price', language)}
                      value={`₹${activeBestMandi.price_per_qt.toLocaleString('en-IN')}`}
                      isDark={isDark}
                    />
                  </div>

                  <div className="mt-4 rounded-xl border p-4 bg-emerald-50/30 border-emerald-200 dark:bg-emerald-950/10 dark:border-emerald-900/40">
                    <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-emerald-800 dark:text-emerald-400">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('net_profit', language)}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-emerald-800 dark:text-emerald-450">
                      {formatCurrency(activeBestMandi.net_profit)}
                    </p>
                    <p
                      className="mt-2 text-xs font-semibold text-slate-500 dark:text-zinc-450"
                    >
                      After logistics: {formatCurrency(activeBestMandi.logistics_cost)}
                    </p>
                  </div>

                  {apiResult?.aiRecommendation?.advisoryNotification && (
                    <div className="mt-4 rounded-xl border p-4 text-sm leading-relaxed bg-white border-slate-200 text-slate-700 dark:bg-zinc-900 dark:border-zinc-850 dark:text-zinc-350">
                      <p className="font-bold text-xs tracking-wider uppercase text-emerald-700 dark:text-emerald-400 mb-1.5 flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Expert Advisory
                      </p>
                      {apiResult.aiRecommendation.advisoryNotification}
                      {apiResult.aiRecommendation.preciseMarginDifferential !== undefined && (
                        <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Margin differential above MSP baseline: +{formatCurrency(apiResult.aiRecommendation.preciseMarginDifferential)}
                        </p>
                      )}
                    </div>
                  )}

                  {!apiResult && (
                    <div className="mt-4 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg">
                      Preview calculated client-side. Click &quot;Analyze Live Arbitrage&quot; to fetch live market prices and AI recommendations.
                    </div>
                  )}

                  <div className="mt-4">
                    <StatusBadge status={activeBestMandi.status} language={language} />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Live Logistics Expense Matrix */}
          <section aria-labelledby="matrix-heading">
            <div className={cardClass}>
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/40">
                  <Activity className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="matrix-heading"
                    className={`text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
                  >
                    Live Logistics Expense Matrix
                  </h2>
                  <p
                    className={`text-xs font-medium ${
                      isDark ? 'text-slate-500' : 'text-slate-600'
                    }`}
                  >
                    Reactive breakdown from {location} base hub
                  </p>
                </div>
              </div>

              {isLoading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-16 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-16 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-16 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ) : !isConfigured ? (
                <p
                  className={`rounded-xl border border-dashed px-4 py-8 text-center text-sm font-medium ${
                    isDark
                      ? 'border-zinc-700 text-slate-500'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Select crop, weight, and vehicle to activate live calculations
                </p>
              ) : (
                <div className="space-y-3">
                  <MatrixRow
                    icon={Fuel}
                    title="Fuel Surcharge"
                    formula={
                      liveMatrix.distance > 0 && liveMatrix.fuelRate > 0
                        ? `${liveMatrix.distance} km ÷ ${liveMatrix.fuelRate} km/l × ₹95.5`
                        : 'Distance ÷ Vehicle Mileage × ₹95.5'
                    }
                    amount={liveMatrix.fuelSurcharge}
                    isDark={isDark}
                  />
                  <div
                    className={`h-px ${isDark ? 'bg-zinc-800' : 'bg-slate-100'}`}
                    role="separator"
                  />
                  <MatrixRow
                    icon={Users}
                    title="Hamaali (Labour Overhead)"
                    formula={
                      weight > 0
                        ? `${weight} QTL × ₹${HAMAALI_RATE_PER_QT}`
                        : `Total Quintals × ₹${HAMAALI_RATE_PER_QT}`
                    }
                    amount={liveMatrix.hamaali}
                    isDark={isDark}
                  />
                  <div
                    className={`h-px ${isDark ? 'bg-zinc-800' : 'bg-slate-100'}`}
                    role="separator"
                  />
                  <MatrixRow
                    icon={Landmark}
                    title="NHAI Toll Surcharge"
                    formula={
                      liveMatrix.toll
                        ? liveMatrix.toll.formula
                        : 'Step-bracket toll by distance'
                    }
                    subtitle={liveMatrix.toll?.bracket}
                    amount={liveMatrix.toll?.amount ?? 0}
                    isDark={isDark}
                  />
                  <div
                    className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 ${
                      isDark
                        ? 'border-emerald-800/50 bg-emerald-950/30'
                        : 'border-emerald-200 bg-emerald-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                      <Coins className="h-4 w-4" aria-hidden="true" />
                      Total Live Expense
                    </span>
                    <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(liveMatrix.total)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Mandis List */}
          <section aria-labelledby="mandis-heading">
            <div className={cardClass}>
              <h2
                id="mandis-heading"
                className={`mb-6 flex items-center gap-2 text-lg font-bold ${
                  isDark ? 'text-slate-100' : 'text-slate-900'
                }`}
              >
                <MapPin className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                {t('nearby_mandis', language)}
              </h2>

              {isLoading ? (
                <SkeletonList isDark={isDark} />
              ) : activeMandis.length === 0 ? (
                <div
                  className={`rounded-xl border border-dashed px-4 py-12 text-center ${
                    isDark
                      ? 'border-zinc-700 bg-zinc-800/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <MapPin
                    className={`mx-auto mb-3 h-8 w-8 ${
                      isDark ? 'text-zinc-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <p
                    className={`text-sm font-medium ${
                      isDark ? 'text-slate-400' : 'text-slate-700'
                    }`}
                  >
                    Configure crop, weight, and vehicle to see mandis
                  </p>
                </div>
              ) : (
                <ul className="space-y-4" role="list">
                  {activeMandis.map((mandi, index) => (
                    <li key={mandi.mandi_id}>
                      <MandiCard
                        mandi={mandi}
                        language={language}
                        rank={index + 1}
                        isDark={isDark}
                        isRecommended={index === 0}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

function SkeletonCard({ isDark }: { isDark: boolean }) {
  return (
    <div className={`animate-pulse rounded-xl border p-5 space-y-4 ${
      isDark ? 'border-zinc-800 bg-zinc-900/60' : 'border-slate-100 bg-white'
    }`}>
      <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded" />
      <div className="h-8 w-60 bg-zinc-300 dark:bg-zinc-700 rounded" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-14 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
        <div className="h-14 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      </div>
      <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
      <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
    </div>
  )
}

function SkeletonList({ isDark }: { isDark: boolean }) {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((n) => (
        <div key={n} className={`animate-pulse rounded-xl border p-5 space-y-3 ${
          isDark ? 'border-zinc-800 bg-zinc-900/40' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center justify-between">
            <div className="h-6 w-40 bg-zinc-300 dark:bg-zinc-700 rounded" />
            <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-12 bg-zinc-200 dark:bg-zinc-800 rounded" />
            <div className="h-12 bg-zinc-200 dark:bg-zinc-800 rounded" />
            <div className="h-12 bg-zinc-200 dark:bg-zinc-800 rounded" />
          </div>
          <div className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

function MetricTile({
  icon: Icon,
  label,
  value,
  isDark,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  label: string
  value: string
  isDark: boolean
}) {
  return (
    <div
      className={`rounded-lg border p-4 transition-all duration-200 ${
        isDark
          ? 'border-zinc-800 bg-zinc-900/40 text-zinc-100'
          : 'border-slate-200 bg-slate-50 text-slate-900'
      }`}
    >
      <p
        className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-zinc-400"
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </p>
      <p
        className="mt-1.5 text-lg font-bold"
      >
        {value}
      </p>
    </div>
  )
}

function MatrixRow({
  icon: Icon,
  title,
  formula,
  subtitle,
  amount,
  isDark,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  title: string
  formula: string
  subtitle?: string
  amount: number
  isDark: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-4 transition-all duration-200 ${
        isDark
          ? 'border-zinc-800 bg-zinc-900/40'
          : 'border-slate-200 bg-slate-50'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p
            className={`flex items-center gap-2 text-sm font-semibold ${
              isDark ? 'text-slate-200' : 'text-slate-900'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
            {title}
          </p>
          <p
            className={`mt-1 font-mono text-xs ${
              isDark ? 'text-slate-500' : 'text-slate-600'
            }`}
          >
            = {formula}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
              {subtitle}
            </p>
          )}
        </div>
        <p className="shrink-0 text-base font-bold text-emerald-700 dark:text-emerald-400">
          {formatCurrency(amount)}
        </p>
      </div>
    </div>
  )
}

function StatusBadge({
  status,
  language,
}: {
  status: ProfitCalculation['status']
  language: Language
}) {
  const styles: Record<ProfitCalculation['status'], string> = {
    excellent: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/20',
    good: 'bg-green-500/10 text-green-600 border-green-500/20 dark:bg-green-500/15 dark:text-green-400 dark:border-green-500/20',
    fair: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/20',
    poor: 'bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/20',
  }

  const label = t(status, language)

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors ${styles[status]}`}
    >
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  )
}

function MandiCard({
  mandi,
  language,
  rank,
  isDark,
  isRecommended,
}: {
  mandi: ProfitCalculation
  language: Language
  rank: number
  isDark: boolean
  isRecommended: boolean
}) {
  return (
    <article
      className={`rounded-xl border p-5 transition-all duration-300 ${
        isRecommended
          ? 'border-emerald-600/30 bg-emerald-500/5 dark:border-emerald-800/40 dark:bg-emerald-950/5'
          : 'border-slate-200 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900/40'
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white"
            aria-label={`Rank ${rank}`}
          >
            {rank}
          </span>
          <h3
            className={`text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
          >
            {mandi.mandi_name}
          </h3>
        </div>
        <StatusBadge status={mandi.status} language={language} />
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2.5">
        {[
          { label: t('distance', language), value: `${mandi.distance}${t('km', language)}` },
          { label: t('price', language), value: `₹${mandi.price_per_qt.toLocaleString('en-IN')}` },
          { label: t('logistics', language), value: formatCurrency(mandi.logistics_cost) },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-lg border p-2.5 transition-colors duration-200 ${
              isDark
                ? 'border-zinc-800 bg-zinc-900/60'
                : 'border-slate-200 bg-white'
            }`}
          >
            <p
              className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400"
            >
              {item.label}
            </p>
            <p
              className={`mt-1 text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div
        className={`rounded-lg border p-4 ${
          isDark
            ? 'border-emerald-900 bg-zinc-900/60'
            : 'border-emerald-250 bg-white'
        }`}
      >
        <p
          className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-zinc-400"
        >
          <Coins className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
          {t('net_value', language)}
        </p>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(mandi.net_profit)}
          </p>
          <p
            className="text-xs font-semibold text-slate-500 dark:text-zinc-400"
          >
            ₹{mandi.net_profit_per_qt.toFixed(0)}/QTL
          </p>
        </div>
      </div>
    </article>
  )
}
