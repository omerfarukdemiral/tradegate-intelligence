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

  // İndir
  doc.save(`tradegate-${data.countryCode.toLowerCase()}-rapor.pdf`);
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

  doc.save("tradegate-karsilastirma-raporu.pdf");
}
