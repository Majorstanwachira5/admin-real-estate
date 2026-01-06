"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Loader2, Mail, Phone, Calendar, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-ctx";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  property: {
    id: string;
    title: string;
  };
  status: 'NEW' | 'CONTACTED' | 'SCHEDULED' | 'CLOSED' | 'LOST';
  createdAt: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await api.get("/crm/leads/my");
        // Backend response: { success: true, data: { leads: [], pagination }, message }
        const leadsData = response.data?.data?.leads || [];
        setLeads(leadsData);
      } catch (error) {
        console.error("Failed to fetch leads", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchLeads();
  }, [user]);

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      await api.put(`/crm/leads/${id}/status`, { status: newStatus });
      setLeads(prev => prev.map(lead => lead.id === id ? { ...lead, status: newStatus as any } : lead));
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'NEW': return <Badge variant="destructive">New</Badge>;
      case 'CONTACTED': return <Badge variant="warning">Contacted</Badge>;
      case 'CLOSED': return <Badge variant="success">Closed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-dark">Leads & Inquiries</h1>
        <p className="text-neutral-gray text-sm">Track and manage potential buyers.</p>
      </div>

      {loading ? (
         <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : leads.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
           <MessageSquare className="mx-auto h-12 w-12 text-gray-300" />
           <h3 className="mt-2 text-sm font-semibold text-gray-900">No leads yet</h3>
           <p className="mt-1 text-sm text-gray-500">Share your property links to start getting inquiries.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => (
            <div key={lead.id} className="bg-white p-4 rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-neutral-dark">{lead.name}</h3>
                    {getStatusBadge(lead.status)}
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-sm text-neutral-gray">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {lead.email}
                    </div>
                    <div className="flex items-center gap-1">
                       <Phone className="h-4 w-4" />
                       {lead.phone}
                    </div>
                     <div className="flex items-center gap-1">
                       <Calendar className="h-4 w-4" />
                       {new Date(lead.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="text-sm border-l-2 border-primary/20 pl-3 py-1 bg-neutral-light/30 rounded-r">
                    <span className="font-medium text-primary block text-xs mb-1">Inquiry for: {lead.property?.title}</span>
                    <p className="text-neutral-dark italic">&quot;{lead.message}&quot;</p>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col gap-2 justify-center md:justify-start min-w-[140px]">
                   {lead.status === 'NEW' && (
                     <Button 
                       size="sm" 
                       variant="default"
                       disabled={updatingId === lead.id}
                       onClick={() => updateStatus(lead.id, 'CONTACTED')}
                     >
                       {updatingId === lead.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Mark Contacted"}
                     </Button>
                   )}
                   {lead.status === 'CONTACTED' && (
                      <Button 
                       size="sm" 
                       variant="outline"
                       className="text-green-600 border-green-200 hover:bg-green-50"
                       disabled={updatingId === lead.id}
                       onClick={() => updateStatus(lead.id, 'CLOSED')}
                     >
                       Mark Closed
                     </Button>
                   )}
                   <a href={`https://wa.me/${lead.phone.replace(/\+/g, '')}?text=Hi ${lead.name}, regarding your inquiry for ${lead.property?.title}...`} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="secondary" className="w-full">
                        Chat on WhatsApp
                      </Button>
                   </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
