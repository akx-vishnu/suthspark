"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { phoneToEmail } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { VerificationFlow, VerificationData } from "@/components/onboarding/VerificationFlow";
import { Eye, EyeOff } from "lucide-react";

/* ───────── Step 0: Account Setup (phone + password) ───────── */
const AccountStep = ({
  onNext,
}: {
  onNext: (phone: string) => void;
}) => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const valid =
    phone.length === 10 &&
    password.length >= 8 &&
    password === confirm;

  const handleCreate = async () => {
    if (!valid) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Create user in database via RPC (100% phone + password, zero rate limits)
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Could not create account. Please try again.");
        return;
      }

      // 2. Attempt client session sign in safely
      const email = phoneToEmail(phone);
      await supabase.auth.signInWithPassword({ email, password }).catch(() => {});

      onNext(phone.trim());
    } catch (err: any) {
      setError(err.message || "Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="space-y-6 flex flex-col h-full pb-8">
      <div className="flex-1 space-y-6 overflow-y-auto">
        <div>
          <h2 className="text-3xl font-bold font-serif text-primary">Create Account</h2>
          <p className="text-foreground/70 text-sm mt-1">
            Your phone number is your login — remember your password!
          </p>
        </div>

        <div className="space-y-4">
          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold">Phone Number</label>
            <Input
              type="tel"
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                setPhone(digits);
              }}
              maxLength={10}
              autoFocus
            />
            <p className="text-xs text-foreground/50">
              {phone.length}/10 digits{phone.length === 10 ? " ✓" : ""}
            </p>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold">Password</label>
            <div className="relative">
              <Input
                type={showPw ? "text" : "password"}
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/70"
              >
                {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {password.length > 0 && password.length < 8 && (
              <p className="text-xs text-destructive">Password must be at least 8 characters.</p>
            )}
          </div>

          {/* Confirm */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold">Confirm Password</label>
            <Input
              type={showPw ? "text" : "password"}
              placeholder="Repeat password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {confirm.length > 0 && confirm !== password && (
              <p className="text-xs text-destructive">Passwords don&apos;t match.</p>
            )}
          </div>

          {error && (
            <p className="text-destructive text-sm bg-destructive/10 rounded-xl px-4 py-2">{error}</p>
          )}
        </div>
      </div>

      <Button onClick={handleCreate} disabled={!valid || loading} className="w-full" size="lg">
        {loading ? "Creating account…" : "Continue"}
      </Button>
    </div>
  );
};

