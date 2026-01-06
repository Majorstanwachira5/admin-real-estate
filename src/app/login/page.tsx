"use client";

import { useState } from "react";
import { useAdminAuth } from "@/context/admin-auth-ctx";
import api from "@/lib/api";
import { ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAdminAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", { email, password });
      
      if (response.data?.data?.token) {
        const isAdmin = await login(response.data.data.token);
        
        if (!isAdmin) {
          setError("Access denied. Admin privileges required.");
          setIsLoading(false);
          return;
        }
        // Login successful, redirect handled by auth context
      } else {
        setError("Login succeeded but no token returned.");
      }
    } catch (err: any) {
      console.error(err);
      if (err.response?.data?.message) {
         setError(err.response.data.message);
      } else if (err.response) {
         setError("Invalid credentials.");
      } else {
        setError("Connection failed. Please check your internet.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid items-center justify-center bg-neutral-light px-4">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-lg shadow-sm border border-border">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
               <ShieldCheck className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-neutral-dark">Admin Login</h2>
          <p className="mt-2 text-sm text-neutral-gray">
            Platform control panel - Admin access only
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-md border border-red-100 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-neutral-dark"
            >
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-input rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-neutral-dark"
            >
              Password
            </label>
            <div className="mt-1">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-input rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Verifying...
                </>
              ) : (
                "Sign in as Admin"
              )}
            </button>
          </div>
        </form>
        
        <div className="text-center text-xs text-neutral-gray">
          <p className="flex items-center justify-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            Restricted access - Admin credentials required
          </p>
        </div>
      </div>
    </div>
  );
}
