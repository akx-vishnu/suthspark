"use client";

import { ArrowLeft, Lock, Trash2, KeyRound, Database } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="min-h-full flex flex-col bg-background p-6 pb-16 overflow-y-auto">
      <header className="flex items-center gap-3 mb-6 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold font-serif text-primary">Privacy Policy</h1>
      </header>

      <div className="space-y-6 text-foreground/90 text-sm leading-relaxed max-w-prose">
        <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20">
          <p className="font-semibold text-primary">Privacy by Design</p>
          <p className="text-xs text-foreground/80 mt-1">
            We collect only the minimum information necessary to authenticate you and create genuine matches. You have full ownership of your data at all times.
          </p>
        </div>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Lock className="w-4 h-4 text-primary" />
            <h3>1. What We Collect</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            We collect your phone number or email for passwordless OTP verification, your chosen display name, age, city/location, interests, and profile photos that you willingly upload.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <KeyRound className="w-4 h-4 text-primary" />
            <h3>2. Verification Documents & 7-Day Auto Deletion</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            Your Sutherland ID card photos and live selfie are stored in an encrypted, private storage vault accessible only by human moderators during verification. They are never shared publicly.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Database className="w-4 h-4 text-primary" />
            <h3>3. Privacy Controls & Team Hiding</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            You can pause your profile anytime from your profile screen to disappear completely from the Discover card stack. You can also hide your profile from your immediate team.
          </p>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Trash2 className="w-4 h-4 text-primary" />
            <h3>4. Right to Download & Total Deletion</h3>
          </div>
          <p className="text-foreground/75 text-xs">
            Under data protection standards, you can download a full JSON copy of your profile data or trigger a complete permanent account deletion in one tap, which immediately deletes all photos, chats, matches, and records.
          </p>
        </section>

        <div className="pt-4 border-t border-primary/10 text-xs text-foreground/50">
          Last updated: September 2026. SuthSpark operates in full compliance with user data privacy standards.
        </div>
      </div>
    </div>
  );
}
