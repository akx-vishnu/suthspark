"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { BottomTabs } from "@/components/ui/BottomTabs";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { getPhotoUrl } from "@/lib/utils";

type ChatPreview = {
  match_id: string;
  other_user: {
    id: string;
    first_name: string;
    photo_url: string | null;
  };
  last_message: string | null;
  last_message_at: string | null;
  unread_count: number;
};

export default function ChatsPage() {
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const supabase = createClient();

  const loadChats = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Get all matches
    const { data: matches } = await supabase
      .from("matches")
      .select("id, user1_id, user2_id, created_at")
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (!matches) { setLoading(false); return; }

    const chatPreviews: ChatPreview[] = [];

    for (const match of matches) {
      const otherId = match.user1_id === user.id ? match.user2_id : match.user1_id;

      // Get other user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, first_name")
        .eq("id", otherId)
        .single();

      // Get their first photo
      const { data: photo } = await supabase
        .from("photos")
        .select("storage_path")
        .eq("user_id", otherId)
        .order("position")
        .limit(1)
        .maybeSingle();

      let photoUrl: string | null = null;
      if (photo) {
        photoUrl = getPhotoUrl(photo.storage_path);
      }

      // Get last message
      const { data: lastMsg } = await supabase
        .from("messages")
        .select("content, created_at, sender_id, is_read")
        .eq("match_id", match.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      // Count unread
      const { count } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("match_id", match.id)
        .neq("sender_id", user.id)
        .eq("is_read", false);

      chatPreviews.push({
        match_id: match.id,
        other_user: {
          id: otherId,
          first_name: profile?.first_name || "Unknown",
          photo_url: photoUrl,
        },
        last_message: lastMsg?.content || null,
        last_message_at: lastMsg?.created_at || match.created_at,
        unread_count: count || 0,
      });
    }

    // Sort by most recent message
    chatPreviews.sort((a, b) => new Date(b.last_message_at || 0).getTime() - new Date(a.last_message_at || 0).getTime());
    setChats(chatPreviews);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { loadChats(); }, [loadChats]);

  // Realtime subscription for new messages
  useEffect(() => {
    const channel = supabase
      .channel("chat-list-updates")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => {
        loadChats(); // Refresh list when any new message arrives
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [supabase, loadChats]);

  const filtered = chats.filter((c) =>
    c.other_user.first_name.toLowerCase().includes(search.toLowerCase())
  );

  const timeAgo = (dateStr: string | null) => {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  };

  return (
    <div className="min-h-full flex flex-col bg-background pb-24">
      <header className="px-6 pt-6 pb-2 space-y-4">
        <h1 className="text-3xl font-bold font-serif text-primary">Messages</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40 w-5 h-5" />
          <Input className="pl-10 bg-secondary/50 border-transparent h-10 rounded-xl" placeholder="Search matches..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto mt-2">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary/20 rounded-full border-t-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-foreground/50 space-y-4">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-2xl">💬</div>
            <p className="font-medium">No conversations yet</p>
            <p className="text-sm text-center max-w-[250px]">When you match with someone, you can start chatting here.</p>
          </div>
        ) : (
          filtered.map((chat) => (
            <Link key={chat.match_id} href={`/chats/${chat.match_id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-secondary/30 transition-colors border-b border-primary/5">
              <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0 bg-secondary">
                {chat.other_user.photo_url ? (
                  <img src={chat.other_user.photo_url} alt={chat.other_user.first_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">💫</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className={`text-base font-semibold truncate ${chat.unread_count > 0 ? "text-foreground" : "text-foreground/80"}`}>{chat.other_user.first_name}</h3>
                  <span className={`text-xs whitespace-nowrap ${chat.unread_count > 0 ? "text-primary font-bold" : "text-foreground/40"}`}>{timeAgo(chat.last_message_at)}</span>
                </div>
                <p className={`text-sm truncate ${chat.unread_count > 0 ? "text-foreground font-medium" : "text-foreground/60"}`}>
                  {chat.last_message || "Say hi! 👋"}
                </p>
              </div>
              {chat.unread_count > 0 && (
                <div className="w-6 h-6 bg-primary rounded-full shrink-0 shadow-sm flex items-center justify-center text-white text-xs font-bold">{chat.unread_count}</div>
              )}
            </Link>
          ))
        )}
      </div>

      <BottomTabs />
    </div>
  );
}
