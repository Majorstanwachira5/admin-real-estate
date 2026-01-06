"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, X, Plus, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PropertyFormProps {
  initialData?: any;
  isEditing?: boolean;
}

export function PropertyForm({ initialData, isEditing = false }: PropertyFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    currency: initialData?.currency || "KES",
    location: initialData?.location || "", 
    // Location in backend is string? validation says string. 
    // mock-data had object? Validation line 88 says location must be string.
    // Let's assume simple string Address for now to match validation.
    type: initialData?.type || "SALE",
    category: initialData?.category || "HOUSE",
    features: initialData?.features || [],
    images: initialData?.images || [""]
  });

  const [newFeature, setNewFeature] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  const addImageField = () => {
    setFormData(prev => ({ ...prev, images: [...prev.images, ""] }));
  };

  const removeImageField = (index: number) => {
    const newImages = formData.images.filter((_: any, i: number) => i !== index);
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData(prev => ({ 
        ...prev, 
        features: [...(prev.features || []), newFeature.trim()] 
      }));
      setNewFeature("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData(prev => ({ 
      ...prev, 
      features: prev.features.filter((_: any, i: number) => i !== index) 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Filter empty images
      const cleanImages = formData.images.filter((img: string) => img.trim() !== "");
      
      const payload = {
        ...formData,
        price: Number(formData.price),
        images: cleanImages,
        location: formData.location // Backend expects string
      };

      if (isEditing) {
        await api.put(`/properties/${initialData.id}`, payload);
      } else {
        await api.post("/properties", payload);
      }
      
      router.push("/dashboard/properties");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to save property. Please check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 rounded-lg border border-border shadow-sm">
      
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-md border border-red-100 text-sm">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-neutral-dark border-b pb-2">Basic Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-dark">Property Title</label>
            <Input 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              placeholder="e.g. Modern 2BR Apartment in Kilimani"
              required 
              minLength={5}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-dark">Location</label>
            <Input 
              name="location" 
              value={formData.location} 
              onChange={handleChange} 
              placeholder="e.g. Kindaruma Road, Kilimani" 
              required
              minLength={3}
            />
          </div>
        </div>

        <div className="space-y-2">
           <label className="text-sm font-medium text-neutral-dark">Description</label>
           <Textarea 
             name="description" 
             value={formData.description} 
             onChange={handleChange} 
             placeholder="Describe the property features, nearby amenities, and unique selling points..." 
             required
             minLength={20}
             className="min-h-[120px]"
           />
        </div>
      </div>

      {/* Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-neutral-dark border-b pb-2">Property Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-dark">Price (KES)</label>
            <Input 
              name="price" 
              type="number" 
              value={formData.price} 
              onChange={handleChange} 
              required
              min={1000}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-dark">Type</label>
            <select 
              name="type" 
              value={formData.type} 
              onChange={handleChange}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="SALE">For Sale</option>
              <option value="RENT">For Rent</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-dark">Category</label>
             <select 
              name="category" 
              value={formData.category} 
              onChange={handleChange}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="HOUSE">House</option>
              <option value="APARTMENT">Apartment</option>
              <option value="LAND">Land / Plot</option>
              <option value="COMMERCIAL">Commercial</option>
            </select>
          </div>
        </div>

        {/* Features Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-neutral-dark">Key Features</label>
          <div className="flex gap-2">
            <Input 
              value={newFeature} 
              onChange={(e) => setNewFeature(e.target.value)} 
              placeholder="e.g. Swimming Pool, Gym, Borehole"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
            />
            <Button type="button" onClick={addFeature} variant="secondary">Add</Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.features?.map((feat: string, idx: number) => (
              <Badge key={idx} variant="outline" className="pl-2 pr-1 py-1 gap-1">
                {feat}
                <button type="button" onClick={() => removeFeature(idx)} className="hover:text-red-500">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      </div>

       {/* Images */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-neutral-dark border-b pb-2">Property Images</h3>
        <p className="text-sm text-neutral-gray">
          Copy and paste image URLs. Use Unsplash or your own hosting links. Images will appear on the public listing.
        </p>
        
        <div className="space-y-3">
          {formData.images.map((url: string, index: number) => (
            <div key={index} className="flex gap-2 items-start">
               <div className="flex-1">
                 <Input 
                    value={url} 
                    onChange={(e) => handleImageChange(index, e.target.value)} 
                    placeholder="https://images.unsplash.com/photo-..."
                 />
                 {url && (
                   <div className="mt-2 h-20 w-32 bg-gray-100 rounded overflow-hidden border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="Preview" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.src = "")} />
                   </div>
                 )}
               </div>
               
               {formData.images.length > 1 && (
                 <Button type="button" variant="ghost" size="icon" onClick={() => removeImageField(index)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                   <X className="h-4 w-4" />
                 </Button>
               )}
            </div>
          ))}
        </div>
        
        <Button type="button" variant="outline" onClick={addImageField} className="w-full dashed border-neutral-gray/40">
          <Plus className="h-4 w-4 mr-2" />
          Add Another Image URL
        </Button>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4 pt-4 border-t">
        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={loading} className="w-32">
          {loading ? <Loader2 className="animate-spin h-4 w-4" /> : isEditing ? "Save Changes" : "Create Property"}
        </Button>
      </div>
    </form>
  );
}
