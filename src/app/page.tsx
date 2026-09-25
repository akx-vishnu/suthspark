import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col min-h-full relative overflow-hidden">
      {/* Ambient gradient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-64 h-64 bg-spark/25 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-primary/20 rounded-full blur-2xl" />
      </div>

      {/* Content */}
      <div className="relative flex-1 flex flex-col items-center justify-center p-6 text-center space-y-8">
        {/* Logo */}
        <div className="relative w-full max-w-[320px] h-52">
          <Image src="/logo.svg" alt="SuthSpark Logo" fill className="object-contain drop-shadow-2xl" priority />
        </div>

        {/* Tagline */}
        <div className="space-y-3 max-w-[280px]">
          <p className="text-xl font-semibold text-foreground/90 leading-snug">
            Find your spark, right where you work.
          </p>
          <p className="text-sm text-foreground/60 leading-relaxed">
            100% verified colleagues only. Safe, private, real.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2">
          {["✅ Verified IDs", "🔒 Private & Safe", "💜 Colleagues Only"].map((f) => (
            <span key={f} className="bg-secondary text-secondary-foreground text-xs font-medium px-3 py-1.5 rounded-full border border-primary/10">
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="relative w-full space-y-3 px-6 pb-10">
        <Button asChild className="w-full" size="lg">
          <Link href="/onboarding">Create Account</Link>
        </Button>
        <Button asChild variant="outline" className="w-full" size="lg">
          <Link href="/login">Sign In</Link>
        </Button>

        <p className="text-[11px] text-foreground/40 px-4 mt-4 text-center leading-relaxed">
          SuthSpark is an independent, unofficial app run by a Sutherland employee in a personal capacity. It is not created, sponsored, endorsed or monitored by Sutherland, and Sutherland is not responsible for it.
        </p>
      </div>
    </div>
  );
}
