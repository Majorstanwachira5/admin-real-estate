"use client";

import { useAuth } from "@/context/auth-ctx";
import { Sidebar } from "@/components/layout/sidebar";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-light">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Should handle redirect in useEffect, but return null/loader to prevent flash
    return null; 
  }

  return (
    <div className="min-h-screen bg-neutral-light">
      <Sidebar />
      <main className="md:ml-64 pt-16 md:pt-0 min-h-screen">
        <div className="container mx-auto p-4 md:p-8 max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
