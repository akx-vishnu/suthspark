"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { BottomTabs } from "@/components/ui/BottomTabs";
import { Heart, X, Undo2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getPhotoUrl } from "@/lib/utils";

type Profile = {
  id: string;
  first_name: string;
  age: number;
  location: string;
  bio: string | null;
  conversation_starter: string | null;
  photos: { storage_path: string; position: number }[];
  interests: { interest: string }[];
};

export default function DiscoverPage() {
  const [cards, setCards] = useState<Profile[]>([]);
  const [lastPassed, setLastPassed] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showMatch, setShowMatch] = useState<Profile | null>(null);
  const supabase = createClient();

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Get IDs of people we already swiped on
    const { data: swipedData } = await supabase
      .from("swipes")
      .select("swiped_id")
      .eq("swiper_id", user.id);
    const swipedIds = (swipedData || []).map((s) => s.swiped_id);

    // Get IDs of people who blocked us or we blocked
    const { data: blockedData } = await supabase
      .from("blocks")
      .select("blocker_id, blocked_id")
      .or(`blocker_id.eq.${user.id},blocked_id.eq.${user.id}`);
    const blockedIds = (blockedData || []).flatMap((b) =>
      b.blocker_id === user.id ? [b.blocked_id] : [b.blocker_id]
    );

    const excludeIds = [...new Set([user.id, ...swipedIds, ...blockedIds])];

    // Fetch verified profiles not in our exclude list
    let query = supabase
      .from("profiles")
      .select("id, first_name, age, location, bio, conversation_starter, photos(storage_path, position), interests(interest)")
      .eq("is_verified", true)
      .eq("is_hidden", false)
      .eq("is_paused", false)
      .not("id", "in", `(${excludeIds.join(",")})`)
      .order("created_at", { ascending: false })
      .limit(10);

    const { data: profiles, error } = await query;
    if (error) {
      console.error("Error loading profiles:", error);
    }
    setCards((profiles as Profile[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);


  const handleSwipe = async (direction: "left" | "right", profile: Profile) => {
    if (typeof window !== "undefined" && window.navigator?.vibrate) {
      window.navigator.vibrate(direction === "right" ? [30, 50, 30] : 40);
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Record swipe
    await supabase.from("swipes").insert({
      swiper_id: user.id,
      swiped_id: profile.id,
      action: direction === "right" ? "spark" : "pass",
    });

    if (direction === "left") {
      setLastPassed(profile);
    } else {
      setLastPassed(null);
      // Check if it became a match (the DB trigger does this, but let's also check client-side for the animation)
      const { data: match } = await supabase
        .from("matches")
        .select("id")
        .or(
          `and(user1_id.eq.${user.id},user2_id.eq.${profile.id}),and(user1_id.eq.${profile.id},user2_id.eq.${user.id})`
        )
        .maybeSingle();
      if (match) {
        setShowMatch(profile);
      }
    }

    setCards((prev) => prev.slice(1));

    // Load more cards if running low
    if (cards.length <= 3) {
      loadProfiles();
    }
  };

  const undoPass = async () => {
    if (!lastPassed) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Delete the pass swipe from DB
    await supabase.from("swipes").delete().eq("swiper_id", user.id).eq("swiped_id", lastPassed.id);

    setCards((prev) => [lastPassed, ...prev]);
    setLastPassed(null);
  };

  const activeCard = cards[0];

  return (
    <div className="h-full flex flex-col bg-background relative overflow-hidden">
      {/* Match Celebration Overlay */}
      {showMatch && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-50 bg-gradient-to-b from-primary to-spark flex flex-col items-center justify-center p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 10 }}
          >
            <h1 className="text-5xl font-bold font-serif text-white mb-8">It&apos;s a Spark! ✨</h1>
            <div className="flex items-center justify-center gap-4 mb-8">
              {showMatch.photos?.[0] && (
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/50 shadow-xl">
                  <img src={getPhotoUrl(showMatch.photos[0].storage_path)} alt={showMatch.first_name} className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <p className="text-white/90 text-lg mb-8">You and {showMatch.first_name} sparked each other!</p>
            <div className="space-y-3 w-full max-w-xs mx-auto">
              <button
                onClick={() => { setShowMatch(null); window.location.href = "/chats"; }}
                className="w-full py-4 bg-white text-primary rounded-full font-bold text-lg shadow-lg"
              >
                Say hi 💬
              </button>
              <button
                onClick={() => setShowMatch(null)}
                className="w-full py-3 bg-white/20 text-white rounded-full font-medium"
              >
                Keep swiping
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <header className="flex items-center justify-between px-6 pt-6 pb-2 shrink-0 z-10">
        <h1 className="text-3xl font-bold font-serif text-primary">Discover</h1>
      </header>

      <div className="flex-1 relative w-full max-w-sm mx-auto px-4 pb-24">
        {loading ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-foreground/50 space-y-4">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary/20 rounded-full border-t-primary animate-spin" />
            </div>
            <p>Loading sparks...</p>
          </div>
        ) : cards.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-foreground/50 space-y-4">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center text-3xl">💫</div>
            <p className="font-medium">No more profiles right now</p>
            <p className="text-sm text-center max-w-[250px]">Come back later — new people are joining SuthSpark every day.</p>
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center">
            {cards.map((profile, i) => {
              if (i > 1) return null;
              return (
                <SwipeCard
                  key={profile.id}
                  profile={profile}
                  isFront={i === 0}
                  photoUrl={profile.photos?.[0] ? getPhotoUrl(profile.photos[0].storage_path) : undefined}
                  onSwipe={(dir) => handleSwipe(dir, profile)}
                />
              );
            })}
          </div>
        )}
      </div>

      {cards.length > 0 && !loading && (
        <div className="absolute bottom-24 left-0 right-0 flex justify-center items-center gap-6 z-20 pointer-events-none">
          <button className="pointer-events-auto w-12 h-12 bg-background rounded-full shadow-lg flex items-center justify-center border border-border text-foreground/40 hover:text-foreground/80 disabled:opacity-50 transition-all active:scale-95" onClick={undoPass} disabled={!lastPassed}>
            <Undo2 className="w-5 h-5" />
          </button>
          <button className="pointer-events-auto w-16 h-16 bg-background rounded-full shadow-xl flex items-center justify-center border border-border text-destructive hover:bg-destructive/10 transition-all active:scale-95" onClick={() => activeCard && handleSwipe("left", activeCard)}>
            <X className="w-8 h-8" strokeWidth={3} />
          </button>
          <button className="pointer-events-auto w-16 h-16 bg-gradient-to-tr from-primary to-spark rounded-full shadow-xl shadow-primary/30 flex items-center justify-center text-white hover:opacity-90 transition-all active:scale-95" onClick={() => activeCard && handleSwipe("right", activeCard)}>
            <Heart className="w-8 h-8 fill-current" strokeWidth={2} />
          </button>
        </div>
      )}

      <BottomTabs />
    </div>
  );
}

/* ─── SwipeCard ─── */
function SwipeCard({ profile, isFront, photoUrl, onSwipe }: {
  profile: Profile; isFront: boolean; photoUrl?: string; onSwipe: (dir: "left" | "right") => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  const sparkOpacity = useTransform(x, [0, 100], [0, 1]);
  const passOpacity = useTransform(x, [0, -100], [0, 1]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x > 100) onSwipe("right");
    else if (info.offset.x < -100) onSwipe("left");
  };

  return (
    <motion.div
      className="absolute inset-0 rounded-[32px] overflow-hidden shadow-2xl bg-secondary origin-bottom"
      style={{ x: isFront ? x : 0, rotate: isFront ? rotate : 0, opacity: isFront ? opacity : 1, scale: isFront ? 1 : 0.95, y: isFront ? 0 : 20, zIndex: isFront ? 10 : 0 }}
      drag={isFront ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {photoUrl ? (
        <img src={photoUrl} alt={profile.first_name} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary flex items-center justify-center text-6xl">💫</div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

      <motion.div style={{ opacity: sparkOpacity }} className="absolute top-8 left-6 pointer-events-none">
        <div className="border-4 border-primary rounded-lg px-4 py-2 transform -rotate-12 bg-primary/10 backdrop-blur-sm">
          <p className="text-4xl font-black text-white tracking-widest uppercase">Spark ✨</p>
        </div>
      </motion.div>
      <motion.div style={{ opacity: passOpacity }} className="absolute top-8 right-6 pointer-events-none">
        <div className="border-4 border-destructive rounded-lg px-4 py-2 transform rotate-12 bg-destructive/10 backdrop-blur-sm">
          <p className="text-4xl font-black text-white tracking-widest uppercase">Pass</p>
        </div>
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 p-6 text-white pointer-events-none">
        <h2 className="text-3xl font-bold font-serif mb-1 flex items-end gap-2">
          {profile.first_name}, <span className="text-2xl font-sans font-light">{profile.age}</span>
        </h2>
        <p className="text-white/80 font-medium mb-2">{profile.location}</p>
        {profile.interests?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {profile.interests.map((i) => (
              <span key={i.interest} className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">{i.interest}</span>
            ))}
          </div>
        )}
        {profile.bio && <p className="text-sm text-white/90 line-clamp-2">{profile.bio}</p>}
      </div>
    </motion.div>
  );
}
