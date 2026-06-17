export interface ProfitCalculation {
  mandi_id: string
  mandi_name: string
  distance: number
  price_per_qt: number
  logistics_cost: number
  total_value: number
  net_profit: number
  net_profit_per_qt: number
  efficiency_score: number
  status: 'excellent' | 'good' | 'fair' | 'poor'
}

export function calculateProfit(
  weight: number, // in quintals
  pricePerQT: number,
  distance: number,
  mileage: number,
  basePrice: number, // MSP or market base price
): ProfitCalculation {
  const fuelSurcharge = calculateFuelSurcharge(distance, mileage)
  const hamaali = calculateHamaali(weight)
  const toll = calculateNhaiToll(distance).amount
  const logistics_cost = fuelSurcharge + hamaali + toll
  const total_value = weight * pricePerQT
  const net_profit = total_value - logistics_cost
  const net_profit_per_qt = weight > 0 ? net_profit / weight : 0
  
  // Calculate efficiency score (0-100)
  const profit_margin = total_value > 0 ? (net_profit / total_value) * 100 : 0
  const efficiency_score = Math.max(0, Math.min(100, profit_margin * 2))
  
  // Determine status based on profit margin
  let status: 'excellent' | 'good' | 'fair' | 'poor'
  if (profit_margin >= 15) status = 'excellent'
  else if (profit_margin >= 8) status = 'good'
  else if (profit_margin >= 0) status = 'fair'
  else status = 'poor'
  
  return {
    mandi_id: '',
    mandi_name: '',
    distance,
    price_per_qt: pricePerQT,
    logistics_cost,
    total_value,
    net_profit,
    net_profit_per_qt,
    efficiency_score,
    status,
  }
}

export function rankMandis(
  mandis: Array<{ id: string; name: string; distance: number; pricePerQT: number }>,
  weight: number,
  mileage: number,
  basePrice: number,
): ProfitCalculation[] {
  return mandis
    .map(mandi => ({
      ...calculateProfit(weight, mandi.pricePerQT, mandi.distance, mileage, basePrice),
      mandi_id: mandi.id,
      mandi_name: mandi.name,
    }))
    .sort((a, b) => b.net_profit - a.net_profit)
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'excellent':
      return 'bg-green-50 border-green-300'
    case 'good':
      return 'bg-emerald-50 border-emerald-300'
    case 'fair':
      return 'bg-yellow-50 border-yellow-300'
    case 'poor':
      return 'bg-red-50 border-red-300'
    default:
      return 'bg-gray-50 border-gray-300'
  }
}

export const HAMAALI_RATE_PER_QT = 18

export function calculateFuelSurcharge(distance: number, mileage: number): number {
  if (mileage <= 0) return 0
  return (distance / mileage) * 95.5
}

export function calculateHamaali(weight: number, ratePerQt = HAMAALI_RATE_PER_QT): number {
  return weight * ratePerQt
}

export interface NhaiTollResult {
  amount: number
  bracket: string
  formula: string
}

export function calculateNhaiToll(distance: number): NhaiTollResult {
  if (distance <= 40) {
    return {
      amount: 0,
      bracket: '0–40 km bracket',
      formula: '₹0 flat',
    }
  }
  if (distance <= 100) {
    return {
      amount: 150,
      bracket: '41–100 km bracket',
      formula: '₹150 flat',
    }
  }
  return {
    amount: 350,
    bracket: '100+ km bracket',
    formula: '₹350 flat',
  }
}

export function getStatusTextColor(status: string): string {
  switch (status) {
    case 'excellent':
      return 'text-green-700'
    case 'good':
      return 'text-emerald-700'
    case 'fair':
      return 'text-yellow-700'
    case 'poor':
      return 'text-red-700'
    default:
      return 'text-gray-700'
  }
}
