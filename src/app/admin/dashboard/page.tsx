"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Building2, Users, Home, MessageSquare, Loader2, CheckCircle, Clock } from "lucide-react";

interface DashboardStats {
  totalAgents: number;
  verifiedAgents: number;
  pendingAgents: number;
  totalProperties: number;
  pendingProperties: number;
  totalLeads: number;
  leadsLast7Days: number;
  leadsLast30Days: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalAgents: 0,
    verifiedAgents: 0,
    pendingAgents: 0,
    totalProperties: 0,
    pendingProperties: 0,
    totalLeads: 0,
    leadsLast7Days: 0,
    leadsLast30Days: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch all required data
        const [usersRes, propertiesRes, leadsRes] = await Promise.all([
          api.get('/users'),
          api.get('/properties'),
          api.get('/crm/leads')
        ]);

        const users = usersRes.data?.data || [];
        const properties = propertiesRes.data?.data?.properties || [];
        const leads = leadsRes.data?.data?.leads || [];

        // Calculate stats
        const agents = users.filter((u: any) => u.role === 'AGENT');
        const verifiedAgents = agents.filter((a: any) => a.agency?.status === 'VERIFIED');
        const pendingAgents = agents.filter((a: any) => a.agency?.status === 'PENDING');
        
        const pendingProperties = properties.filter((p: any) => p.status === 'PENDING');
        
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        
        const leadsLast7 = leads.filter((l: any) => new Date(l.createdAt) >= sevenDaysAgo);
        const leadsLast30 = leads.filter((l: any) => new Date(l.createdAt) >= thirtyDaysAgo);

        setStats({
          totalAgents: agents.length,
          verifiedAgents: verifiedAgents.length,
          pendingAgents: pendingAgents.length,
          totalProperties: properties.length,
          pendingProperties: pendingProperties.length,
          totalLeads: leads.length,
          leadsLast7Days: leadsLast7.length,
          leadsLast30Days: leadsLast30.length,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-dark">Platform Overview</h1>
        <p className="text-neutral-gray">Monitor platform health and activity</p>
      </div>

      {/* Agents Stats */}
      <div>
        <h2 className="text-lg font-semibold text-neutral-dark mb-3">Agents & Agencies</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Total Agents</p>
                <p className="text-3xl font-bold text-neutral-dark mt-1">{stats.totalAgents}</p>
              </div>
              <Users className="h-10 w-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Verified</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.verifiedAgents}</p>
              </div>
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Pending Approval</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.pendingAgents}</p>
              </div>
              <Clock className="h-10 w-10 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Properties Stats */}
      <div>
        <h2 className="text-lg font-semibold text-neutral-dark mb-3">Properties</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Total Properties</p>
                <p className="text-3xl font-bold text-neutral-dark mt-1">{stats.totalProperties}</p>
              </div>
              <Home className="h-10 w-10 text-purple-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Pending Moderation</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.pendingProperties}</p>
              </div>
              <Clock className="h-10 w-10 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      {/* CRM Stats */}
      <div>
        <h2 className="text-lg font-semibold text-neutral-dark mb-3">CRM Activity</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Total Leads</p>
                <p className="text-3xl font-bold text-neutral-dark mt-1">{stats.totalLeads}</p>
              </div>
              <MessageSquare className="h-10 w-10 text-teal-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Last 7 Days</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{stats.leadsLast7Days}</p>
              </div>
              <MessageSquare className="h-10 w-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-gray">Last 30 Days</p>
                <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.leadsLast30Days}</p>
              </div>
              <MessageSquare className="h-10 w-10 text-indigo-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
