import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useCurrentUser } from "@/features/auth/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProtectedRoute() {
  const location = useLocation();
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return (
      <main className="mx-auto grid min-h-screen max-w-5xl place-content-center gap-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-80" />
      </main>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}


