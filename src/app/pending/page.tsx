"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { RefreshCw, CheckCircle2, ShieldCheck } from "lucide-react";

export default function PendingPage() {
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const [approvingDev, setApprovingDev] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const checkStatus = useCallback(async () => {
    setChecking(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("is_verified")
        .eq("id", user.id)
        .single();

      if (profile?.is_verified) {
        setStatus("approved");
        setTimeout(() => {
          router.push("/discover");
        }, 1200);
      }
    } catch (e) {
      console.error("Status check error:", e);
    } finally {
      setChecking(false);
    }
  }, [supabase, router]);

  useEffect(() => {
    checkStatus();
    // Poll every 10 seconds
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, [checkStatus]);

  // Dev shortcut to quickly verify profile in local testing
  const devApprove = async () => {
    setApprovingDev(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from("profiles")
        .update({ is_verified: true, verified_at: new Date().toISOString() })
        .eq("id", user.id);

      await supabase
        .from("verification_requests")
        .update({ status: "approved", reviewed_at: new Date().toISOString() })
        .eq("user_id", user.id);

      setStatus("approved");
      setTimeout(() => {
        router.push("/discover");
      }, 1000);
    } catch (e) {
      console.error(e);
    } finally {
      setApprovingDev(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-between p-6 text-center bg-background">
      <div className="w-full flex justify-end pt-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={async () => {
            await supabase.auth.signOut();
            router.push("/login");
          }}
          className="text-xs text-foreground/50"
        >
          Sign Out
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6 max-w-sm w-full py-8"
      >
        <div className="relative w-full max-w-[200px] h-28 mx-auto">
          <Image src="/logo.svg" alt="SuthSpark" fill className="object-contain" priority />
        </div>

        <div className="space-y-4">
          <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
            {status === "approved" ? (
              <CheckCircle2 className="w-10 h-10 text-emerald-500 animate-bounce" />
            ) : (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                className="w-10 h-10 border-4 border-primary/20 rounded-full border-t-primary"
              />
            )}
          </div>

          <h1 className="text-2xl font-bold font-serif text-primary">
            {status === "approved" ? "You're Verified!" : "Verification in Progress"}
          </h1>
          
          <p className="text-foreground/80 text-sm leading-relaxed">
            {status === "approved"
              ? "Your profile has been approved. Taking you to Discover..."
              : "Our team is reviewing your Sutherland ID, live selfie, and other details to confirm your identity. Due to the high volume of requests, verification typically takes 24–48 hours."
            }
          </p>

          <div className="bg-secondary/40 rounded-2xl p-4 text-xs text-foreground/70 text-left space-y-1.5 border border-primary/10">
            <div className="font-semibold text-primary flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Why does this matter?
            </div>
            <p>
              SuthSpark is 100% verified. Nobody can see your profile or photos until you are approved, ensuring complete safety and privacy.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <Button 
            onClick={checkStatus} 
            disabled={checking || status === "approved"} 
            variant="outline" 
            className="w-full"
            size="lg"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${checking ? "animate-spin" : ""}`} />
            {checking ? "Checking..." : "Refresh Status"}
          </Button>

          {/* Dev / Demo Testing Shortcut */}
          <div className="pt-4 border-t border-primary/10">
            <p className="text-[11px] text-foreground/40 mb-2">Testing / Demo Shortcut</p>
            <Button
              onClick={devApprove}
              disabled={approvingDev || status === "approved"}
              variant="secondary"
              size="sm"
              className="w-full text-xs text-primary font-medium"
            >
              {approvingDev ? "Approving..." : "⚡ Quick Approve (Dev Mode)"}
            </Button>
          </div>
        </div>
      </motion.div>

      <p className="text-[11px] text-foreground/40 max-w-xs pb-4">
        SuthSpark is an independent social platform for colleagues.
      </p>
    </div>
  );
}
