import { NextRequest, NextResponse } from "next/server";
import { getAuthToken, verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getMarketAnalysis } from "@/lib/api/market-analysis";
import {
  calculateMarketFitScore,
  hasTradeAgreementWith,
  getAvgTariff,
} from "@/lib/market-score";
import { getCountryEconomicData } from "@/lib/api/world-bank";
import { getCurrencyChange } from "@/lib/api/frankfurter";
import { getCountryByCode } from "@/lib/api/rest-countries";
import { getTariffRate } from "@/lib/api/wits-tariff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;

  // HS kodunu query param veya kullanıcı profilinden al
  const searchParams = request.nextUrl.searchParams;
  let hsCode = searchParams.get("hs");

  if (!hsCode) {
    // Kullanıcı profilinden al
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { hsCode: true, sector: true },
    });

    hsCode = user?.hsCode ?? null;

    // Sektörden fallback
    if (!hsCode && user?.sector) {
      const SECTOR_PRIMARY_HS: Record<string, string> = {
        tekstil: "62",
        gida: "20",
        otomotiv: "87",
        makine: "84",
        kimya: "39",
        demir_celik: "72",
        insaat: "69",
        mobilya: "94",
        tarim: "07",
        elektronik: "85",
        seramik: "69",
        madencilik: "25",
        saglik: "30",
        kozmetik: "33",
      };
      hsCode = SECTOR_PRIMARY_HS[user.sector] ?? null;
    }
  }

  if (!hsCode) {
    return NextResponse.json(
      {
        error: "HS kodu gerekli",
        code: "NO_HS_CODE",
        message: "Sektörel pazar analizi için firma profilinizi tamamlayın",
      },
      { status: 400 }
    );
  }

  try {
    // Paralel veri çekimi (tarife verisi dahil)
    const [marketData, economicData, countryInfo, tariffData] = await Promise.all([
      getMarketAnalysis(code, hsCode),
      getCountryEconomicData(code).catch(() => null),
      getCountryByCode(code).catch(() => null),
      getTariffRate(code, hsCode).catch(() => null),
    ]);

    // Döviz volatilitesi hesapla
    let currencyVolatility = 3; // varsayılan
    if (countryInfo?.currencies) {
      const currencyCode = Object.keys(countryInfo.currencies)[0];
      if (currencyCode && currencyCode !== "TRY") {
        const change = await getCurrencyChange(currencyCode, "TRY", 30).catch(() => null);
        if (change) currencyVolatility = Math.abs(change.change);
      }
    }

    // Market fit score hesapla
    const riskScore = economicData?.riskScore ?? 5;
    const lpiScore = economicData?.lpiScore ?? 2.5;

    const fitScore = calculateMarketFitScore({
      marketData,
      riskScore,
      lpiScore,
      hasTradeAgreement: hasTradeAgreementWith(code),
      avgTariffPercent: getAvgTariff(code),
      currencyVolatility30d: currencyVolatility,
    });

    return NextResponse.json({
      market: marketData,
      fitScore,
      tariff: tariffData ? {
        effectiveRate: tariffData.effectiveRate,
        effectiveRateLabel: tariffData.effectiveRateLabel,
        mfnRate: tariffData.mfnRate,
        tariffType: tariffData.tariffType,
        tradeAgreement: tariffData.tradeAgreement,
        isCustomsUnion: tariffData.isCustomsUnion,
        source: tariffData.source,
        requiredDocs: tariffData.requiredDocs,
      } : null,
      meta: {
        countryCode: code.toUpperCase(),
        hsCode,
        hasTradeAgreement: hasTradeAgreementWith(code),
        avgTariff: tariffData?.effectiveRate ?? getAvgTariff(code),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Pazar verisi alınamadı" },
      { status: 500 }
    );
  }
}