/* ───────── Step 1: Consent ───────── */
const ConsentStep = ({ onNext, onBack }: { onNext: () => void; onBack: () => void }) => {
  const [agreed, setAgreed] = useState([false, false, false, false]);
  const allAgreed = agreed.every(Boolean);

  const toggle = (index: number) => {
    const next = [...agreed];
    next[index] = !next[index];
    setAgreed(next);
  };

  return (
    <div className="space-y-6 flex flex-col h-full pb-8">
      <div className="flex-1 space-y-6 overflow-y-auto">
        <h2 className="text-3xl font-bold font-serif text-primary">Before we start</h2>
        <p className="text-foreground/80">
          SuthSpark is a safe, exclusive space. Please review and agree to continue.
        </p>
        <div className="space-y-4 mt-6">
          {[
            "I am 18 years of age or older.",
            "I agree to the Terms of Use and Community Guidelines. Respect is mandatory.",
            "I consent to the processing of my personal data (including my ID and selfie for one-time verification) as described in the Privacy Policy.",
            "I understand SuthSpark is a voluntary, personal social app, completely independent of Sutherland and not an official company activity.",
          ].map((text, i) => (
            <div
              key={i}
              className="flex items-start space-x-3 p-4 rounded-2xl bg-secondary/50 border border-primary/10"
            >
              <Checkbox
                id={`consent-${i}`}
                checked={agreed[i]}
                onCheckedChange={() => toggle(i)}
                className="mt-1"
              />
              <label
                htmlFor={`consent-${i}`}
                className="text-sm leading-tight font-medium text-foreground cursor-pointer select-none"
              >
                {text}
              </label>
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-4 mt-4">
        <Button onClick={onBack} variant="outline" className="flex-1" size="lg">Back</Button>
        <Button onClick={onNext} disabled={!allAgreed} className="flex-[2]" size="lg">I Agree</Button>
      </div>
    </div>
  );
};

/* ───────── Step 2: Basics ───────── */
const BasicsStep = ({
  data,
  setData,
  onNext,
  onBack,
}: {
  data: any;
  setData: (d: any) => void;
  onNext: () => void;
  onBack: () => void;
}) => {
  const valid =
    data.first_name?.trim() &&
    data.age >= 18 &&
    data.gender &&
    data.preference &&
    data.location?.trim();

  return (
    <div className="space-y-6 flex flex-col h-full pb-8">
      <div className="flex-1 space-y-6 overflow-y-auto">
        <h2 className="text-3xl font-bold font-serif text-primary">The Basics</h2>
        <p className="text-foreground/80">Tell us a bit about yourself.</p>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">First Name or Nickname</label>
            <Input
              placeholder="e.g. Alex"
              value={data.first_name || ""}
              onChange={(e) => setData({ ...data, first_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Age</label>
            <Input
              type="number"
              min={18}
              placeholder="e.g. 24"
              value={data.age || ""}
              onChange={(e) => setData({ ...data, age: parseInt(e.target.value) || "" })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Gender</label>
            <select
              className="flex h-12 w-full rounded-2xl border border-input bg-background px-4 py-2 text-sm"
              value={data.gender || ""}
              onChange={(e) => setData({ ...data, gender: e.target.value })}
            >
              <option value="">Select gender</option>
              <option value="man">Man</option>
              <option value="woman">Woman</option>
              <option value="nonbinary">Non-binary</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Who would you like to meet?</label>
            <select
              className="flex h-12 w-full rounded-2xl border border-input bg-background px-4 py-2 text-sm"
              value={data.preference || ""}
              onChange={(e) => setData({ ...data, preference: e.target.value })}
            >
              <option value="">Select preference</option>
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="everyone">Everyone</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">City or Office Location</label>
            <Input
              placeholder="e.g. Malad, Mumbai"
              value={data.location || ""}
              onChange={(e) => setData({ ...data, location: e.target.value })}
            />
          </div>
        </div>
      </div>
      <div className="flex gap-4 mt-4 pt-4 bg-background">
        <Button onClick={onBack} variant="outline" className="flex-1" size="lg">Back</Button>
        <Button onClick={onNext} disabled={!valid} className="flex-[2]" size="lg">Next</Button>
      </div>
    </div>
  );
};

/* ───────── Step 4: About ───────── */
const AboutStep = ({
  data,
  setData,
  onNext,
  onBack,
}: {
  data: any;
  setData: (d: any) => void;
  onNext: () => void;
  onBack: () => void;
}) => {
  const interests = data.interests || [];
  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setData({ ...data, interests: interests.filter((i: string) => i !== interest) });
    } else if (interests.length < 5) {
      setData({ ...data, interests: [...interests, interest] });
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-full pb-8">
      <div className="flex-1 space-y-6 overflow-y-auto">
        <h2 className="text-3xl font-bold font-serif text-primary">About You</h2>
        <p className="text-foreground/80">What makes you spark?</p>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Short Bio (max 300 chars)</label>
            <textarea
              className="flex w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm min-h-[100px] resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="I love coffee and debugging..."
              maxLength={300}
              value={data.bio || ""}
              onChange={(e) => setData({ ...data, bio: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Interests (Choose 3–5)</label>
            <div className="flex flex-wrap gap-2">
              {[
                "Travel","Music","Food","Fitness","Tech","Art",
                "Movies","Reading","Gaming","Photography","Dance","Cooking",
              ].map((interest) => (
                <div
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-4 py-2 rounded-full border text-sm cursor-pointer transition-colors ${
                    interests.includes(interest)
                      ? "bg-primary text-white border-primary"
                      : "border-primary/30 hover:bg-primary/10"
                  }`}
                >
                  {interest}
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2 pt-2">
            <label className="text-sm font-semibold">Conversation Starter</label>
            <Input
              placeholder="e.g. The way to win me over is..."
              value={data.conversation_starter || ""}
              onChange={(e) => setData({ ...data, conversation_starter: e.target.value })}
            />
          </div>
        </div>
      </div>
      <div className="flex gap-4 mt-4 pt-4 bg-background">
        <Button onClick={onBack} variant="outline" className="flex-1" size="lg">Back</Button>
        <Button
          onClick={onNext}
          disabled={interests.length < 3}
          className="flex-[2]"
          size="lg"
        >
          Next
        </Button>
      </div>
    </div>
  );
};

/* ───────── Step 5: Photos ───────── */
const PhotosStep = ({
  photos,
  setPhotos,
  onNext,
  onBack,
}: {
  photos: File[];
  setPhotos: (f: File[]) => void;
  onNext: () => void;
  onBack: () => void;
}) => {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && photos.length < 6) {
      setPhotos([...photos, ...Array.from(e.target.files).slice(0, 6 - photos.length)]);
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6 flex flex-col h-full pb-8">
      <div className="flex-1 space-y-6 overflow-y-auto">
        <h2 className="text-3xl font-bold font-serif text-primary">Your Photos</h2>
        <p className="text-foreground/80">Add 2 to 6 photos. Show your best self!</p>
        <div className="grid grid-cols-2 gap-4">
          {photos.map((file, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-secondary">
              <img
                src={URL.createObjectURL(file)}
                alt={`Photo ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => removePhoto(i)}
                className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center text-lg"
              >
                &times;
              </button>
            </div>
          ))}
          {photos.length < 6 && (
            <label className="aspect-[3/4] bg-secondary/50 rounded-2xl border-2 border-dashed border-primary/20 flex items-center justify-center cursor-pointer hover:bg-secondary transition-colors">
              <span className="text-primary/40 font-semibold">+ Add</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
          )}
        </div>
      </div>
      <div className="flex gap-4 mt-4 pt-4 bg-background">
        <Button onClick={onBack} variant="outline" className="flex-1" size="lg">Back</Button>
        <Button
          onClick={onNext}
          disabled={photos.length < 2}
          className="flex-[2]"
          size="lg"
        >
          Finish Setup
        </Button>
      </div>
    </div>
  );
};

/* ───────── Main Onboarding Orchestrator ───────── */
export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [profileData, setProfileData] = useState<any>({});
  const [photos, setPhotos] = useState<File[]>([]);
  const [verificationData, setVerificationData] = useState<VerificationData | null>(null);
  const [saving, setSaving] = useState(false);
  // phone captured during account setup, passed into verification for moderation
  const [accountPhone, setAccountPhone] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const TOTAL_STEPS = 6; // account, consent, basics, verification, about, photos
  const nextStep = () => setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  useEffect(() => {
    async function checkExistingUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const phone = user.email ? user.email.split("@")[0] : "";
        if (phone) setAccountPhone(phone);
        setStep((s) => (s === 0 ? 1 : s));
      }
    }
    checkExistingUser();
  }, []);

  const saveConsents = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const types = ["age_18_plus", "terms_guidelines", "data_processing", "independent_app"];
    for (const type of types) {
      await supabase.from("consents").insert({ user_id: user.id, type, version: "1.0" });
    }
  };

  const finishOnboarding = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not logged in");

      // 1. Create profile
      const { error: profileError } = await supabase.from("profiles").insert({
        id: user.id,
        first_name: profileData.first_name,
        age: profileData.age,
        gender: profileData.gender,
        preference: profileData.preference,
        location: profileData.location,
        bio: profileData.bio || null,
        conversation_starter: profileData.conversation_starter || null,
      });
      if (profileError) throw profileError;

      // 2. Save interests
      if (profileData.interests?.length > 0) {
        const interestRows = profileData.interests.map((interest: string) => ({
          user_id: user.id,
          interest,
        }));
        await supabase.from("interests").insert(interestRows);
      }

      // 3. Upload photos
      for (let i = 0; i < photos.length; i++) {
        const file = photos[i];
        const ext = file.name.split(".").pop();
        const path = `${user.id}/${i + 1}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("public_photos")
          .upload(path, file, { upsert: true });
        if (uploadErr) console.error("Photo upload error:", uploadErr);
        else {
          await supabase.from("photos").insert({
            user_id: user.id,
            storage_path: path,
            position: i + 1,
          });
        }
      }

      // 4. Upload verification documents and insert request
      if (verificationData) {
        const uploadBase64Doc = async (dataUrl: string, fileName: string) => {
          try {
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const filePath = `${user.id}/${fileName}`;
            await supabase.storage
              .from("verification_docs")
              .upload(filePath, blob, { upsert: true });
            return filePath;
          } catch (e) {
            console.error(`Verification upload error for ${fileName}:`, e);
            return `${user.id}/${fileName}`;
          }
        };

        const idFrontPath = await uploadBase64Doc(verificationData.idFront, "id_front.jpg");
        const idBackPath = await uploadBase64Doc(verificationData.idBack, "id_back.jpg");
        const selfiePath = await uploadBase64Doc(verificationData.selfie, "selfie.jpg");

        await supabase.from("verification_requests").insert({
          user_id: user.id,
          id_front_path: idFrontPath,
          id_back_path: idBackPath,
          selfie_path: selfiePath,
          instagram_handle: verificationData.instagram,
          phone_number: verificationData.phone || accountPhone,
          status: "pending",
        });
      }

      // 5. Redirect to pending verification
      router.push("/pending");
    } catch (err: any) {
      console.error("Onboarding error:", err);
      alert("Something went wrong: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleConsentNext = async () => {
    await saveConsents();
    nextStep();
  };

  const steps = [
    // Step 0 – account creation (phone + password)
    <AccountStep
      key="account"
      onNext={(phone) => {
        setAccountPhone(phone);
        nextStep();
      }}
    />,
    // Step 1 – consent
    <ConsentStep key="consent" onNext={handleConsentNext} onBack={prevStep} />,
    // Step 2 – basics
    <BasicsStep
      key="basics"
      data={profileData}
      setData={setProfileData}
      onNext={nextStep}
      onBack={prevStep}
    />,
    // Step 3 – verification (ID + selfie + instagram)
    <VerificationFlow
      key="verification"
      accountPhone={accountPhone}
      onComplete={(data) => {
        setVerificationData(data);
        nextStep();
      }}
      onBack={prevStep}
    />,
    // Step 4 – about / interests
    <AboutStep
      key="about"
      data={profileData}
      setData={setProfileData}
      onNext={nextStep}
      onBack={prevStep}
    />,
    // Step 5 – photos
    <PhotosStep
      key="photos"
      photos={photos}
      setPhotos={setPhotos}
      onNext={finishOnboarding}
      onBack={prevStep}
    />,
  ];

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden">
      <header className="flex items-center justify-between mb-6 shrink-0">
        <div className="relative w-40 h-12">
          <Image src="/logo.svg" alt="SuthSpark" fill className="object-contain object-left" />
        </div>
        <div className="text-sm font-medium text-foreground/50">
          Step {step + 1} of {steps.length}
        </div>
      </header>

      <div className="w-full h-2 bg-secondary rounded-full mb-6 overflow-hidden shrink-0">
        <motion.div
          className="h-full gradient-brand"
          initial={{ width: 0 }}
          animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            {steps[step]}
          </motion.div>
        </AnimatePresence>
      </div>

      {saving && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <div className="w-12 h-12 border-4 border-primary/20 rounded-full border-t-primary animate-spin mb-4" />
          <p className="text-foreground/70 font-medium">Setting up your profile...</p>
        </div>
      )}
    </div>
  );
}
