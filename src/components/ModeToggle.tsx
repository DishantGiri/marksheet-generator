"use client";

import * as React from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

export function ModeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch — only render after client mount
  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-lg" style={{ background: "rgb(var(--bg-input))" }} />
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-9 w-9 rounded-lg transition-colors"
          style={{
            borderColor: "rgb(var(--border))",
            background: "rgb(var(--bg-input))",
            color: "rgb(var(--fg-muted))",
          }}
          aria-label="Toggle theme"
        >
          {/* Sun shown in light, hidden in dark */}
          <Sun className="h-4 w-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90 absolute" />
          {/* Moon shown in dark, hidden in light */}
          <Moon className="h-4 w-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0 absolute" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-[150px]">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => setTheme("light")}
          className={resolvedTheme === "light" ? "text-indigo-500 dark:text-indigo-400 font-semibold" : ""}
        >
          <Sun className="h-3.5 w-3.5" />
          Light
          {resolvedTheme === "light" && <span className="ml-auto text-[10px] opacity-60">Active</span>}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setTheme("dark")}
          className={resolvedTheme === "dark" ? "text-indigo-500 dark:text-indigo-400 font-semibold" : ""}
        >
          <Moon className="h-3.5 w-3.5" />
          Dark
          {resolvedTheme === "dark" && <span className="ml-auto text-[10px] opacity-60">Active</span>}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="h-3.5 w-3.5" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
