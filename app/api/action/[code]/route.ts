import { NextRequest, NextResponse } from "next/server";
import { getCountryByCode } from "@/lib/api/rest-countries";
import { getCountryEconomicData } from "@/lib/api/world-bank";
import { getUpcomingHolidays, getBusinessDays } from "@/lib/api/nager-date";
import { getTradeData } from "@/lib/api/comtrade";
import { getWeatherForecast } from "@/lib/api/open-meteo";
import { getCurrencyTrend, getCurrencyChange } from "@/lib/api/frankfurter";
import { cached, TTL } from "@/lib/cache";
import {
  generatePaymentRecommendations,
  generateShippingRecommendation,
  generateCurrencyStrategy,
  generateCustomsEstimate,
  generateRiskAssessment,
  generateSummary,
  type ActionCardData,
} from "@/lib/action-engine";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const upper = code.toUpperCase();

  try {
    const data = await cached<ActionCardData | null>(
      `action:${upper}`,
      TTL.SHORT,
      async () => {
        // Tüm veri kaynaklarını paralel fetch et
        const [country, economic, holidays, tradeData, weather] =
          await Promise.all([
            getCountryByCode(upper),
            getCountryEconomicData(upper),
            getUpcomingHolidays(upper, 90),
            getTradeData(upper),
            getWeatherForecast(upper),
          ]);

        if (!country) return null;

        // İş günü hesapla
        const now = new Date();
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(now.getDate() + 30);
        const businessDays = await getBusinessDays(upper, now, thirtyDaysLater);

        // Para birimi
        const currencyCode = Object.keys(country.currencies)[0] ?? "EUR";

        // Döviz trend + değişim
        const [trendData, change7d, change30d] = await Promise.all([
          getCurrencyTrend(currencyCode, "TRY", 30),
          getCurrencyChange(currencyCode, "TRY", 7),
          getCurrencyChange(currencyCode, "TRY", 30),
        ]);

        // Aksiyon önerileri üret
        const payment = generatePaymentRecommendations(economic.riskScore);
        const shipping = generateShippingRecommendation(
          upper,
          weather,
          holidays,
          businessDays
        );
        const currencyStrategy = generateCurrencyStrategy(
          currencyCode,
          trendData,
          change7d?.change ?? null,
          change30d?.change ?? null
        );
        const customs = generateCustomsEstimate(upper, country.region);
        const risk = generateRiskAssessment(economic);

        const topPayment = payment.find((p) => p.suitability === "Önerilen");
        const summary = generateSummary({
          countryName: country.name,
          riskLevel: economic.riskLevel,
          paymentMethod: topPayment?.label ?? "Akreditif",
          shippingBestDay: shipping.bestDayLabel,
          currencyVolatility: currencyStrategy.volatility,
          hedgeUrgency: currencyStrategy.hedgeUrgency,
          transitDays: shipping.estimatedTransitDays,
        });

        return {
          country: {
            code: upper,
            name: country.name,
            flag: country.flag,
            capital: country.capital,
            currency: currencyCode,
            region: country.region,
          },
          generatedAt: new Date().toISOString(),
          payment,
          shipping,
          currency: currencyStrategy,
          customs,
          risk,
          summary,
          // Extra for client
          tradeData: tradeData
            ? {
                exportFormatted: tradeData.exportFormatted,
                importFormatted: tradeData.importFormatted,
                topSectors: tradeData.topExportSectors.slice(0, 3),
              }
            : null,
        } as ActionCardData & { tradeData: unknown };
      }
    );

    if (!data) {
      return NextResponse.json(
        { error: "Ülke bulunamadı" },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Aksiyon kartı oluşturulamadı" },
      { status: 500 }
    );
  }
}
