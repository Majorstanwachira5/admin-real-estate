"use client";

import { useAuth } from "@/context/auth-ctx";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { Building2, Users, Eye } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    properties: 0,
    leads: 0,
    views: 0
  });

  // Mock fetching fetching stats - in real app would call /api/stats
  // Since we don't have a dedicated stats endpoint in the plan yet, 
  // we might want to fetch counts via list endpoints or simple mock for now if endpoint unavailable.
  // Checking backend routes: crm/leads/stats exists. properties/my exists.
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [propsRes, leadsRes] = await Promise.all([
          api.get('/properties/my'),
          api.get('/crm/leads/stats')
        ]);
        
        // Backend response: { success: true, data: { properties: [], pagination }, message }
        const propertiesData = propsRes.data?.data?.properties || [];
        const leadsStats = leadsRes.data?.data || {};
        
        setStats({
          properties: propertiesData.length || 0,
          leads: leadsStats.total || 0,
          views: 0 // View tracking not in scope yet
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };
    
    if (user) {
      fetchStats();
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-dark">
          Welcome back, {user?.email?.split('@')[0]}
        </h1>
        <p className="text-neutral-gray">
          Here is what is happening with your listings today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-gray">Active Listings</p>
              <p className="text-2xl font-bold text-neutral-dark mt-1">{stats.properties}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Building2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
           <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-gray">Total Leads</p>
              <p className="text-2xl font-bold text-neutral-dark mt-1">{stats.leads}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary-foreground">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border shadow-sm opacity-60">
           <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-gray">Total Views</p>
              <p className="text-2xl font-bold text-neutral-dark mt-1">-</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500">
              <Eye className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-neutral-gray mt-2">Analytics coming soon</p>
        </div>
      </div>
      
      {/* Quick Actions? Could add later */}
    </div>
  );
}
