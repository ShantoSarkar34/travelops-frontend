import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { MobileShell } from "./mobile-shell";
import { Sidebar } from "./sidebar";
import { UserCard } from "./user-card";

export function AppShell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen md:flex">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-70 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium focus:shadow-lg"
            >
                Skip to content
            </a>
            <Sidebar />
            <div className="flex min-h-screen min-w-0 flex-1 flex-col">
                <MobileShell />
                <AppHeader />
                <main id="main" className="min-w-0 flex-1">
                    {children}
                </main>
                <footer className="border-t border-shell-line bg-shell md:hidden">
                    <UserCard variant="full" />
                </footer>
            </div>
        </div>
    );
}