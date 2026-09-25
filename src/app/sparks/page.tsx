"use client";

import { useState, useEffect, useCallback } from "react";
import { BottomTabs } from "@/components/ui/BottomTabs";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getPhotoUrl } from "@/lib/utils";

type MatchedUser = {
  match_id: string;
  user: { id: string; first_name: string; photo_url: string | null };
  is_new: boolean;
  matched_at: string;
};

export default function SparksPage() {
  const [matches, setMatches] = useState<MatchedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: matchRows } = await supabase
      .from("matches")
      .select("id, user1_id, user2_id, created_at")
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (!matchRows) { setLoading(false); return; }

    const result: MatchedUser[] = [];
    const oneDayAgo = Date.now() - 86400000;

    for (const m of matchRows) {
      const otherId = m.user1_id === user.id ? m.user2_id : m.user1_id;
      const { data: profile } = await supabase.from("profiles").select("id, first_name").eq("id", otherId).single();
      const { data: photo } = await supabase.from("photos").select("storage_path").eq("user_id", otherId).order("position").limit(1).maybeSingle();

      let photoUrl: string | null = null;
      if (photo) {
        photoUrl = getPhotoUrl(photo.storage_path);
      }

      result.push({
        match_id: m.id,
        user: { id: otherId, first_name: profile?.first_name || "Unknown", photo_url: photoUrl },
        is_new: new Date(m.created_at).getTime() > oneDayAgo,
        matched_at: m.created_at,
      });
    }

    setMatches(result);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-full flex flex-col bg-background pb-24">
      <header className="flex items-center justify-between px-6 pt-6 pb-2">
        <h1 className="text-3xl font-bold font-serif text-primary flex items-center gap-2">
          Your Sparks <Sparkles className="w-6 h-6" />
        </h1>
      </header>

      <div className="px-6 mt-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary/20 rounded-full border-t-primary animate-spin" />
          </div>
        ) : matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-foreground/50 space-y-4">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-2xl">✨</div>
            <p className="font-medium">No sparks yet</p>
            <p className="text-sm text-center max-w-[250px]">Keep swiping in Discover — when someone sparks you back, they'll appear here!</p>
          </div>
        ) : (
          <>
            <p className="text-foreground/70 mb-6">These people sparked you back. Say hi!</p>
            <div className="grid grid-cols-2 gap-4">
              {matches.map((match) => (
                <Link key={match.match_id} href={`/chats/${match.match_id}`} className="group block relative aspect-[4/5] rounded-2xl overflow-hidden bg-secondary shadow-sm">
                  {match.user.photo_url ? (
                    <img src={match.user.photo_url} alt={match.user.first_name} className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary flex items-center justify-center text-4xl">💫</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  {match.is_new && (
                    <div className="absolute top-2 right-2 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">New</div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-white font-bold text-lg">{match.user.first_name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomTabs />
    </div>
  );
}
