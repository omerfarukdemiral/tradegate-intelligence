/**
 * Email HTML şablonları — TradeGate Intelligence
 *
 * Tüm emailler tutarlı marka görünümüne sahip.
 * Inline CSS kullanılır (email client uyumluluğu için).
 */

const BRAND_COLORS = {
  bg: "#0A0F1C",
  card: "#111827",
  border: "#1E293B",
  text: "#E2E8F0",
  muted: "#94A3B8",
  emerald: "#10B981",
  sky: "#0EA5E9",
  amber: "#F59E0B",
  rose: "#F43F5E",
};

function layout(content: string): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:${BRAND_COLORS.bg};font-family:'Segoe UI',Roboto,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:${BRAND_COLORS.bg};padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="padding:0 0 24px 0;">
              <span style="color:${BRAND_COLORS.emerald};font-size:24px;font-weight:bold;">◆</span>
              <span style="color:${BRAND_COLORS.text};font-size:20px;font-weight:600;margin-left:8px;">TradeGate</span>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="background-color:${BRAND_COLORS.card};border:1px solid ${BRAND_COLORS.border};border-radius:12px;padding:32px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 0 0 0;text-align:center;">
              <p style="color:${BRAND_COLORS.muted};font-size:12px;margin:0;">
                TradeGate Intelligence — Aksiyon Odaklı İhracat Zekası
              </p>
              <p style="color:${BRAND_COLORS.muted};font-size:11px;margin:8px 0 0 0;">
                Bu emaili almak istemiyorsanız <a href="https://tradegate.io/ayarlar" style="color:${BRAND_COLORS.sky};">bildirim ayarlarınızı</a> güncelleyin.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Welcome Email ───

export function welcomeEmail(firstName: string): { subject: string; html: string } {
  return {
    subject: "TradeGate'e Hoş Geldiniz! 🎉",
    html: layout(`
      <h1 style="color:${BRAND_COLORS.text};font-size:22px;margin:0 0 16px 0;">
        Hoş Geldiniz, ${firstName}!
      </h1>
      <p style="color:${BRAND_COLORS.muted};font-size:14px;line-height:1.6;margin:0 0 24px 0;">
        TradeGate Intelligence'a kaydınız tamamlandı. 14 günlük ücretsiz deneme süreniz başladı.
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;">
        <tr>
          <td style="background-color:${BRAND_COLORS.bg};border-radius:8px;padding:16px;">
            <p style="color:${BRAND_COLORS.emerald};font-size:13px;font-weight:600;margin:0 0 8px 0;">
              Hızlı Başlangıç
            </p>
            <ol style="color:${BRAND_COLORS.muted};font-size:13px;line-height:1.8;margin:0;padding-left:20px;">
              <li>Dashboard'dan hedef ülkenizi seçin</li>
              <li>Ekonomik göstergeleri ve risk skorunu inceleyin</li>
              <li>Aksiyon kartı ile somut adımlar alın</li>
              <li>PDF rapor oluşturup indirin</li>
            </ol>
          </td>
        </tr>
      </table>
      <a href="https://tradegate.io/dashboard" style="display:inline-block;background-color:${BRAND_COLORS.emerald};color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 32px;border-radius:8px;">
        Dashboard'a Git →
      </a>
    `),
  };
}

// ─── Alert Email ───

