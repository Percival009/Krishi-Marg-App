export interface Crop {
  id: string
  name_en: string
  name_hi: string
  msp: number // Minimum Support Price per quintal
}

export interface Vehicle {
  id: string
  name_en: string
  name_hi: string
  capacity: number // in quintals
  costPerKm: number // cost per kilometer
  fuelConsumptionRate: number // ₹ per km fuel surcharge
  mileage: number // in km/l
}

export const baseHubs = [
  'Ambala',
  'Karnal',
  'Shahabad',
  'Yamunanagar',
  'Panipat',
  'Hisar',
  'Rohtak',
  'Sonipat',
] as const

export type BaseHub = (typeof baseHubs)[number]

export interface Mandi {
  id: string
  name: string
  location: string
  distance: number // in km
  pricePerQT: number // price per quintal
  demand: 'high' | 'medium' | 'low'
}

export const crops: Crop[] = [
  { id: 'wheat', name_en: 'Wheat', name_hi: 'गेहूं', msp: 2125 },
  { id: 'rice', name_en: 'Rice', name_hi: 'चावल', msp: 2100 },
  { id: 'maize', name_en: 'Maize', name_hi: 'मक्का', msp: 1850 },
  { id: 'cotton', name_en: 'Cotton', name_hi: 'कपास', msp: 5500 },
  { id: 'soybean', name_en: 'Soybean', name_hi: 'सोयाबीन', msp: 4300 },
  { id: 'chickpea', name_en: 'Chickpea', name_hi: 'चना', msp: 5100 },
]

export const vehicles: Vehicle[] = [
  { id: 'tata-ace', name_en: 'Tata Ace', name_hi: 'टाटा एस', capacity: 8, costPerKm: 8, fuelConsumptionRate: 5.5, mileage: 16 },
  { id: 'mahindra-pickup', name_en: 'Mahindra Pickup', name_hi: 'महिंद्रा पिकअप', capacity: 12, costPerKm: 10, fuelConsumptionRate: 7, mileage: 12 },
  { id: 'tractor-trolley', name_en: 'Tractor Trolley', name_hi: 'ट्रैक्टर ट्रॉली', capacity: 20, costPerKm: 12, fuelConsumptionRate: 8.5, mileage: 8 },
]

export const mandis: Mandi[] = [
  { id: 'shahabad', name: 'Shahabad Mandi', location: 'Kurukshetra', distance: 15, pricePerQT: 2250, demand: 'high' },
  { id: 'ambala', name: 'Ambala Mandi', location: 'Ambala', distance: 8, pricePerQT: 2180, demand: 'medium' },
  { id: 'yamunanagar', name: 'Yamunanagar Mandi', location: 'Yamunanagar', distance: 25, pricePerQT: 2190, demand: 'high' },
  { id: 'karnal', name: 'Karnal Mandi', location: 'Karnal', distance: 32, pricePerQT: 2210, demand: 'medium' },
  { id: 'panipat', name: 'Panipat Mandi', location: 'Panipat', distance: 45, pricePerQT: 2170, demand: 'low' },
  { id: 'sonipat', name: 'Sonipat Mandi', location: 'Sonipat', distance: 55, pricePerQT: 2160, demand: 'low' },
  { id: 'hisar', name: 'Hisar Mandi', location: 'Hisar', distance: 85, pricePerQT: 2140, demand: 'medium' },
  { id: 'rohtak', name: 'Rohtak Mandi', location: 'Rohtak', distance: 62, pricePerQT: 2175, demand: 'low' },
]
