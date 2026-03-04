"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./use-local-storage";

interface Alert {
  id: string;
  type: "currency" | "holiday" | "risk" | "opportunity";
  title: string;
  description: string;
  time: string;
  severity: "warning" | "info" | "critical" | "positive";
  resolved: boolean;
}

interface WatchRule {
  id: string;
  label: string;
  type: "currency" | "risk" | "holiday" | "trade";
  threshold: string;
  countries: string;
  active: boolean;
}

interface CurrencyChange {
  code: string;
  currencyCode: string;
  name: string;
  changePct: number;
}

interface RiskChange {
  code: string;
  name: string;
  riskScore: number;
  riskLevel: string;
}

interface HolidayInfo {
  code: string;
  name: string;
  holidayName: string;
  date: string;
  daysUntil: number;
}

const DEFAULT_ALERTS: Alert[] = [
  {
    id: "1",
    type: "currency",
    title: "EUR/TRY %2 üzerinde yükseldi",
    description: "Hedge pozisyonunuzu değerlendirin — EUR 36.42 seviyesinde",
    time: "2 saat önce",
    severity: "warning",
    resolved: false,
  },
  {
    id: "2",
    type: "holiday",
    title: "Almanya: Paskalya tatili yaklaşıyor",
    description: "18-21 Nisan arası iş günü kaybı — sevkiyatlarınızı öne alın",
    time: "5 saat önce",
    severity: "info",
    resolved: false,
  },
  {
    id: "3",
    type: "risk",
    title: "Irak: Risk skoru artışı",
    description: "Siyasi gerilim nedeniyle risk skoru 5.2'den 6.1'e yükseldi",
    time: "1 gün önce",
    severity: "critical",
    resolved: false,
  },
  {
    id: "4",
    type: "opportunity",
    title: "BAE: Yeni ticaret anlaşması",
    description: "Türkiye-BAE kapsamlı ekonomik ortaklık anlaşması yürürlükte",
    time: "2 gün önce",
    severity: "positive",
    resolved: false,
  },
];

const DEFAULT_RULES: WatchRule[] = [
  {
    id: "r1",
    label: "Döviz değişimi > %2",
    type: "currency",
    threshold: "2",
    countries: "Tüm izlenen ülkeler",
    active: true,
  },
  {
    id: "r2",
    label: "Risk skoru değişimi > 1.0",
    type: "risk",
    threshold: "1.0",
    countries: "Irak, Libya, Mısır",
    active: true,
  },
  {
    id: "r3",
    label: "Tatil uyarıları (7 gün önce)",
    type: "holiday",
    threshold: "7",
    countries: "Almanya, İngiltere, İtalya",
    active: true,
  },
];

function timeAgo(): string {
  return "Az önce";
}

/**
 * Watch rule'larını veriye karşı kontrol eden ve otomatik alert üreten hook
 */
export function useAlertTrigger() {
  const [alerts, setAlerts] = useLocalStorage<Alert[]>("tg-alerts", DEFAULT_ALERTS);
  const [rules] = useLocalStorage<WatchRule[]>("tg-watch-rules", DEFAULT_RULES);

  const checkCurrencyRules = useCallback(
    (changes: CurrencyChange[]) => {
      const currencyRules = rules.filter(
        (r) => r.type === "currency" && r.active && r.threshold
      );

      const newAlerts: Alert[] = [];

      for (const rule of currencyRules) {
        const threshold = parseFloat(rule.threshold);
        if (isNaN(threshold)) continue;

        for (const change of changes) {
          if (Math.abs(change.changePct) >= threshold) {
            // Aynı alert zaten var mı kontrol et (son 24 saat + aynı konu)
            const alertKey = `currency-${change.code}-${Math.abs(change.changePct).toFixed(0)}`;
            const exists = alerts.some(
              (a) =>
                !a.resolved &&
                a.type === "currency" &&
                a.title.includes(change.currencyCode)
            );

            if (!exists) {
              const direction = change.changePct > 0 ? "yükseldi" : "düştü";
              newAlerts.push({
                id: `auto-${alertKey}-${Date.now()}`,
                type: "currency",
                title: `${change.currencyCode}/TRY %${Math.abs(change.changePct).toFixed(1)} ${direction}`,
                description: `${change.name} para birimi 7 günde %${Math.abs(change.changePct).toFixed(1)} ${direction} — hedge pozisyonunuzu değerlendirin`,
                time: timeAgo(),
                severity: Math.abs(change.changePct) >= 5 ? "critical" : "warning",
                resolved: false,
              });
            }
          }
        }
      }

      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev]);
      }

      return newAlerts.length;
    },
    [alerts, rules, setAlerts]
  );

  const checkRiskRules = useCallback(
    (riskData: RiskChange[]) => {
      const riskRules = rules.filter(
        (r) => r.type === "risk" && r.active && r.threshold
      );

      const newAlerts: Alert[] = [];

      for (const rule of riskRules) {
        const threshold = parseFloat(rule.threshold);
        if (isNaN(threshold)) continue;

        for (const risk of riskData) {
          // Risk skoru yüksekse (6+) alert oluştur
          if (risk.riskScore >= 6 + threshold) {
            const exists = alerts.some(
              (a) =>
                !a.resolved &&
                a.type === "risk" &&
                a.title.includes(risk.name)
            );

            if (!exists) {
              newAlerts.push({
                id: `auto-risk-${risk.code}-${Date.now()}`,
                type: "risk",
                title: `${risk.name}: Yüksek risk skoru`,
                description: `Risk skoru ${risk.riskScore.toFixed(1)}/10 — ${risk.riskLevel} seviyesinde`,
                time: timeAgo(),
                severity: risk.riskScore >= 7 ? "critical" : "warning",
                resolved: false,
              });
            }
          }
        }
      }

      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev]);
      }

      return newAlerts.length;
    },
    [alerts, rules, setAlerts]
  );

  const checkHolidayRules = useCallback(
    (holidayData: HolidayInfo[]) => {
      const holidayRules = rules.filter(
        (r) => r.type === "holiday" && r.active && r.threshold
      );

      const newAlerts: Alert[] = [];

      for (const rule of holidayRules) {
        const daysThreshold = parseInt(rule.threshold);
        if (isNaN(daysThreshold)) continue;

        for (const holiday of holidayData) {
          if (holiday.daysUntil <= daysThreshold && holiday.daysUntil >= 0) {
            const exists = alerts.some(
              (a) =>
                !a.resolved &&
                a.type === "holiday" &&
                a.title.includes(holiday.name) &&
                a.title.includes(holiday.holidayName)
            );

            if (!exists) {
              newAlerts.push({
                id: `auto-holiday-${holiday.code}-${holiday.date}-${Date.now()}`,
                type: "holiday",
                title: `${holiday.name}: ${holiday.holidayName} yaklaşıyor`,
                description: `${holiday.daysUntil} gün sonra — sevkiyat planlamanızı ayarlayın`,
                time: timeAgo(),
                severity: holiday.daysUntil <= 3 ? "warning" : "info",
                resolved: false,
              });
            }
          }
        }
      }

      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev]);
      }

      return newAlerts.length;
    },
    [alerts, rules, setAlerts]
  );

  return {
    checkCurrencyRules,
    checkRiskRules,
    checkHolidayRules,
    alertCount: alerts.filter((a) => !a.resolved).length,
  };
}
