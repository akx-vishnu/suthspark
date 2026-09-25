"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, MoreVertical, Send } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getPhotoUrl } from "@/lib/utils";

type Message = {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
};

export default function ChatRoomPage() {
  const params = useParams();
  const matchId = params.matchId as string;
  const router = useRouter();
  const supabase = createClient();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [otherUser, setOtherUser] = useState<{ id: string; first_name: string; photo_url: string | null } | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Init: load user, match info, messages
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      // Get match to find the other user
      const { data: match } = await supabase
        .from("matches")
        .select("user1_id, user2_id")
        .eq("id", matchId)
        .single();
      if (!match) return;

      const otherId = match.user1_id === user.id ? match.user2_id : match.user1_id;

      // Get other user's profile
      const { data: profile } = await supabase.from("profiles").select("id, first_name").eq("id", otherId).single();

      // Get their photo
      const { data: photo } = await supabase.from("photos").select("storage_path").eq("user_id", otherId).order("position").limit(1).maybeSingle();
      let photoUrl: string | null = null;
      if (photo) {
        photoUrl = getPhotoUrl(photo.storage_path);
      }

      setOtherUser({ id: otherId, first_name: profile?.first_name || "Unknown", photo_url: photoUrl });

      // Load messages
      const { data: msgs } = await supabase
        .from("messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true });
      setMessages(msgs || []);

      // Mark unread messages as read
      await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("match_id", matchId)
        .neq("sender_id", user.id)
        .eq("is_read", false);
    };
    init();
  }, [matchId, supabase]);

  // Scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`chat-${matchId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `match_id=eq.${matchId}`,
      }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages((prev) => [...prev, newMsg]);
        // Mark as read if it's not ours
        if (newMsg.sender_id !== userId) {
          supabase.from("messages").update({ is_read: true }).eq("id", newMsg.id);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [matchId, supabase, userId]);

  const sendMessage = async () => {
    if (!input.trim() || !userId || sending) return;
    setSending(true);
    const content = input.trim();
    setInput("");

    // Optimistic update
    const optimisticMsg: Message = {
      id: crypto.randomUUID(),
      sender_id: userId,
      content,
      created_at: new Date().toISOString(),
      is_read: false,
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    await supabase.from("messages").insert({
      match_id: matchId,
      sender_id: userId,
      content,
    });

    setSending(false);
  };

  const handleUnmatch = async () => {
    if (!confirm("Unmatch? This will permanently delete the conversation for both of you.")) return;
    // Delete match (cascade deletes messages)
    await supabase.from("matches").delete().eq("id", matchId);
    router.push("/chats");
  };

  const handleBlock = async () => {
    if (!otherUser || !userId) return;
    if (!confirm(`Block ${otherUser.first_name}? They will never be able to see or contact you again.`)) return;
    await supabase.from("blocks").insert({ blocker_id: userId, blocked_id: otherUser.id });
    await supabase.from("matches").delete().eq("id", matchId);
    router.push("/chats");
  };

  const handleReport = async () => {
    if (!otherUser || !userId) return;
    const reason = prompt("Why are you reporting this user? (harassment, fake profile, inappropriate content, other)");
    if (!reason) return;
    await supabase.from("reports").insert({ reporter_id: userId, reported_id: otherUser.id, reason });
    alert("Report submitted. Our team will review it.");
    setShowMenu(false);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-primary/10 bg-background/80 backdrop-blur-sm shrink-0">
        <button onClick={() => router.push("/chats")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-secondary">
          <ArrowLeft className="w-5 h-5" />
        </button>
        {otherUser && (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-secondary shrink-0">
              {otherUser.photo_url ? (
                <img src={otherUser.photo_url} alt={otherUser.first_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">💫</div>
              )}
            </div>
            <h2 className="font-bold text-lg truncate">{otherUser.first_name}</h2>
          </div>
        )}
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-secondary">
            <MoreVertical className="w-5 h-5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-background rounded-xl shadow-xl border border-primary/10 py-2 min-w-[180px] z-50">
              <button onClick={handleReport} className="w-full text-left px-4 py-3 hover:bg-secondary text-sm">Report</button>
              <button onClick={handleBlock} className="w-full text-left px-4 py-3 hover:bg-secondary text-sm text-destructive">Block</button>
              <button onClick={handleUnmatch} className="w-full text-left px-4 py-3 hover:bg-secondary text-sm text-destructive">Unmatch</button>
            </div>
          )}
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && otherUser && (
          <div className="text-center text-foreground/50 py-12 space-y-2">
            <p className="text-lg">You matched with {otherUser.first_name}! ✨</p>
            <p className="text-sm">Say something nice to start the conversation.</p>
          </div>
        )}
        {messages.map((msg) => {
          const isMine = msg.sender_id === userId;
          return (
            <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                isMine
                  ? "gradient-brand text-white rounded-br-md shadow-md shadow-primary/20"
                  : "bg-secondary text-foreground rounded-bl-md"
              }`}>
                <p>{msg.content}</p>
                <p className={`text-[10px] mt-1 ${isMine ? "text-white/60" : "text-foreground/40"}`}>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="shrink-0 px-4 py-3 border-t border-primary/10 bg-background">
        <div className="flex gap-2 items-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 bg-secondary/50 border-transparent rounded-full"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || sending}
            className="w-11 h-11 rounded-full gradient-brand text-white flex items-center justify-center disabled:opacity-40 transition-all active:scale-95 shrink-0 shadow-md shadow-primary/30"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
