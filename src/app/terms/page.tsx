"use client";

import { ArrowLeft, FileText, CheckCircle2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function TermsOfUsePage() {
  const router = useRouter();

  return (
    <div className="min-h-full flex flex-col bg-background p-6 pb-16 overflow-y-auto">
      <header className="flex items-center gap-3 mb-6 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold font-serif text-primary">Terms of Use</h1>
      </header>

      <div className="space-y-6 text-foreground/90 text-sm leading-relaxed max-w-prose">
        <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20">
          <p className="font-semibold text-primary">Important Legal Notice</p>
          <p className="text-xs text-foreground/80 mt-1">
            By using SuthSpark, you explicitly understand and acknowledge that this service is an independent personal initiative and not affiliated with Sutherland.
          </p>
        </div>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <h3>1. Eligibility</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            You must be at least 18 years of age and an active colleague or contractor at Sutherland to participate. Verification with a valid Sutherland ID is strictly required.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldAlert className="w-4 h-4 text-primary" />
            <h3>2. Disclaimer of Corporate Affiliation</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            SuthSpark is an unofficial personal social application built independently. It is not endorsed, sponsored, administered, or monitored by Sutherland Global Services or its affiliates. Sutherland bears no responsibility or liability for this application.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <FileText className="w-4 h-4 text-primary" />
            <h3>3. Code of Conduct & Termination</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            Users must comply with the Community Guidelines at all times. Administrators reserve the right to suspend or terminate any account found violating harassment, impersonation, or privacy policies without prior notice.
          </p>
        </section>

        <div className="pt-4 border-t border-primary/10 text-xs text-foreground/50">
          By signing up or using the SuthSpark web app, you agree to these Terms of Use in full.
        </div>
      </div>
    </div>
  );
}
