"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-ctx";
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  LogOut, 
  ShieldCheck,
  Menu,
  X 
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Properties", href: "/dashboard/properties", icon: Building2 },
  { label: "Leads", href: "/dashboard/leads", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Trigger */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-border z-50 flex items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-primary">
           <ShieldCheck className="h-6 w-6 text-secondary" />
           <span>SmartEstate</span>
        </Link>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-neutral-dark">
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={cn(
          "fixed top-0 bottom-0 left-0 w-64 bg-white border-r border-border z-40 transition-transform duration-200 ease-in-out md:translate-x-0 pt-16 md:pt-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-full flex flex-col">
          {/* Logo (Desktop) */}
          <div className="hidden md:flex h-16 items-center px-6 border-b border-border">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-primary">
              <ShieldCheck className="h-6 w-6 text-secondary" />
              <span>SmartEstate</span>
            </Link>
          </div>

          {/* User Profile Summary */}
          <div className="p-4 border-b border-border bg-neutral-light/50">
             <p className="text-sm font-medium text-neutral-dark truncate">{user?.email}</p>
             <div className="flex items-center gap-1 mt-1">
               <span className={cn(
                 "text-xs px-2 py-0.5 rounded-full font-medium border",
                 user?.isVerified 
                   ? "bg-green-50 text-green-700 border-green-200" 
                   : "bg-yellow-50 text-yellow-700 border-yellow-200"
               )}>
                 {user?.isVerified ? "Verified Agent" : "Pending Verification"}
               </span>
             </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary text-white" 
                      : "text-neutral-gray hover:bg-neutral-light hover:text-neutral-dark"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-border">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
