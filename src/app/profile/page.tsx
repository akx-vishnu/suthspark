"use client";

import { useState, useEffect, useCallback } from "react";
import { BottomTabs } from "@/components/ui/BottomTabs";
import { Button } from "@/components/ui/button";
import { BadgeCheck, Settings, LogOut, PauseCircle, EyeOff, Download, Trash2, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getPhotoUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (p) {
      setProfile(p);
      setPaused(p.is_paused);
      setHidden(p.is_hidden);
    }

    const { data: photo } = await supabase.from("photos").select("storage_path").eq("user_id", user.id).order("position").limit(1).maybeSingle();
    if (photo) {
      setPhotoUrl(getPhotoUrl(photo.storage_path));
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  const togglePause = async () => {
    const newVal = !paused;
    setPaused(newVal);
    await supabase.from("profiles").update({ is_paused: newVal }).eq("id", profile.id);
  };

  const toggleHidden = async () => {
    const newVal = !hidden;
    setHidden(newVal);
    await supabase.from("profiles").update({ is_hidden: newVal }).eq("id", profile.id);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure? This will permanently delete your account, all photos, matches, messages, and personal data. This cannot be undone.")) return;
    if (!confirm("This is your final warning. Type YES in the next prompt to confirm.")) return;
    const resp = prompt("Type YES to permanently delete your account:");
    if (resp !== "YES") return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Delete profile (cascade handles photos, matches, messages, etc.)
    await supabase.from("profiles").delete().eq("id", user.id);
    // Delete storage files
    const { data: photos } = await supabase.from("photos").select("storage_path").eq("user_id", user.id);
    if (photos) {
      for (const p of photos) {
        await supabase.storage.from("public_photos").remove([p.storage_path]);
      }
    }
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDownloadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    const { data: interests } = await supabase.from("interests").select("interest").eq("user_id", user.id);
    const { data: consents } = await supabase.from("consents").select("*").eq("user_id", user.id);

    const blob = new Blob([JSON.stringify({ profile: p, interests, consents }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "suthspark_my_data.json";
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/20 rounded-full border-t-primary animate-spin" />
        <BottomTabs />
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col bg-background pb-24 overflow-y-auto">
      <header className="px-6 pt-6 pb-4 flex justify-between items-start">
        <h1 className="text-3xl font-bold font-serif text-primary">Profile</h1>
      </header>

      <div className="px-6 space-y-8 mt-2">
        {/* Profile Card */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-32 h-32 rounded-full overflow-hidden shadow-xl shadow-primary/20 border-4 border-background bg-secondary">
            {photoUrl ? (
              <img src={photoUrl} alt="My Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">💫</div>
            )}
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
              {profile?.first_name || "You"}, {profile?.age}
              {profile?.is_verified && <BadgeCheck className="w-6 h-6 text-primary fill-primary/20" />}
            </h2>
            <p className="text-foreground/60 mt-1">{profile?.location}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/50 ml-2">Controls</h3>
          <div className="bg-secondary/30 rounded-3xl overflow-hidden border border-primary/10">
            <button onClick={togglePause} className="w-full flex items-center justify-between p-4 border-b border-primary/5 hover:bg-secondary/50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"><PauseCircle className="w-5 h-5" /></div>
                <div>
                  <p className="font-semibold">Pause Profile</p>
                  <p className="text-xs text-foreground/60">Hide me from Discover.</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${paused ? "bg-primary" : "bg-foreground/20"}`}>
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${paused ? "right-0.5" : "left-0.5"}`} />
              </div>
            </button>
            <button onClick={toggleHidden} className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-spark/10 flex items-center justify-center text-spark"><EyeOff className="w-5 h-5" /></div>
                <div>
                  <p className="font-semibold">Hide from My Team</p>
                  <p className="text-xs text-foreground/60">Don't show my profile to people in my dept.</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${hidden ? "bg-primary" : "bg-foreground/20"}`}>
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${hidden ? "right-0.5" : "left-0.5"}`} />
              </div>
            </button>
          </div>
        </div>

        {/* Safety & Legal */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/50 ml-2">Safety & Legal</h3>
          <div className="bg-secondary/30 rounded-3xl overflow-hidden border border-primary/10">
            <Link href="/community-guidelines" className="w-full flex items-center justify-between p-4 border-b border-primary/5 hover:bg-secondary/50 transition-colors text-left">
              <span className="font-semibold">Community Guidelines</span>
              <ChevronRight className="w-5 h-5 text-foreground/40" />
            </Link>
            <Link href="/privacy-policy" className="w-full flex items-center justify-between p-4 border-b border-primary/5 hover:bg-secondary/50 transition-colors text-left">
              <span className="font-semibold">Privacy Policy</span>
              <ChevronRight className="w-5 h-5 text-foreground/40" />
            </Link>
            <Link href="/terms" className="w-full flex items-center justify-between p-4 border-b border-primary/5 hover:bg-secondary/50 transition-colors text-left">
              <span className="font-semibold">Terms of Use</span>
              <ChevronRight className="w-5 h-5 text-foreground/40" />
            </Link>
            <button onClick={handleDownloadData} className="w-full flex items-center gap-3 p-4 border-b border-primary/5 hover:bg-secondary/50 transition-colors text-left">
              <Download className="w-5 h-5 text-primary" />
              <span className="font-semibold">Download My Data</span>
            </button>
            <button onClick={handleDeleteAccount} className="w-full flex items-center gap-3 p-4 hover:bg-secondary/50 transition-colors text-left text-destructive">
              <Trash2 className="w-5 h-5" />
              <span className="font-semibold">Delete Account & All Data</span>
            </button>
          </div>
        </div>

        <Button onClick={handleSignOut} variant="outline" className="w-full" size="lg">
          <LogOut className="w-5 h-5 mr-2" /> Sign Out
        </Button>

        <p className="text-center text-xs text-foreground/40 pb-4">SuthSpark v1.0.0</p>
      </div>

      <BottomTabs />
    </div>
  );
}
