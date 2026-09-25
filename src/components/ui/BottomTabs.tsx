"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Sparkles, MessageCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Discover", href: "/discover", icon: Flame },
  { label: "Sparks",   href: "/sparks",   icon: Sparkles },
  { label: "Chats",    href: "/chats",    icon: MessageCircle },
  { label: "Profile",  href: "/profile",  icon: User },
];

export function BottomTabs() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto bg-background/80 backdrop-blur-xl border-t border-primary/10 z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-16 px-2">
        {TABS.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex flex-col items-center justify-center flex-1 h-full gap-1 min-h-[44px] min-w-[44px] transition-all",
                isActive ? "text-primary" : "text-foreground/40 hover:text-foreground/60"
              )}
            >
              {isActive && (
                <span className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full gradient-brand opacity-90" />
              )}
              <Icon
                className={cn("w-6 h-6 transition-transform", isActive && "scale-110")}
                strokeWidth={isActive ? 2.5 : 2}
                style={isActive ? { filter: "drop-shadow(0 0 6px rgba(130,65,241,0.5))" } : {}}
              />
              <span className={cn("text-[10px] font-medium", isActive && "font-bold")}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
