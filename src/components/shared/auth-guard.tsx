"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constant/routes";
import { useMe } from "@/hooks/api/use-auth";
import { getErrorMessage } from "@/lib/errors";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, error, hasToken, isPending, isError, refetch } = useMe();

  useEffect(() => {
    if (!hasToken) {
      router.replace(ROUTES.login);
    }
  }, [hasToken, router]);

  if (!hasToken || (isPending && !user)) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Memeriksa sesi">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError && !user) {
    return (
      <ErrorState
        title="Gagal memverifikasi sesi"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  return <>{children}</>;
}
