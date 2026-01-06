"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  property: { title: string; agency: { name: string } };
  status: string;
  createdAt: string;
}

export default function CRMPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      setError(null);
      const response = await api.get('/crm/leads');
      const data = response.data?.data?.leads || [];
      setLeads(data);
    } catch (error: any) {
      console.error("Failed to fetch leads", error);
      setError(error.response?.data?.message || "Failed to load leads. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-red-600 mb-4" />
        <p className="text-neutral-gray animate-pulse">Fetching leads...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <Button onClick={fetchLeads} variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-dark">CRM Oversight</h1>
        <p className="text-neutral-gray">Monitor lead activity (read-only)</p>
      </div>

      <div className="bg-white rounded-lg border border-border shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lead</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Property</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Agency</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {leads.length > 0 ? (
              leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                    <div className="text-xs text-gray-500">{lead.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {lead.property?.title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {lead.property?.agency?.name}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline">{lead.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-neutral-gray">
                  <div className="flex flex-col items-center">
                    <MessageSquare className="h-10 w-10 text-gray-300 mb-2" />
                    <p>No leads found.</p>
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

import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
