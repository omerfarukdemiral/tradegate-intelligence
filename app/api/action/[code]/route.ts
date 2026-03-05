import { NextRequest, NextResponse } from "next/server";
import { getCountryByCode } from "@/lib/api/rest-countries";
import { getCountryEconomicData } from "@/lib/api/world-bank";
import { getUpcomingHolidays, getBusinessDays } from "@/lib/api/nager-date";
import { getTradeData } from "@/lib/api/comtrade";
import { getWeatherForecast } from "@/lib/api/open-meteo";
import { getCurrencyTrend, getCurrencyChange } from "@/lib/api/frankfurter";
import { getMarketAnalysis } from "@/lib/api/market-analysis";
import { getTariffRate } from "@/lib/api/wits-tariff";
import { cached, TTL } from "@/lib/cache";
import { getAuthToken, verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SECTOR_LABELS } from "@/lib/sectors";
import {
  generatePaymentRecommendations,
  generateShippingRecommendation,
  generateCurrencyStrategy,
  generateCustomsEstimate,
  generateRiskAssessment,
  generateSummary,
  type ActionCardData,
} from "@/lib/action-engine";
import {
  getPersonalizedTone,
  getShippingAdvice,
  getPaymentAdvice,
  type PersonalizationProfile,
} from "@/lib/personalization";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const upper = code.toUpperCase();

  // Kullanıcı profil bilgisini al (opsiyonel — auth olmasa da çalışır)
  let userHsCode: string | null = null;
  let userSector: string | null = null;
  let userProfile: PersonalizationProfile | null = null;
  try {
    const token = await getAuthToken();
    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        const user = await prisma.user.findUnique({
          where: { id: payload.userId },
          select: {
            hsCode: true,
            sector: true,
            companySize: true,
            exportExperience: true,
            annualRevenue: true,
            profileCompleted: true,
          },
        });
        userHsCode = user?.hsCode ?? null;
        userSector = user?.sector ?? null;
        if (user) {
          userProfile = {
            companySize: user.companySize,
            exportExperience: user.exportExperience,
            annualRevenue: user.annualRevenue,
            sector: userSector,
            hsCode: userHsCode,
            targetRegions: [],
            profileCompleted: user.profileCompleted,
          };
        }
      }
    }
  } catch { /* continue without profile */ }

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
        // Gerçek tarife verisi çek (HS kodu varsa)
        let tariffData = null;
        if (userHsCode) {
          try {
            tariffData = await getTariffRate(upper, userHsCode);
          } catch { /* fallback to regional estimate */ }
        }

        const customs = generateCustomsEstimate(upper, country.region, tariffData);
        const risk = generateRiskAssessment(economic);

        // Sektörel pazar verisi (varsa)
        let marketContext: {
          sectorLabel: string;
          demandFormatted: string;
          turkeySharePercent: number;
          topCompetitor: string;
          topCompetitorShare: number;
        } | null = null;

        if (userHsCode) {
          try {
            const marketData = await getMarketAnalysis(upper, userHsCode);
            if (marketData && marketData.demand.totalImport > 0) {
              const topComp = marketData.competitors.find((c) => !c.isTurkey);
              marketContext = {
                sectorLabel: userSector ? (SECTOR_LABELS[userSector] ?? userSector) : `HS ${userHsCode}`,
                demandFormatted: marketData.demand.formatted,
                turkeySharePercent: marketData.turkeyShare.sharePercent,
                topCompetitor: topComp?.countryName ?? "N/A",
                topCompetitorShare: topComp?.share ?? 0,
              };
            }
          } catch { /* continue without market data */ }
        }

        const topPayment = payment.find((p) => p.suitability === "Önerilen");

        // Summary'yi sektörel bilgiyle zenginleştir
        let sectorSuffix = "";
        if (marketContext) {
          sectorSuffix = ` ${marketContext.sectorLabel} sektöründe ${country.name} ${marketContext.demandFormatted} ithalat yapıyor, Türkiye %${marketContext.turkeySharePercent.toFixed(1)} payla pazarda yer alıyor.`;
        }

        const summary = generateSummary({
          countryName: country.name,
          riskLevel: economic.riskLevel,
          paymentMethod: topPayment?.label ?? "Akreditif",
          shippingBestDay: shipping.bestDayLabel,
          currencyVolatility: currencyStrategy.volatility,
          hedgeUrgency: currencyStrategy.hedgeUrgency,
          transitDays: shipping.estimatedTransitDays,
        }) + sectorSuffix;

        // Kişiselleştirilmiş öneriler
        let personalizedAdvice: { shipping?: string; payment?: string } | null = null;
        if (userProfile) {
          const tone = getPersonalizedTone(userProfile);
          const shippingAdv = getShippingAdvice(tone);
          const paymentAdv = getPaymentAdvice(tone, economic.riskLevel);
          if (shippingAdv || paymentAdv) {
            personalizedAdvice = {};
            if (shippingAdv) personalizedAdvice.shipping = shippingAdv;
            if (paymentAdv) personalizedAdvice.payment = paymentAdv;
          }
        }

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
          marketContext,
          personalizedAdvice,
          // Extra for client
          tradeData: tradeData
            ? {
                exportFormatted: tradeData.exportFormatted,
                importFormatted: tradeData.importFormatted,
                topSectors: tradeData.topExportSectors.slice(0, 3),
              }
            : null,
        } as ActionCardData & { tradeData: unknown; marketContext: unknown; personalizedAdvice: unknown };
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
