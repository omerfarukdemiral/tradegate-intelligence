import { Logo } from "@/components/shared/logo";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel — branding */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-tg-slate p-10 lg:flex lg:w-[480px]">
        {/* Background pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute left-1/2 top-1/3 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-tg-emerald/[0.06] blur-[100px]" />

        <div className="relative">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <div className="relative">
          <blockquote className="border-l-2 border-tg-emerald/30 pl-4">
            <p className="font-serif text-xl leading-relaxed text-tg-cloud">
              &ldquo;İhracat kararlarımızı artık veriye dayandırıyoruz.
              TradeGate ile Almanya dışında 3 yeni pazara açıldık.&rdquo;
            </p>
            <footer className="mt-4 text-sm text-tg-mist">
              — Ahmet Y., Tekstil İhracatçısı
            </footer>
          </blockquote>
        </div>

        <div className="relative text-xs text-tg-mist/40">
          &copy; {new Date().getFullYear()} TradeGate Intelligence
        </div>
      </div>

      {/* Right panel — form area */}
      <div className="flex flex-1 items-center justify-center bg-tg-ink px-4 py-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden">
            <Link href="/">
              <Logo />
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
