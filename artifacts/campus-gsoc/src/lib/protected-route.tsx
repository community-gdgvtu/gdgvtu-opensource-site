import React from "react";
import { Route, Redirect, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface ProtectedRouteProps {
  path: string;
  component: React.ComponentType<any>;
  allowedRoles?: string[];
}

export function ProtectedRoute({ path, component: Component, allowedRoles }: ProtectedRouteProps) {
  const { currentUser, dbUser, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Redirect to={`/auth/login?redirect=${encodeURIComponent(location)}`} />;
  }

  if (dbUser && !dbUser.role) {
    if (location !== "/auth/register") {
      return <Redirect to="/auth/register" />;
    }
  }

  if (allowedRoles && dbUser?.role && !allowedRoles.includes(dbUser.role)) {
    return <Redirect to="/dashboard" />;
  }

  return <Route path={path} component={Component} />;
}
