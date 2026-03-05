import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ExportDocument } from "@/lib/data/export-documents";
import { getCategoryLabel } from "@/lib/data/export-documents";

interface ChecklistPdfOptions {
  countryName: string;
  countryCode: string;
  documents: ExportDocument[];
  checkedIds: string[];
  hsCode?: string;
}

export function generateChecklistPdf(options: ChecklistPdfOptions): void {
  const { countryName, countryCode, documents, checkedIds, hsCode } = options;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const now = new Date().toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ═══ Header ═══
  doc.setFillColor(10, 15, 28);
  doc.rect(0, 0, pageWidth, 35, "F");

  doc.setTextColor(248, 250, 252);
  doc.setFontSize(18);
  doc.text("TradeGate Intelligence", 14, 16);

  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text("Ihracat Belge Kontrol Listesi", 14, 24);
  doc.text(now, pageWidth - 14, 16, { align: "right" });
  doc.text(`${countryName} (${countryCode})`, pageWidth - 14, 24, {
    align: "right",
  });

  let y = 45;

  // ═══ Ozet ═══
  const total = documents.length;
  const completed = checkedIds.length;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.text(`${countryName} — Belge Kontrol Listesi`, 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Toplam ${total} belge | ${completed} tamamlandi | ${total - completed} eksik`,
    14,
    y
  );
  if (hsCode) {
    doc.text(`HS Kodu: ${hsCode}`, pageWidth - 14, y, { align: "right" });
  }
  y += 10;

  // Durum ozeti
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(240, 253, 244);
  doc.roundedRect(14, y, pageWidth - 28, 12, 2, 2, "FD");
  doc.setFontSize(9);
  doc.setTextColor(22, 101, 52);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  doc.text(`Tamamlanma Orani: %${pct}`, 20, y + 8);
  y += 20;

  // ═══ Kategorilere gore tablo ═══
  const categories: ExportDocument["category"][] = [
    "zorunlu",
    "kosula_bagli",
    "tavsiye",
  ];

  for (const cat of categories) {
    const catDocs = documents.filter((d) => d.category === cat);
    if (catDocs.length === 0) continue;

    // Yeni sayfa gerekirse
    if (y > pageHeight - 60) {
      doc.addPage();
      y = 20;
    }

    // Kategori basligi
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(`${getCategoryLabel(cat)} (${catDocs.length} belge)`, 14, y);
    y += 6;

    const headerColor: [number, number, number] =
      cat === "zorunlu"
        ? [244, 63, 94]
        : cat === "kosula_bagli"
          ? [245, 158, 11]
          : [14, 165, 233];

    autoTable(doc, {
      startY: y,
      head: [["", "Belge Adi", "Nereden Alinir", "Sure", "Maliyet"]],
      body: catDocs.map((d) => [
        checkedIds.includes(d.id) ? "[X]" : "[ ]",
        d.name,
        d.whereToGet.length > 50
          ? d.whereToGet.slice(0, 47) + "..."
          : d.whereToGet,
        d.estimatedTime,
        d.cost ?? "-",
      ]),
      theme: "grid",
      headStyles: {
        fillColor: headerColor,
        textColor: [248, 250, 252],
        fontSize: 8,
      },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 50 },
        2: { cellWidth: 55 },
        3: { cellWidth: 30 },
        4: { cellWidth: 25, halign: "right" },
      },
      margin: { left: 14 },
      didParseCell(hookData) {
        if (hookData.section === "body" && hookData.column.index === 0) {
          const isChecked = hookData.cell.raw === "[X]";
          if (isChecked) {
            hookData.cell.styles.textColor = [16, 185, 129];
            hookData.cell.styles.fontStyle = "bold";
          }
        }
      },
    });

    y =
      (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY + 10;
  }

  // ═══ Detay: Eksik belgeler ipuclari ═══
  const missingDocs = documents.filter(
    (d) => !checkedIds.includes(d.id) && d.category !== "tavsiye"
  );

  if (missingDocs.length > 0) {
    if (y > pageHeight - 80) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(12);
    doc.setTextColor(244, 63, 94);
    doc.text("Eksik Belgeler — Detay ve Ipuclari", 14, y);
    y += 8;

    for (const d of missingDocs) {
      if (y > pageHeight - 40) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(`• ${d.name}`, 14, y);
      y += 5;

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);

      // Aciklama
      const descLines = doc.splitTextToSize(d.description, 170);
      doc.text(descLines.slice(0, 3), 20, y);
      y += Math.min(descLines.length, 3) * 4 + 2;

      // Ilk ipucu
      if (d.tips.length > 0) {
        doc.setTextColor(180, 130, 0);
        const tipLines = doc.splitTextToSize(`Ipucu: ${d.tips[0]}`, 170);
        doc.text(tipLines.slice(0, 2), 20, y);
        y += Math.min(tipLines.length, 2) * 4 + 4;
      }
    }
  }

  // ═══ Footer ═══
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      "TradeGate Intelligence | Ihracat Belge Kontrol Listesi",
      14,
      pageHeight - 8
    );
    doc.text(`Sayfa ${i}/${totalPages}`, pageWidth - 14, pageHeight - 8, {
      align: "right",
    });
  }

  // ═══ Kaydet ═══
  const slug = countryName
    .toLowerCase()
    .replace(/ş/g, "s")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  doc.save(`tradegate-${slug}-belge-kontrol-listesi.pdf`);
}
