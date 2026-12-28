"use client";

import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Hero from "./Hero";
import RecentActivity from "../layout/components/RecentActivity";

type DashboardView = "dashboard" | "recent-activity";

export default function MainLayout() {
    const [sidebarOpen, setOpenSidebar] = useState(false);

    const [activeView, setActiveView] =
        useState<DashboardView>("dashboard");

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 768px)");
        const closeOnDesktop = () => {
            if (desktop.matches) setOpenSidebar(false);
        };
        desktop.addEventListener("change", closeOnDesktop);
        return () => desktop.removeEventListener("change", closeOnDesktop);
    }, []);

    return (
        <div className="ss-dash min-h-dvh text-[14px] text-[#18181b]">
            <div className="mx-auto flex min-h-dvh w-full max-w-[1840px] overflow-clip">
                <Sidebar
                    open={sidebarOpen}
                    onClose={() => setOpenSidebar(false)}
                    activeView={activeView}
                    onViewChange={setActiveView}
                />

                <div className="ml-60 flex min-w-0 flex-1 flex-col max-[768px]:ml-0">
                    <Navbar
                        sidebarOpen={sidebarOpen}
                        onMenuClick={() => setOpenSidebar(true)}
                        activeView={activeView}
                    />

                    <main className="min-w-0 flex-1">
                        {activeView === "dashboard" && <Hero />}

                        {activeView === "recent-activity" && (
                            <RecentActivity />
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
