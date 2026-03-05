"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText,
  Globe,
  TrendingUp,
  Plus,
  Loader2,
  Search,
  Check,
  Trash2,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { ReportDetailSheet } from "@/components/platform/report-detail-sheet";

interface SearchResult {
  code: string;
  name: string;
  flag: string;
  capital: string;
  region: string;
  currencyCode: string;
}

interface SavedReport {
  id: string;
  title: string;
  type: "country" | "comparison" | "currency" | "market_entry";
  countryCode: string;
  countryName: string;
  createdAt: string;
  status: string;
}

export default function ReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [reportType, setReportType] = useState<string>("country");
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch("/api/user/reports")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data?.reports) setReports(data.reports); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (searchQuery.length < 2) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/countries/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) { const data = await res.json(); setSearchResults(data.results); }
      } catch { /* ignore */ } finally { setSearching(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const createReport = async (country: SearchResult) => {
    setDialogOpen(false);
    setSearchQuery("");
    const title = reportType === "market_entry"
      ? `${country.name} Pazar Giriş Raporu`
      : reportType === "country"
        ? `${country.name} İhracat Analiz Raporu`
        : reportType === "currency"
          ? `${country.currencyCode}/TRY Döviz Raporu`
          : `${country.name} Karşılaştırma Raporu`;
    try {
      const res = await fetch("/api/user/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type: reportType, countryCode: country.code, countryName: country.name }),
      });
      if (res.ok) {
        const data = await res.json();
        setReports((prev) => [data.report, ...prev]);
        toast.success("Rapor oluşturuldu");
      } else {
        const data = await res.json().catch(() => null);
        toast.error("Rapor oluşturulamadı");
      }
    } catch {
      toast.error("Rapor oluşturulurken bir hata oluştu");
    }
  };

  const deleteReport = useCallback(async (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    await fetch(`/api/user/reports/${id}`, { method: "DELETE" });
    toast.success("Rapor silindi");
  }, []);

  const openReport = useCallback((report: SavedReport) => {
    setSelectedReport(report);
    setSheetOpen(true);
  }, []);

  const reportTypeInfo = {
    market_entry: { icon: TrendingUp, color: "text-tg-violet", bg: "bg-tg-violet/10" },
    country: { icon: Globe, color: "text-tg-sky", bg: "bg-tg-sky/10" },
    currency: { icon: TrendingUp, color: "text-tg-amber", bg: "bg-tg-amber/10" },
    comparison: { icon: FileText, color: "text-tg-violet", bg: "bg-tg-violet/10" },
  };

  if (loading) {
    return <div className="flex h-[400px] items-center justify-center"><Loader2 className="size-6 animate-spin text-tg-emerald" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-medium text-tg-snow">Raporlar</h1>
          <p className="mt-1 text-sm text-tg-mist">İhracat analizlerinizi görüntüleyin ve PDF olarak indirin</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="mr-1.5 size-4" />Yeni Rapor</Button>
          </DialogTrigger>
          <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg text-tg-snow">Yeni Rapor Oluştur</DialogTitle>
            </DialogHeader>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"><SelectValue /></SelectTrigger>
              <SelectContent className="border-white/[0.08] bg-tg-slate">
                <SelectItem value="market_entry">Pazar Giriş Raporu</SelectItem>
                <SelectItem value="country">Ülke Analiz Raporu</SelectItem>
                <SelectItem value="currency">Döviz Trend Raporu</SelectItem>
                <SelectItem value="comparison">Karşılaştırma Raporu</SelectItem>
              </SelectContent>
            </Select>
            {reportType === "market_entry" && !user?.profileCompleted && (
              <p className="text-xs text-tg-amber">Pazar giriş raporu için firma profilinizi tamamlamanız gerekiyor.</p>
            )}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tg-mist/50" />
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Ülke seçin..." className="border-white/[0.08] bg-white/[0.03] pl-10 text-tg-cloud placeholder:text-tg-mist/40" />
            </div>
            <div className="max-h-[250px] space-y-1 overflow-y-auto">
              {searching && <div className="flex items-center justify-center py-6"><Loader2 className="size-5 animate-spin text-tg-emerald" /></div>}
              {!searching && searchResults.map((r) => (
                <button key={r.code} onClick={() => createReport(r)} className="flex w-full items-center gap-3 rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 text-left transition-colors hover:border-white/[0.08] hover:bg-white/[0.03]">
                  <span className="text-xl">{r.flag}</span>
                  <div>
                    <div className="text-sm font-medium text-tg-cloud">{r.name}</div>
                    <div className="text-[11px] text-tg-mist/50">{r.capital} · {r.currencyCode}</div>
                  </div>
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-tg-sky/20 bg-tg-sky/[0.04]">
        <CardContent className="flex items-center justify-between p-4">
          <div>
            <span className="text-sm font-medium text-tg-cloud">Rapor Kullanımı</span>
            <span className="ml-2 text-sm text-tg-mist">{reports.length} rapor ({user?.plan === "operasyon" ? "Operasyon" : user?.plan === "kurumsal" ? "Kurumsal" : "Keşif"} Planı)</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader><CardTitle className="text-base font-semibold text-tg-cloud">Raporlarım</CardTitle></CardHeader>
        <CardContent className="space-y-2 pt-0">
          {reports.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="mx-auto size-8 text-tg-mist/30" />
              <p className="mt-2 text-sm text-tg-mist">Henüz rapor yok</p>
              <p className="mt-1 text-xs text-tg-mist/50">&quot;Yeni Rapor&quot; butonuyla ilk raporunuzu oluşturun</p>
            </div>
          ) : (
            reports.map((report) => {
              const typeInfo = reportTypeInfo[report.type as keyof typeof reportTypeInfo] ?? reportTypeInfo.country;
              const Icon = typeInfo.icon;
              return (
                <div
                  key={report.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openReport(report)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") openReport(report); }}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 text-left transition-colors hover:border-white/[0.08] hover:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex size-10 items-center justify-center rounded-lg ${typeInfo.bg}`}><Icon className={`size-5 ${typeInfo.color}`} /></div>
                    <div>
                      <div className="text-sm font-medium text-tg-cloud">{report.title}</div>
                      <div className="flex items-center gap-2 text-[11px] text-tg-mist/50">
                        <span>{report.type === "market_entry" ? "Pazar Giriş" : report.type === "country" ? "Ülke Analizi" : report.type === "currency" ? "Döviz Analizi" : "Karşılaştırma"}</span>
                        <span>·</span>
                        <span>{new Date(report.createdAt).toLocaleDateString("tr-TR")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-0 bg-tg-emerald/15 text-[10px] font-semibold text-tg-emerald"><Check className="mr-1 size-3" />Hazır</Badge>
                    <div className="flex size-8 items-center justify-center rounded-md text-tg-mist transition-colors group-hover:bg-white/[0.06] group-hover:text-tg-cloud">
                      <Eye className="size-4" />
                    </div>
                    <div
                      role="button"
                      tabIndex={0}
                      className="flex size-8 items-center justify-center rounded-md text-tg-mist/30 opacity-0 transition-all hover:text-tg-rose group-hover:opacity-100"
                      onClick={(e) => { e.stopPropagation(); deleteReport(report.id); }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); deleteReport(report.id); } }}
                    >
                      <Trash2 className="size-4" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <ReportDetailSheet
        report={selectedReport}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}
