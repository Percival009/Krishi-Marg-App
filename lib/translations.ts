export type Language = 'en' | 'hi'

export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Header
    header_title: 'Kisan-Marg',
    header_location: 'Current Location',
    language: 'Language',
    english: 'English',
    hindi: 'हिंदी',
    
    // Configuration
    config_title: 'Configure Your Shipment',
    select_crop: 'Select Crop',
    total_weight: 'Total Weight (Quintals)',
    weight_placeholder: 'Enter weight in quintals',
    
    // Vehicles
    vehicle_title: 'Select Vehicle',
    tata_ace: 'Tata Ace',
    mahindra_pickup: 'Mahindra Pickup',
    tractor_trolley: 'Tractor Trolley',
    capacity: 'Capacity',
    quintals: 'QTL',
    
    // AI Recommendation
    ai_recommendation: 'AI Profit Recommendation',
    recommended_mandi: 'Recommended Mandi',
    net_profit: 'Net Profit',
    sell_at: 'Sell at {{mandi}} for {{profit}} net profit',
    
    // Mandis List
    nearby_mandis: 'Regional Mandis Within 100km',
    distance: 'Distance',
    price: 'Price/QTL',
    logistics: 'Logistics',
    net_value: 'Net Value',
    excellent: 'Excellent',
    good: 'Good',
    fair: 'Fair',
    poor: 'Poor',
    km: 'km',
  },
  hi: {
    // Header
    header_title: 'किसान-मार्ग',
    header_location: 'वर्तमान स्थान',
    language: 'भाषा',
    english: 'English',
    hindi: 'हिंदी',
    
    // Configuration
    config_title: 'अपना शिपमेंट कॉन्फ़िगर करें',
    select_crop: 'फसल चुनें',
    total_weight: 'कुल वजन (क्विंटल)',
    weight_placeholder: 'क्विंटल में वजन दर्ज करें',
    
    // Vehicles
    vehicle_title: 'वाहन चुनें',
    tata_ace: 'टाटा एस',
    mahindra_pickup: 'महिंद्रा पिकअप',
    tractor_trolley: 'ट्रैक्टर ट्रॉली',
    capacity: 'क्षमता',
    quintals: 'क्विं',
    
    // AI Recommendation
    ai_recommendation: 'एआई लाभ सुझाव',
    recommended_mandi: 'अनुशंसित मंडी',
    net_profit: 'शुद्ध लाभ',
    sell_at: '{{mandi}} पर {{profit}} शुद्ध लाभ के लिए बेचें',
    
    // Mandis List
    nearby_mandis: '100 किमी के भीतर क्षेत्रीय मंडियां',
    distance: 'दूरी',
    price: 'मूल्य/क्विंटल',
    logistics: 'रसद',
    net_value: 'शुद्ध मूल्य',
    excellent: 'शानदार',
    good: 'अच्छा',
    fair: 'ठीक है',
    poor: 'कमजोर',
    km: 'किमी',
  },
}

export function t(key: string, language: Language, vars?: Record<string, string>): string {
  let text = translations[language][key as keyof typeof translations['en']] || key
  
  if (vars) {
    Object.entries(vars).forEach(([key, value]) => {
      text = text.replace(`{{${key}}}`, value)
    })
  }
  
  return text
}
