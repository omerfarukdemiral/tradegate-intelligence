import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ReportData {
  title: string;
  date: string;
  countryName: string;
  countryCode: string;
  economic: {
    gdp: string;
    inflation: string;
    unemployment: string;
    riskScore: string;
    riskLevel: string;
    lpi: string;
    tradePctGdp: string;
  };
  trade: {
    exportFormatted: string;
    importFormatted: string;
    totalFormatted: string;
    balanceFormatted: string;
    topSectors: { name: string; share: string }[];
  };
  currency: {
    pair: string;
    rate: string;
    change7d: string;
    change30d: string;
  };
  holidays: {
    businessDays: number;
    totalHolidays: number;
    upcoming: { name: string; date: string }[];
  };
}

export function generateCountryReport(data: ReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(10, 15, 28); // tg-ink
  doc.rect(0, 0, pageWidth, 35, "F");

  doc.setTextColor(248, 250, 252); // tg-snow
  doc.setFontSize(18);
  doc.text("TradeGate Intelligence", 14, 16);

  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // tg-mist
  doc.text("Ihracat Zekasi Raporu", 14, 24);
  doc.text(data.date, pageWidth - 14, 16, { align: "right" });
  doc.text(`Rapor: ${data.title}`, pageWidth - 14, 24, { align: "right" });

  let y = 45;

  // Country header
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(16);
  doc.text(`${data.countryName} (${data.countryCode})`, 14, y);
  y += 10;

  // Risk badge
  doc.setFontSize(10);
  const riskColor =
    data.economic.riskLevel === "Dusuk"
      ? [16, 185, 129] // emerald
      : data.economic.riskLevel === "Yuksek"
        ? [244, 63, 94] // rose
        : [245, 158, 11]; // amber

  doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
  doc.text(`Risk: ${data.economic.riskScore}/10 (${data.economic.riskLevel})`, 14, y);
  y += 12;

  // Ekonomik Gostergeler
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.text("Ekonomik Gostergeler", 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Gosterge", "Deger"]],
    body: [
      ["GDP", data.economic.gdp],
      ["Enflasyon", data.economic.inflation],
      ["Issizlik", data.economic.unemployment],
      ["Risk Skoru", `${data.economic.riskScore}/10`],
      ["LPI", data.economic.lpi],
      ["Ticaret/GDP", data.economic.tradePctGdp],
    ],
    theme: "grid",
    headStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 60 },
      1: { cellWidth: 60, halign: "right" },
    },
    margin: { left: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  // Ticaret Verileri
  doc.setFontSize(12);
  doc.text("TR Ticaret Verileri", 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Metrik", "Deger"]],
    body: [
      ["Ihracat", data.trade.exportFormatted],
      ["Ithalat", data.trade.importFormatted],
      ["Toplam Ticaret", data.trade.totalFormatted],
      ["Ticaret Dengesi", data.trade.balanceFormatted],
    ],
    theme: "grid",
    headStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 60 },
      1: { cellWidth: 60, halign: "right" },
    },
    margin: { left: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // İhracat Sektörleri
  if (data.trade.topSectors.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [["Sektor", "Pay"]],
      body: data.trade.topSectors.map((s) => [s.name, `%${s.share}`]),
      theme: "grid",
      headStyles: { fillColor: [14, 165, 233], textColor: [248, 250, 252] },
      styles: { fontSize: 9, cellPadding: 4 },
      margin: { left: 14 },
    });

    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  }

  // Doviz
  doc.setFontSize(12);
  doc.text("Doviz Bilgileri", 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Parite", "Kur", "7g Degisim", "30g Degisim"]],
    body: [
      [
        data.currency.pair,
        data.currency.rate,
        data.currency.change7d,
        data.currency.change30d,
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    margin: { left: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  // Takvim
  if (y < 250) {
    doc.setFontSize(12);
    doc.text("Takvim & Is Gunleri", 14, y);
    y += 6;

    const calendarBody = [
      ["Is Gunu (30g)", data.holidays.businessDays.toString()],
      ["Tatil Sayisi", data.holidays.totalHolidays.toString()],
      ...data.holidays.upcoming.slice(0, 5).map((h) => [h.name, h.date]),
    ];

    autoTable(doc, {
      startY: y,
      head: [["Bilgi", "Deger"]],
      body: calendarBody,
      theme: "grid",
      headStyles: { fillColor: [139, 92, 246], textColor: [248, 250, 252] },
      styles: { fontSize: 9, cellPadding: 4 },
      margin: { left: 14 },
    });
  }

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "TradeGate Intelligence | Kaynaklar: World Bank, UN Comtrade, Frankfurter (ECB), Nager.Date",
    14,
    pageHeight - 10
  );
  doc.text(
    `Olusturulma: ${new Date().toLocaleDateString("tr-TR")}`,
    pageWidth - 14,
    pageHeight - 10,
    { align: "right" }
  );

  // İndir — ülke adıyla dosya ismi
  const slug = data.countryName
    .toLowerCase()
    .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g")
    .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  doc.save(`tradegate-${slug}-ulke-raporu.pdf`);
}

/**
 * Karşılaştırma PDF raporu
 */
/**
 * Pazar Giriş Raporu — Sektörel analiz + tam pazar değerlendirme
 */
interface MarketEntryReportData {
  countryName: string;
  countryCode: string;
  date: string;
  companyName: string;
  sectorLabel: string;
  hsCode: string;
  // Pazar Talebi
  market: {
    totalImport: string;
    year: number;
    turkeyExport: string;
    turkeyShare: string;
    turkeyRank: number;
  };
  // Rakipler
  competitors: { name: string; share: string; value: string }[];
  // Trend
  trend: { year: number; value: string }[];
  // Pazar Uygunluk Skoru
  fitScore: {
    total: number;
    label: string;
    breakdown: {
      marketSize: number;
      growth: number;
      competition: number;
      risk: number;
      logistics: number;
      tradeEase: number;
      currencyStability: number;
    };
  };
  // Ekonomik
  economic: {
    gdp: string;
    inflation: string;
    unemployment: string;
    riskScore: string;
    riskLevel: string;
    lpi: string;
  };
  // Döviz
  currency: {
    pair: string;
    rate: string;
    volatility: string;
  };
  // Gümrük
  customs: {
    tariff: string;
    agreement: string | null;
    docs: string[];
  };
}

export function generateMarketEntryReport(data: MarketEntryReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const addFooter = (pageNum: number) => {
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      "TradeGate Intelligence | Pazar Giris Raporu",
      14,
      pageHeight - 10
    );
    doc.text(
      `Sayfa ${pageNum}`,
      pageWidth - 14,
      pageHeight - 10,
      { align: "right" }
    );
  };

  // ═══ Sayfa 1: Kapak ═══
  doc.setFillColor(10, 15, 28);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // Logo alanı
  doc.setTextColor(139, 92, 246); // tg-violet
  doc.setFontSize(28);
  doc.text("TradeGate", pageWidth / 2, 60, { align: "center" });
  doc.setFontSize(14);
  doc.setTextColor(16, 185, 129); // tg-emerald
  doc.text("Intelligence", pageWidth / 2, 72, { align: "center" });

  // Çizgi
  doc.setDrawColor(139, 92, 246);
  doc.setLineWidth(0.5);
  doc.line(60, 85, pageWidth - 60, 85);

  // Rapor başlığı
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(22);
  doc.text("Pazar Giris Raporu", pageWidth / 2, 105, { align: "center" });

  doc.setFontSize(16);
  doc.setTextColor(226, 232, 240);
  doc.text(`${data.countryName} (${data.countryCode})`, pageWidth / 2, 120, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(148, 163, 184);
  doc.text(`Sektor: ${data.sectorLabel}`, pageWidth / 2, 138, { align: "center" });
  doc.text(`HS Kodu: ${data.hsCode}`, pageWidth / 2, 150, { align: "center" });

  // Firma
  doc.setFontSize(11);
  doc.setTextColor(148, 163, 184);
  doc.text(`Hazirlayan: ${data.companyName}`, pageWidth / 2, 175, { align: "center" });
  doc.text(data.date, pageWidth / 2, 187, { align: "center" });

  // Skor büyük
  doc.setFontSize(48);
  const scoreColor = data.fitScore.total >= 80 ? [16, 185, 129]
    : data.fitScore.total >= 60 ? [14, 165, 233]
    : data.fitScore.total >= 40 ? [245, 158, 11]
    : [244, 63, 94];
  doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.text(`${data.fitScore.total}`, pageWidth / 2, 225, { align: "center" });
  doc.setFontSize(12);
  doc.text(`Pazar Uygunluk Skoru — ${data.fitScore.label}`, pageWidth / 2, 240, { align: "center" });

  addFooter(1);

  // ═══ Sayfa 2: Yönetici Özeti + Pazar Büyüklüğü ═══
  doc.addPage();
  doc.setFillColor(10, 15, 28);
  doc.rect(0, 0, pageWidth, 30, "F");
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(14);
  doc.text("Yonetici Ozeti", 14, 20);

  let y = 42;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);

  const summaryLines = [
    `${data.countryName}, ${data.sectorLabel} sektorunde yillik ${data.market.totalImport} ithalat yapmaktadir (${data.market.year}).`,
    `Turkiye'nin bu pazardaki payi ${data.market.turkeyShare} (${data.market.turkeyExport}) ile ${data.market.turkeyRank}. sirada yer almaktadir.`,
    `Pazar uygunluk skoru ${data.fitScore.total}/100 (${data.fitScore.label}) olarak hesaplanmistir.`,
  ];

  for (const line of summaryLines) {
    doc.text(line, 14, y);
    y += 7;
  }

  y += 6;

  // Pazar Büyüklüğü tablosu
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.text("Pazar Buyuklugu & Talep", 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Gosterge", "Deger"]],
    body: [
      ["Toplam Ithalat", data.market.totalImport],
      ["Veri Yili", data.market.year.toString()],
      ["Turkiye Ihracati", data.market.turkeyExport],
      ["Turkiye Payi", data.market.turkeyShare],
      ["Turkiye Siralama", `#${data.market.turkeyRank}`],
    ],
    theme: "grid",
    headStyles: { fillColor: [139, 92, 246], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 60, halign: "right" } },
    margin: { left: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  // Trend tablosu
  if (data.trend.length > 0) {
    doc.setFontSize(12);
    doc.text("Yillik Ithalat Trendi", 14, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      head: [["Yil", "Ithalat Degeri"]],
      body: data.trend.map(t => [t.year.toString(), t.value]),
      theme: "grid",
      headStyles: { fillColor: [14, 165, 233], textColor: [248, 250, 252] },
      styles: { fontSize: 9, cellPadding: 4 },
      margin: { left: 14 },
    });

    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  }

  // Ekonomik göstergeler
  if (y > 200) { doc.addPage(); y = 20; }
  doc.setFontSize(12);
  doc.text("Ekonomik Gostergeler", 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Gosterge", "Deger"]],
    body: [
      ["GDP", data.economic.gdp],
      ["Enflasyon", data.economic.inflation],
      ["Issizlik", data.economic.unemployment],
      ["Risk Skoru", `${data.economic.riskScore}/10 (${data.economic.riskLevel})`],
      ["LPI", data.economic.lpi],
    ],
    theme: "grid",
    headStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 60, halign: "right" } },
    margin: { left: 14 },
  });

  addFooter(2);

  // ═══ Sayfa 3: Rekabet Analizi ═══
  doc.addPage();
  doc.setFillColor(10, 15, 28);
  doc.rect(0, 0, pageWidth, 30, "F");
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(14);
  doc.text("Rekabet Analizi", 14, 20);

  y = 42;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.text(
    `${data.countryName} pazarinda ${data.sectorLabel} sektorunun en buyuk ihracatcilari:`,
    14, y
  );
  y += 8;

  if (data.competitors.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [["#", "Ulke", "Pazar Payi", "Ihracat Degeri"]],
      body: data.competitors.map((c, i) => [
        (i + 1).toString(),
        c.name,
        c.share,
        c.value,
      ]),
      theme: "grid",
      headStyles: { fillColor: [245, 158, 11], textColor: [10, 15, 28] },
      styles: { fontSize: 9, cellPadding: 4 },
      margin: { left: 14 },
      didParseCell(hookData) {
        // Türkiye satırını vurgula
        if (hookData.section === "body") {
          const name = String(data.competitors[hookData.row.index]?.name ?? "");
          if (name === "Turkiye" || name === "Turkey") {
            hookData.cell.styles.fillColor = [139, 92, 246];
            hookData.cell.styles.textColor = [248, 250, 252];
          }
        }
      },
    });

    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  }

  // Pazar Uygunluk Skoru detay
  if (y > 180) { doc.addPage(); y = 20; }
  doc.setFontSize(12);
  doc.text("Pazar Uygunluk Skoru Detayi", 14, y);
  y += 6;

  const breakdownMeta: Record<string, { label: string; weight: string }> = {
    marketSize: { label: "Pazar Buyuklugu", weight: "%25" },
    growth: { label: "Buyume Trendi", weight: "%15" },
    competition: { label: "Rekabet Yogunlugu", weight: "%15" },
    risk: { label: "Risk", weight: "%20" },
    logistics: { label: "Lojistik", weight: "%10" },
    tradeEase: { label: "Ticaret Kolayligi", weight: "%10" },
    currencyStability: { label: "Doviz Stabilitesi", weight: "%5" },
  };

  const verdictMap: Record<string, [string, string, string, string, string]> = {
    marketSize: ["Cok kucuk pazar", "Kucuk pazar, sinirli talep", "Orta olcekli pazar", "Buyuk pazar, iyi firsatlar", "Dev pazar, yuksek talep"],
    growth: ["Daralan pazar", "Duragan pazar", "Yavas buyume", "Istikrarli buyume", "Hizla buyuyen pazar"],
    competition: ["Cok yogun, giris zor", "Yogun rekabet", "Orta duzey rekabet", "Daginik rekabet, firsat var", "Dusuk rekabet, pazar acik"],
    risk: ["Yuksek risk, dikkatli olun", "Riskli ortam", "Orta duzey risk", "Guvenli, kabul edilebilir", "Cok guvenli ortam"],
    logistics: ["Yetersiz altyapi", "Zayif lojistik", "Yeterli altyapi", "Iyi lojistik agi", "Mukemmel altyapi"],
    tradeEase: ["Yuksek bariyerler", "Zorlu giris kosullari", "Orta seviye engeller", "Kolay erisim", "Cok kolay, anlasmalı"],
    currencyStability: ["Cok volatil, dikkat", "Yuksek dalgalanma", "Orta dalgalanma", "Stabil, dusuk risk", "Cok stabil kur"],
  };

  function getVerdict(key: string, score: number): string {
    const levels = verdictMap[key];
    if (!levels) return "";
    if (score >= 80) return levels[4];
    if (score >= 60) return levels[3];
    if (score >= 40) return levels[2];
    if (score >= 20) return levels[1];
    return levels[0];
  }

  autoTable(doc, {
    startY: y,
    head: [["Bilesen", "Agirlik", "Skor", "Katki", "Degerlendirme"]],
    body: Object.entries(data.fitScore.breakdown).map(([key, val]) => {
      const meta = breakdownMeta[key];
      const weightNum = parseFloat((meta?.weight || "0").replace("%", ""));
      return [
        meta?.label || key,
        meta?.weight || "",
        `${val}/100`,
        (val * weightNum / 100).toFixed(1),
        getVerdict(key, val),
      ];
    }),
    theme: "grid",
    headStyles: { fillColor: [139, 92, 246], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    margin: { left: 14 },
    foot: [["TOPLAM", "", `${data.fitScore.total}/100`, data.fitScore.label, ""]],
    footStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252], fontStyle: "bold" },
  });

  addFooter(3);

  // ═══ Sayfa 4: Döviz & Gümrük ═══
  doc.addPage();
  doc.setFillColor(10, 15, 28);
  doc.rect(0, 0, pageWidth, 30, "F");
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(14);
  doc.text("Doviz & Gumruk Bilgileri", 14, 20);

  y = 42;

  // Döviz
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.text("Doviz Bilgileri", 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Bilgi", "Deger"]],
    body: [
      ["Parite", data.currency.pair],
      ["Guncel Kur", data.currency.rate],
      ["30g Volatilite", data.currency.volatility],
    ],
    theme: "grid",
    headStyles: { fillColor: [245, 158, 11], textColor: [10, 15, 28] },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 60, halign: "right" } },
    margin: { left: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  // Gümrük
  doc.setFontSize(12);
  doc.text("Gumruk & Mevzuat", 14, y);
  y += 6;

  const customsBody: string[][] = [
    ["Ortalama Tarife", data.customs.tariff],
  ];
  if (data.customs.agreement) {
    customsBody.push(["Ticaret Anlasmasi", data.customs.agreement]);
  }

  autoTable(doc, {
    startY: y,
    head: [["Bilgi", "Deger"]],
    body: customsBody,
    theme: "grid",
    headStyles: { fillColor: [14, 165, 233], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    margin: { left: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Gerekli belgeler
  if (data.customs.docs.length > 0) {
    doc.setFontSize(11);
    doc.text("Gerekli Belgeler:", 14, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      head: [["#", "Belge"]],
      body: data.customs.docs.map((d, i) => [(i + 1).toString(), d]),
      theme: "grid",
      headStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252] },
      styles: { fontSize: 9, cellPadding: 3 },
      margin: { left: 14 },
    });
  }

  addFooter(4);

  // ═══ Footer son sayfa kaynak ═══
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "Kaynaklar: UN Comtrade, World Bank, Frankfurter (ECB), Nager.Date, Open-Meteo",
    14,
    pageHeight - 16
  );

  const slug = data.countryName
    .toLowerCase()
    .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g")
    .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  doc.save(`tradegate-${slug}-pazar-giris-raporu.pdf`);
}

