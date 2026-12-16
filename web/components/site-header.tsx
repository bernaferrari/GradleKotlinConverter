import Link from "next/link";

import { siteConfig } from "@/config/site";
import { Icons } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-md focus:bg-card focus:p-4"
      >
        Skip to converter
      </a>
      <div className="mx-auto flex h-16 max-w-312 items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 text-base font-semibold tracking-tight"
        >
          <Icons.logo className="-ml-1 size-11" aria-hidden="true" />
          <span>
            Gradle <span className="font-normal text-muted-foreground">to</span> Kotlin
          </span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1">
          <Link
            href="/faq"
            className="hidden min-h-11 items-center px-3 text-sm font-medium text-muted-foreground hover:text-foreground sm:flex"
          >
            Help & FAQ
          </Link>
          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm font-medium sm:px-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="View source on GitHub (opens in a new tab)"
          >
            <Icons.gitHub className="size-4.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <span className="mx-1 h-5 border-l" />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
