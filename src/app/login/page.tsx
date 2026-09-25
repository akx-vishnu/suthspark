"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { phoneToEmail } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleLogin = async () => {
    if (phone.length !== 10 || !password) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const json = await res.json();

      if (!res.ok || json.error) {
        setError(json.error || "Incorrect phone number or password.");
        return;
      }

      // Try client session sign in
      const email = json.email || phoneToEmail(phone);
      await supabase.auth.signInWithPassword({ email, password }).catch(() => {});

      window.location.href = "/";
    } catch (err: any) {
      setError(err.message || "Incorrect phone number or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col p-6 text-center">
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="relative w-full max-w-[200px] h-32 mb-2">
          <Image src="/logo.svg" alt="SuthSpark" fill className="object-contain" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-5"
        >
          <div className="space-y-1">
            <h2 className="text-2xl font-bold font-serif text-primary">Welcome Back</h2>
            <p className="text-foreground/70 text-sm">Sign in with your phone number and password.</p>
          </div>

          <div className="space-y-3 text-left">
            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground/80">Phone Number</label>
              <Input
                type="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                maxLength={10}
                autoFocus
              />
              <p className="text-xs text-foreground/50 mt-1">
                {phone.length}/10 digits{phone.length === 10 ? " ✓" : ""}
              </p>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground/80">Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/70"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-destructive text-sm bg-destructive/10 rounded-xl px-4 py-2">{error}</p>
          )}

          <Button
            onClick={handleLogin}
            disabled={loading || phone.length !== 10 || !password}
            className="w-full"
            size="lg"
          >
            {loading ? "Signing in…" : "Sign In"}
          </Button>

        </motion.div>
      </div>

      <p className="text-xs text-foreground/40 px-4 mt-8 pb-6">
        SuthSpark is an independent, unofficial app run by a Sutherland employee in a personal
        capacity. It is not created, sponsored, endorsed or monitored by Sutherland, and Sutherland
        is not responsible for it.
      </p>
    </div>
  );
}
