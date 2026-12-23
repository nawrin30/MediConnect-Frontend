
"use client";

import { useState } from "react";
import Link from "next/link";
import Brand from "@/components/Brand";
import {
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type MobileNavbarProps = {
  nav: NavItem[];
};

export default function MobileNavbar({ nav }: MobileNavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex items-center justify-center w-11 h-11 rounded-xl bg-navy text-white shadow-sm"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/40"
          />

          <aside className="fixed top-0 right-0 z-50 h-full w-[82%] max-w-sm bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b">
              <Brand />

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg bg-slate-100 text-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Navigation Menu
              </p>
            </div>

            <nav className="px-4 space-y-2 flex-1 overflow-y-auto">
              {nav.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 p-4 rounded-xl text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition"
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={20} />
                      <span className="font-semibold text-sm">
                        {item.label}
                      </span>
                    </span>

                    <ChevronRight size={17} />
                  </Link>
                );
              })}
            </nav>

            <div className="p-5 border-t">
              <p className="text-center text-xs text-slate-400">
                MediConnect
              </p>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
