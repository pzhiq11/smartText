"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, MessageSquare, Star, Settings, Feather } from "lucide-react";

const navItems = [
  { href: "/", icon: Sparkles, label: "文字优化" },
  { href: "/suggest", icon: MessageSquare, label: "回复建议" },
  { href: "/collection", icon: Star, label: "我的收藏" },
];

export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r bg-background/50 backdrop-blur-xl z-50">
      {/* Logo Area */}
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="p-2 bg-primary/10 rounded-xl">
            <Feather className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Smart Text</h1>
            <p className="text-xs text-muted-foreground">智能文字助手</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-2">
          {navItems.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon
                  className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-primary" : ""
                  }`}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Area */}
      <div className="mt-auto p-6 border-t border-border/50">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
            pathname === "/settings"
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <Settings
            className={`h-5 w-5 transition-transform duration-200 group-hover:rotate-90 ${
              pathname === "/settings" ? "text-primary" : ""
            }`}
          />
          <span>设置</span>
        </Link>
      </div>
    </aside>
  );
}
