import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { crops as seedCrops, vehicles as seedVehicles, mandis as seedMandis } from '@/services/mandiData'
import { rankMandis } from '@/lib/calculations'

const cropSearchTerms: Record<string, string[]> = {
  wheat: ['wheat', 'गेहूं', 'gehun'],
  rice: ['rice', 'paddy', 'dhan', 'चावल', 'धान'],
  maize: ['maize', 'mक्का', 'makka'],
  cotton: ['cotton', 'कपास', 'kapas'],
  soybean: ['soybean', 'soya bean', 'सोयाबीन'],
  chickpea: ['chickpea', 'gram', 'चना', 'chana'],
}

// Timeout helper using AbortController
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 4000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ...options.headers,
      }
    })
    clearTimeout(id)
    return response
  } catch (error) {
    clearTimeout(id)
    throw error
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { cropId, weight, vehicleId, location } = body

    if (!cropId || !weight || !vehicleId || !location) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    const crop = seedCrops.find(c => c.id === cropId)
    const vehicle = seedVehicles.find(v => v.id === vehicleId)

    if (!crop || !vehicle) {
      return NextResponse.json({ error: 'Invalid crop or vehicle selected' }, { status: 400 })
    }

    // Prepare mandis
    const localMandis = seedMandis.map(m => ({ ...m }))
    let sourceStatus: 'LIVE_SCRA_REALTIME' | 'LOCAL_FALLBACK_CACHE' = 'LOCAL_FALLBACK_CACHE'
    const parsedPrices: Record<string, number> = {}
    let foundLivePrices = false

    // Attempt live scraping from AGMARKNET
    try {
      console.log("📡 [AGMARKNET] Attempting to scrape live bulletin board...");
      // Fetch the daily bulletin or homepage
      const targetUrl = 'https://agmarknet.gov.in/'
      const res = await fetchWithTimeout(targetUrl, {}, 2000)

      if (res.ok) {
        const html = await res.text()
        const $ = cheerio.load(html)

        // Dynamic search parser that scans table rows
        $('tr').each((_, row) => {
          const cells = $(row).find('td')
          if (cells.length > 0) {
            const text = $(row).text().toLowerCase()
            const matchesCrop = cropSearchTerms[cropId]?.some(term => text.includes(term))

            if (matchesCrop) {
              for (const m of localMandis) {
                const mandiNamePrefix = m.name.split(' ')[0].toLowerCase()
                if (text.includes(mandiNamePrefix) || text.includes(m.location.toLowerCase())) {
                  const numbers: number[] = []
                  cells.each((__, cell) => {
                    const cellText = $(cell).text().trim().replace(/,/g, '')
                    const val = parseFloat(cellText)
                    if (!isNaN(val) && val > 100) {
                      numbers.push(val)
                    }
                  })
                  if (numbers.length >= 1) {
                    // Modal price is typically the last numeric entry in an Agmarknet report row
                    const modalPrice = numbers[numbers.length - 1]
                    parsedPrices[m.id] = modalPrice
                    foundLivePrices = true
                  }
                }
              }
            }
          }
        })
      }

      if (foundLivePrices) {
        sourceStatus = 'LIVE_SCRA_REALTIME'
      }
    } catch (scrapingErr) {
      console.log("⚠️ [AGMARKNET] Portal timed out or blocked the request. Engaging local fallback cache instantly.");
      console.warn('AGMARKNET scraping failed or timed out. Falling back to local cache.', scrapingErr)
    }

    // Resolve final mandi prices
    const resolvedMandis = localMandis.map(m => {
      const price = parsedPrices[m.id] || m.pricePerQT
      return {
        id: m.id,
        name: m.name,
        location: m.location,
        distance: m.distance,
        pricePerQT: price,
      }
    })

    // Perform net arbitrage ranking
    const finalMandis = rankMandis(
      resolvedMandis,
      weight,
      vehicle.mileage,
      crop.msp
    )

    const bestMandi = finalMandis[0]

    // AI recommendation using Gemini Flash
    let aiRecommendation = null
    let geminiKeyMissing = false

    if (!process.env.GEMINI_API_KEY) {
      geminiKeyMissing = true
    } else {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
        const model = genAI.getGenerativeModel({
          model: "gemini-3.5-flash",
          generationConfig: {
            responseMimeType: "application/json",
          },
          systemInstruction: `You are Kisan-Marg AI, a smart agricultural logistics assistant.
Your task is to analyze net arbitrage options for a farmer and recommend the best mandi.
You must return a clean, valid JSON object containing exactly these fields:
- "optimalMarketChoice": The name of the best mandi (e.g. "Shahabad Mandi").
- "preciseMarginDifferential": The exact numerical difference between the net profit of the recommended mandi and the Minimum Support Price (MSP) total value (Weight * MSP), i.e. net_profit - (weight * msp).
- "advisoryNotification": A warm, intuitive, localized advisory message in Hindi and English advising the farmer on the route, weather/demand, vehicle capacity, and steps to maximize profit.

Do not include any other text, markdown formatting, or triple backticks in your output. Just the JSON object.`,
        })

        const prompt = `
Crop: ${crop.name_en} (MSP: ₹${crop.msp}/QT)
Weight: ${weight} Quintals
Vehicle: ${vehicle.name_en} (Capacity: ${vehicle.capacity} QT, Mileage: ${vehicle.mileage} km/l)
Base Location: ${location}

Mandi Options analyzed:
${finalMandis.map(m => `- ${m.mandi_name}: Distance ${m.distance}km, Price ₹${m.price_per_qt}/QT, Net Profit ₹${m.net_profit}, Logistics Cost ₹${m.logistics_cost}`).join('\n')}

Analyze these choices and recommend the optimal market choice, the precise margin differential, and the advisory notification.
`
        const result = await model.generateContent(prompt)
        const text = result.response.text()
        
        let cleanedText = text.trim()
        if (cleanedText.includes('```')) {
          cleanedText = cleanedText.replace(/```json/g, '').replace(/```/g, '').trim()
        }
        aiRecommendation = JSON.parse(cleanedText)
      } catch (geminiErr) {
        console.error('Gemini API execution failed:', geminiErr)
      }
    }

    // Fallback recommendation if Gemini call failed or key is missing
    if (!aiRecommendation && bestMandi) {
      const margin = bestMandi.net_profit - (weight * crop.msp)
      aiRecommendation = {
        optimalMarketChoice: bestMandi.mandi_name,
        preciseMarginDifferential: margin,
        advisoryNotification: `The algorithm recommends ${bestMandi.mandi_name} as the most profitable option. You can gain ₹${margin.toLocaleString('en-IN')} above the MSP baseline. (Local AI Assistant)`,
      }
    }

    return NextResponse.json({
      mandis: finalMandis,
      sourceStatus,
      aiRecommendation,
      geminiKeyMissing,
    })
  } catch (err: any) {
    console.error('Error in arbitrage route:', err)
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
