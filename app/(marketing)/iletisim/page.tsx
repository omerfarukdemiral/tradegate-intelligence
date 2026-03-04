"use client";

import { useState } from "react";
import { Mail, MessageSquare, Building2, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSent(true);
    } catch {
      // Fallback: mailto
      window.location.href = `mailto:destek@tradegate.io?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`;
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 pt-24">
        <div className="text-center">
          <CheckCircle2 className="mx-auto size-12 text-tg-emerald" />
          <h1 className="mt-4 font-serif text-2xl font-medium text-tg-snow">
            Mesajınız Alındı
          </h1>
          <p className="mt-2 text-tg-mist">
            En kısa sürede size dönüş yapacağız. Teşekkürler!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-20 pt-32">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-16 text-center">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-tg-snow lg:text-5xl">
            İletişime Geçin
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-tg-mist">
            Sorularınız, önerileriniz veya kurumsal plan talepleriniz için bize
            ulaşın.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          {/* Contact Info */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-xl border border-white/[0.06] bg-tg-slate/50 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-tg-emerald/10 p-2.5">
                  <Mail className="size-5 text-tg-emerald" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-tg-cloud">E-posta</h3>
                  <a
                    href="mailto:destek@tradegate.io"
                    className="text-sm text-tg-emerald hover:underline"
                  >
                    destek@tradegate.io
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-tg-slate/50 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-tg-sky/10 p-2.5">
                  <MessageSquare className="size-5 text-tg-sky" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-tg-cloud">
                    Destek Saatleri
                  </h3>
                  <p className="text-sm text-tg-mist">
                    Hafta içi 09:00 - 18:00 (GMT+3)
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-tg-slate/50 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-tg-violet/10 p-2.5">
                  <Building2 className="size-5 text-tg-violet" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-tg-cloud">
                    Kurumsal Plan
                  </h3>
                  <p className="text-sm text-tg-mist">
                    50+ ülke izleme, white-label raporlar, özel entegrasyon
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-tg-emerald/[0.04] p-4">
              <p className="text-xs leading-relaxed text-tg-mist/60">
                Kurumsal plan talepleri için lütfen firma bilgilerinizi ve
                ihtiyaçlarınızı detaylı belirtin. Ekibimiz size özel bir teklif
                hazırlayacaktır.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-white/[0.06] bg-tg-slate/50 p-6 lg:p-8"
            >
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm text-tg-cloud">
                      Ad Soyad *
                    </Label>
                    <Input
                      id="name"
                      required
                      placeholder="Ahmet Yılmaz"
                      value={form.name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: e.target.value }))
                      }
                      disabled={loading}
                      className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-email" className="text-sm text-tg-cloud">
                      E-posta *
                    </Label>
                    <Input
                      id="c-email"
                      type="email"
                      required
                      placeholder="ahmet@firma.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, email: e.target.value }))
                      }
                      disabled={loading}
                      className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company" className="text-sm text-tg-cloud">
                    Firma
                  </Label>
                  <Input
                    id="company"
                    placeholder="Firma A.Ş."
                    value={form.company}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, company: e.target.value }))
                    }
                    disabled={loading}
                    className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-sm text-tg-cloud">
                    Konu *
                  </Label>
                  <Input
                    id="subject"
                    required
                    placeholder="Kurumsal plan hakkında bilgi almak istiyorum"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, subject: e.target.value }))
                    }
                    disabled={loading}
                    className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-sm text-tg-cloud">
                    Mesaj *
                  </Label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    placeholder="Mesajınızı yazın..."
                    value={form.message}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, message: e.target.value }))
                    }
                    disabled={loading}
                    className="w-full rounded-md border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-tg-cloud placeholder:text-tg-mist/40 focus:border-tg-emerald/50 focus:outline-none focus:ring-1 focus:ring-tg-emerald/50"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full bg-tg-emerald text-white hover:bg-tg-emerald/90"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    "Mesaj Gönder"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
