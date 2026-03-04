"use client";

import { useState } from "react";
import { Sidebar } from "@/components/platform/sidebar";
import { Topbar } from "@/components/platform/topbar";
import { OnboardingDialog } from "@/components/platform/onboarding-dialog";
import { TrialBanner } from "@/components/platform/trial-banner";
import { AuthProvider } from "@/lib/auth-context";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <AuthProvider>
    <div className="flex h-screen overflow-hidden bg-tg-ink">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile sidebar via Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[240px] border-white/[0.06] bg-tg-slate p-0">
          <Sidebar collapsed={false} onToggle={() => setMobileMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className={cn("flex flex-1 flex-col overflow-hidden")}>
        <Topbar onMobileMenuToggle={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <TrialBanner />
          {children}
        </main>
      </div>

      {/* First-visit onboarding */}
      <OnboardingDialog />
    </div>
    </AuthProvider>
  );
}