export function alertEmail(
  firstName: string,
  alerts: { title: string; description: string; severity: string }[]
): { subject: string; html: string } {
  const alertRows = alerts
    .map((a) => {
      const color =
        a.severity === "critical" || a.severity === "warning"
          ? BRAND_COLORS.rose
          : a.severity === "positive"
            ? BRAND_COLORS.emerald
            : BRAND_COLORS.sky;

      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid ${BRAND_COLORS.border};">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${color};margin-right:8px;vertical-align:middle;"></span>
            <span style="color:${BRAND_COLORS.text};font-size:13px;font-weight:500;">${a.title}</span>
            <p style="color:${BRAND_COLORS.muted};font-size:12px;margin:4px 0 0 16px;">${a.description}</p>
          </td>
        </tr>`;
    })
    .join("");

  return {
    subject: `⚠️ ${alerts.length} yeni uyarı — TradeGate`,
    html: layout(`
      <h1 style="color:${BRAND_COLORS.text};font-size:20px;margin:0 0 8px 0;">
        Merhaba ${firstName},
      </h1>
      <p style="color:${BRAND_COLORS.muted};font-size:14px;margin:0 0 20px 0;">
        İzlediğiniz ülkelerde ${alerts.length} yeni uyarı tespit edildi:
      </p>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${alertRows}
      </table>
      <div style="margin-top:24px;">
        <a href="https://tradegate.io/izleme" style="display:inline-block;background-color:${BRAND_COLORS.emerald};color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 32px;border-radius:8px;">
          Uyarıları İncele →
        </a>
      </div>
    `),
  };
}

// ─── Payment Success Email ───

export function paymentSuccessEmail(
  firstName: string,
  planName: string,
  amountTL: string,
  periodEnd: string
): { subject: string; html: string } {
  return {
    subject: "Ödeme Onayı — TradeGate",
    html: layout(`
      <h1 style="color:${BRAND_COLORS.text};font-size:22px;margin:0 0 16px 0;">
        Ödemeniz Onaylandı
      </h1>
      <p style="color:${BRAND_COLORS.muted};font-size:14px;line-height:1.6;margin:0 0 24px 0;">
        Merhaba ${firstName}, ${planName} planı için ödemeniz başarıyla alındı.
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;">
        <tr>
          <td style="background-color:${BRAND_COLORS.bg};border-radius:8px;padding:16px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="color:${BRAND_COLORS.muted};font-size:13px;padding:6px 0;">Plan</td>
                <td style="color:${BRAND_COLORS.text};font-size:13px;font-weight:600;text-align:right;padding:6px 0;">${planName}</td>
              </tr>
              <tr>
                <td style="color:${BRAND_COLORS.muted};font-size:13px;padding:6px 0;">Tutar</td>
                <td style="color:${BRAND_COLORS.text};font-size:13px;font-weight:600;text-align:right;padding:6px 0;">₺${amountTL}</td>
              </tr>
              <tr>
                <td style="color:${BRAND_COLORS.muted};font-size:13px;padding:6px 0;">Sonraki ödeme</td>
                <td style="color:${BRAND_COLORS.text};font-size:13px;font-weight:600;text-align:right;padding:6px 0;">${periodEnd}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
      <a href="https://tradegate.io/dashboard" style="display:inline-block;background-color:${BRAND_COLORS.emerald};color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 32px;border-radius:8px;">
        Dashboard'a Git →
      </a>
    `),
  };
}

// ─── Subscription Cancelled Email ───

export function subscriptionCancelledEmail(
  firstName: string,
  periodEnd: string
): { subject: string; html: string } {
  return {
    subject: "Abonelik İptali — TradeGate",
    html: layout(`
      <h1 style="color:${BRAND_COLORS.text};font-size:22px;margin:0 0 16px 0;">
        Aboneliğiniz İptal Edildi
      </h1>
      <p style="color:${BRAND_COLORS.muted};font-size:14px;line-height:1.6;margin:0 0 16px 0;">
        Merhaba ${firstName}, abonelik iptal talebiniz alınmıştır.
      </p>
      <p style="color:${BRAND_COLORS.muted};font-size:14px;line-height:1.6;margin:0 0 24px 0;">
        Mevcut dönem sonuna kadar (<strong style="color:${BRAND_COLORS.text};">${periodEnd}</strong>) tüm özelliklere erişiminiz devam edecektir.
      </p>
      <p style="color:${BRAND_COLORS.muted};font-size:13px;margin:0 0 24px 0;">
        Fikrinizi değiştirirseniz ayarlar sayfasından yeniden abone olabilirsiniz.
      </p>
      <a href="https://tradegate.io/ayarlar" style="display:inline-block;background-color:${BRAND_COLORS.sky};color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 32px;border-radius:8px;">
        Ayarlara Git →
      </a>
    `),
  };
}

// ─── Weekly Summary Email ───

export function weeklySummaryEmail(
  firstName: string,
  stats: {
    watchedCountries: number;
    activeAlerts: number;
    reportsGenerated: number;
    topCurrencyChange: { pair: string; change: string } | null;
  }
): { subject: string; html: string } {
  const statItems = [
    { label: "İzlenen Ülke", value: stats.watchedCountries.toString(), color: BRAND_COLORS.sky },
    { label: "Aktif Uyarı", value: stats.activeAlerts.toString(), color: BRAND_COLORS.amber },
    { label: "Oluşturulan Rapor", value: stats.reportsGenerated.toString(), color: BRAND_COLORS.emerald },
  ];

  const statCells = statItems
    .map(
      (s) => `
      <td style="text-align:center;padding:16px;background-color:${BRAND_COLORS.bg};border-radius:8px;">
        <div style="color:${s.color};font-size:24px;font-weight:700;">${s.value}</div>
        <div style="color:${BRAND_COLORS.muted};font-size:11px;margin-top:4px;">${s.label}</div>
      </td>`
    )
    .join('<td width="12"></td>');

  return {
    subject: "📊 Haftalık Portföy Özeti — TradeGate",
    html: layout(`
      <h1 style="color:${BRAND_COLORS.text};font-size:20px;margin:0 0 8px 0;">
        Haftalık Özet
      </h1>
      <p style="color:${BRAND_COLORS.muted};font-size:14px;margin:0 0 24px 0;">
        Merhaba ${firstName}, geçen haftanızın özeti:
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;">
        <tr>${statCells}</tr>
      </table>
      ${
        stats.topCurrencyChange
          ? `
      <div style="background-color:${BRAND_COLORS.bg};border-radius:8px;padding:16px;margin:0 0 24px 0;">
        <p style="color:${BRAND_COLORS.muted};font-size:12px;margin:0 0 4px 0;">En büyük döviz hareketi</p>
        <p style="color:${BRAND_COLORS.text};font-size:16px;font-weight:600;margin:0;">
          ${stats.topCurrencyChange.pair}: ${stats.topCurrencyChange.change}
        </p>
      </div>`
          : ""
      }
      <a href="https://tradegate.io/dashboard" style="display:inline-block;background-color:${BRAND_COLORS.emerald};color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 32px;border-radius:8px;">
        Dashboard'a Git →
      </a>
    `),
  };
}
