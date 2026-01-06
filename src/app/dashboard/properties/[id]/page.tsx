"use client";

import { useEffect, useState, use } from "react";
import { PropertyForm } from "@/components/properties/property-form";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  // Params is a promise in Next.js 15+, need to unwrap it or use React.use()
  const { id } = use(params);
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`);
        // Response structure: { success: true, data: { property: ... }, ... }
        if (response.data?.data?.property) {
          setProperty(response.data.data.property);
        } else {
          setError("Property not found");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load property details");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Link href="/dashboard/properties" className="mt-4 inline-block">
          <Button variant="outline">Back to Properties</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
           <h1 className="text-2xl font-bold text-neutral-dark">Edit Property</h1>
           <p className="text-neutral-gray text-sm">Update listing details for &quot;{property.title}&quot;</p>
        </div>
      </div>
      
      <PropertyForm initialData={property} isEditing={true} />
    </div>
  );
}
