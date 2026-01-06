"use client";

import { PropertyForm } from "@/components/properties/property-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NewPropertyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
           <h1 className="text-2xl font-bold text-neutral-dark">Add New Property</h1>
           <p className="text-neutral-gray text-sm">Fill in the details to create a new listing.</p>
        </div>
      </div>
      
      <PropertyForm />
    </div>
  );
}
