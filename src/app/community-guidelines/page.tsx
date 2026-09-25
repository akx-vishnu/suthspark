"use client";

import { ArrowLeft, Shield, HeartHandshake, Eye, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function CommunityGuidelinesPage() {
  const router = useRouter();

  return (
    <div className="min-h-full flex flex-col bg-background p-6 pb-16 overflow-y-auto">
      <header className="flex items-center gap-3 mb-6 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold font-serif text-primary">Community Guidelines</h1>
      </header>

      <div className="space-y-6 text-foreground/90 text-sm leading-relaxed max-w-prose">
        <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20">
          <p className="font-semibold text-primary">Our Core Commitment</p>
          <p className="text-xs text-foreground/80 mt-1">
            SuthSpark is built on trust, respect, and mutual privacy among colleagues. Every member is verified with their real identity.
          </p>
        </div>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <HeartHandshake className="w-4 h-4 text-primary" />
            <h3>1. Mutual Respect & Zero Tolerance for Harassment</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            Treat everyone with kindness and dignity. Unsolicited explicit messages, hate speech, bullying, stalking, or inappropriate pressure will result in an immediate permanent ban.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Shield className="w-4 h-4 text-primary" />
            <h3>2. Real People, Honest Photos</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            Catfishing, impersonation, or uploading photos that are not of you violates our rules. Your photos must show your face clearly without deceptive manipulation.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Eye className="w-4 h-4 text-primary" />
            <h3>3. Privacy & Discretion</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            What happens on SuthSpark stays on SuthSpark. Never screenshot, share, or gossip about colleagues’ profiles or conversations with third parties or at the workplace.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <AlertTriangle className="w-4 h-4 text-primary" />
            <h3>4. Independent Social Initiative</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            SuthSpark is a voluntary, independent social project created by colleagues for colleagues. It is not an official Sutherland tool or program. Keep office hierarchy and work tasks separate from personal connections.
          </p>
        </section>

        <div className="pt-4 border-t border-primary/10 text-xs text-foreground/50">
          Questions or incident reports? Tap &quot;Report&quot; within any chat or email our moderators directly.
        </div>
      </div>
    </div>
  );
}
