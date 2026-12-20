import { Breadcrumb } from "./breadcrumb";
import { GlobalSearch } from "./global-search";
import {
    AgencyPill,
    HelpButton,
    NotificationsMenu,
    QuickCreateMenu,
} from "./header-actions";

export function AppHeader() {
    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
            <div className="flex flex-col gap-2 px-4 pb-2.75 pt-2.5 md:h-14 md:flex-row md:items-center md:justify-between md:gap-4 md:px-6 md:py-0">
                <Breadcrumb />
                <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
                    <GlobalSearch />
                    <QuickCreateMenu />
                    <NotificationsMenu />
                    <HelpButton />
                    <AgencyPill />
                </div>
            </div>
        </header>
    );
}