'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  Microscope,
  GraduationCap,
  Award,
  Users,
  FolderKanban,
  Send,
  SearchCheck,
  Wrench,
  BookOpen,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Overview', href: '/research-opportunities', icon: Compass },
  { label: 'Field Research', href: '/research-opportunities/field-research', icon: Microscope },
  { label: 'Apprenticeships', href: '/research-opportunities/apprenticeships', icon: Wrench },
  { label: 'Internships', href: '/research-opportunities/internships', icon: GraduationCap },
  { label: 'Scholarships', href: '/research-opportunities/scholarships', icon: BookOpen },
  { label: 'Fellowships', href: '/research-opportunities/fellowships', icon: Award },
  { label: 'Associateships', href: '/research-opportunities/associateships', icon: Users },
  { label: 'Assignments', href: '/research-opportunities/projects', icon: FolderKanban },
  { label: 'Apply', href: '/research-opportunities/apply', icon: Send },
  { label: 'Track Status', href: '/research-opportunities/application-status', icon: SearchCheck },
] as const;

export function ResearchOpportunitiesNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Research & Capacity Building Subnavigation"
      className="sticky top-[68px] z-30 bg-slate-950/90 backdrop-blur-xl border-y border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 py-2.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/research-opportunities'
                ? pathname === '/research-opportunities'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-md shadow-emerald-500/20'
                    : 'bg-slate-900/70 text-slate-300 border-white/5 hover:border-emerald-500/30 hover:text-emerald-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