/**
 * Karşılaştırma PDF raporu
 */
export function generateComparisonReport(
  countries: {
    name: string;
    code: string;
    risk: string;
    gdp: string;
    rate: string;
    currency: string;
    inflation: string;
    lpi: string;
  }[]
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(10, 15, 28);
  doc.rect(0, 0, pageWidth, 35, "F");

  doc.setTextColor(248, 250, 252);
  doc.setFontSize(18);
  doc.text("TradeGate Intelligence", 14, 16);

  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text("Ulke Karsilastirma Raporu", 14, 24);
  doc.text(new Date().toLocaleDateString("tr-TR"), pageWidth - 14, 16, {
    align: "right",
  });

  let y = 45;

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.text("Ulke Karsilastirma", 14, y);
  y += 8;

  autoTable(doc, {
    startY: y,
    head: [["Ulke", "Risk", "GDP", "Enflasyon", "LPI", "Doviz Kuru"]],
    body: countries.map((c) => [
      `${c.name} (${c.code})`,
      c.risk,
      c.gdp,
      c.inflation,
      c.lpi,
      `${c.rate} ${c.currency}/TRY`,
    ]),
    theme: "grid",
    headStyles: { fillColor: [10, 15, 28], textColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 4 },
    margin: { left: 14 },
  });

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "TradeGate Intelligence | Kaynaklar: World Bank, Frankfurter (ECB), Nager.Date",
    14,
    pageHeight - 10
  );

  const names = countries.map((c) => c.code.toLowerCase()).join("-vs-");
  doc.save(`tradegate-${names}-karsilastirma.pdf`);
}
