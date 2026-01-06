"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  status: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'SOLD';
  agency: { name: string };
  createdAt: string;
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('ALL');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setError(null);
      const response = await api.get('/properties');
      const data = response.data?.data?.properties || [];
      setProperties(data);
    } catch (error: any) {
      console.error("Failed to fetch properties", error);
      setError(error.response?.data?.message || "Failed to load properties. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await api.put(`/properties/${id}/status`, { status });
      await fetchProperties();
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setUpdating(null);
    }
  };

  const filteredProperties = properties.filter(p => 
    filter === 'ALL' ? true : p.status === filter
  );

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'PUBLISHED': return <Badge variant="success">Published</Badge>;
      case 'PENDING': return <Badge variant="warning">Pending</Badge>;
      case 'DRAFT': return <Badge variant="draft">Draft</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-red-600 mb-4" />
        <p className="text-neutral-gray animate-pulse">Fetching properties...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <Button onClick={fetchProperties} variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-dark">Properties Moderation</h1>
        <p className="text-neutral-gray">Review and approve property listings</p>
      </div>

      <div className="flex gap-2">
        {['ALL', 'PENDING', 'PUBLISHED', 'DRAFT'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === status
                ? "bg-red-600 text-white"
                : "bg-white text-gray-700 border hover:bg-gray-50"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-border shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Property</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Agency</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <tr key={property.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{property.title}</div>
                    <div className="text-xs text-gray-500">{property.location}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {property.agency?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    KES {property.price.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(property.status)}
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    {property.status === 'PENDING' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => updateStatus(property.id, 'PUBLISHED')}
                          disabled={updating === property.id}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateStatus(property.id, 'DRAFT')}
                          disabled={updating === property.id}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-neutral-gray">
                  <div className="flex flex-col items-center">
                    <Home className="h-10 w-10 text-gray-300 mb-2" />
                    <p>No properties found matching the criteria.</p>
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

import { Home } from "lucide-react";
