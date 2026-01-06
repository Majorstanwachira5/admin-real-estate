"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Loader2, CheckCircle, XCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Agency {
  id: string;
  name: string;
  status: 'PENDING' | 'VERIFIED' | 'SUSPENDED';
  owner: { name: string; email: string };
  agents: any[];
  createdAt: string;
}

export default function AgenciesPage() {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      setError(null);
      const response = await api.get('/agencies');
      const data = response.data?.data || [];
      setAgencies(data);
    } catch (error: any) {
      console.error("Failed to fetch agencies", error);
      setError(error.response?.data?.message || "Failed to load agencies. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await api.put(`/agencies/${id}/status`, { status });
      await fetchAgencies();
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'VERIFIED': return <Badge variant="success">Verified</Badge>;
      case 'PENDING': return <Badge variant="warning">Pending</Badge>;
      case 'SUSPENDED': return <Badge variant="destructive">Suspended</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-red-600 mb-4" />
        <p className="text-neutral-gray animate-pulse">Fetching agencies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <Button onClick={fetchAgencies} variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-dark">Agencies & Agents</h1>
        <p className="text-neutral-gray">Verify and manage agencies</p>
      </div>

      <div className="bg-white rounded-lg border border-border shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Agency</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Agents</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {agencies.length > 0 ? (
              agencies.map((agency) => (
                <tr key={agency.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{agency.name}</div>
                    <div className="text-xs text-gray-500">{new Date(agency.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{agency.owner?.name}</div>
                    <div className="text-xs text-gray-500">{agency.owner?.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {agency.agents?.length || 0}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(agency.status)}
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    {agency.status === 'PENDING' && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(agency.id, 'VERIFIED')}
                        disabled={updating === agency.id}
                      >
                        {updating === agency.id ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Approve'}
                      </Button>
                    )}
                    {agency.status === 'VERIFIED' && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateStatus(agency.id, 'SUSPENDED')}
                        disabled={updating === agency.id}
                      >
                        Suspend
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-neutral-gray">
                  <div className="flex flex-col items-center">
                    <Building2 className="h-10 w-10 text-gray-300 mb-2" />
                    <p>No agencies found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { Building2 } from "lucide-react";
