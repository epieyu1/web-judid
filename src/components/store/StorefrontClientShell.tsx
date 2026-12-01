"use client";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Hangar3DRail } from "./Hangar3DRail";
import { InteractiveScrollShowcase } from "./InteractiveScrollShowcase";

export function StorefrontClientShell() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111113]">
      <SiteHeader />
      <main className="flex-1">
        <Hangar3DRail />
        <InteractiveScrollShowcase />
      </main>
      <SiteFooter />
    </div>
  );
}
