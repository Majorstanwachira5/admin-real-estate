"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Plus, Search, MoreHorizontal, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/auth-ctx";

interface Property {
  id: string;
  title: string;
  price: number;
  currency: string;
  status: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'SOLD';
  location: {
    city: string;
  };
  thumbnail?: string; // Derived from images[0]
  createdAt: string;
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const { user } = useAuth();

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await api.get("/properties/my");
        // Ensure response.data is an array. Depending on backend it might be response.data.data
        // Based on properties.controller, sendResponse returns { ...result }. result is array?
        // Let's assume response.data is the array or we extract it.
        // Controller: sendResponse(res, 200, true, result, ...)
        // If result is array, then response.data is array?
        // Actually sendResponse wraps it: { success: true, data: [...], message: ... }
        // So response.data.data is the array.
        
        const data = response.data.data || [];
        setProperties(data);
      } catch (error) {
        console.error("Failed to fetch properties", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchProperties();
  }, [user]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-dark">My Properties</h1>
          <p className="text-neutral-gray text-sm">Manage your listings and view their status.</p>
        </div>
        <Link href="/dashboard/properties/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Property
          </Button>
        </Link>
      </div>

      {/* Filters (Basic) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['ALL', 'PUBLISHED', 'DRAFT', 'PENDING', 'SOLD'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
              filter === status 
                ? "bg-neutral-dark text-white border-neutral-dark" 
                : "bg-white text-neutral-gray border-gray-200 hover:border-gray-300"
            }`}
          >
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
           <h3 className="mt-2 text-sm font-semibold text-gray-900">No properties found</h3>
           <p className="mt-1 text-sm text-gray-500">Get started by creating a new listing.</p>
           <div className="mt-6">
             <Link href="/dashboard/properties/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Property
              </Button>
            </Link>
           </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-border overflow-hidden shadow-sm">
          <ul className="divide-y divide-gray-200">
            {filteredProperties.map((property) => (
              <li key={property.id} className="p-4 hover:bg-neutral-light/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Thumbnail Placeholder */}
                    <div className="h-16 w-16 bg-gray-100 rounded-md flex-shrink-0 overflow-hidden">
                       {(property as any).images && (property as any).images[0] ? (
                         // eslint-disable-next-line @next/next/no-img-element
                         <img src={(property as any).images[0]} alt="" className="h-full w-full object-cover" />
                       ) : (
                         <div className="h-full w-full flex items-center justify-center text-gray-400">
                           <Building2 className="h-6 w-6" />
                         </div>
                       )}
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-neutral-dark">{property.title}</h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-neutral-gray">
                         <span>{property.location?.city || 'Unknown Location'}</span>
                         <span>•</span>
                         <span>{property.currency} {property.price.toLocaleString()}</span>
                      </div>
                      <div className="mt-2">
                        {getStatusBadge(property.status)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Actions */}
                    {property.status === 'PUBLISHED' && (
                       <a 
                         href={`http://localhost:3000/properties/${property.id}`} // Pointing to public frontend
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="p-2 text-neutral-gray hover:text-primary"
                         title="View Public"
                       >
                         <ExternalLink className="h-4 w-4" />
                       </a>
                    )}
                    <Link href={`/dashboard/properties/${property.id}`}>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

import { Building2 } from "lucide-react";
