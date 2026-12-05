import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/shared/auth-guard";
import { PageHeader } from "@/components/shared/page-header";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SubmissionForm } from "./_components/submission-form";
import { SubmissionList } from "./_components/submission-list";

export const metadata: Metadata = { title: "Pengumpulan Tugas" };

export default function SubmissionsPage() {
  return (
    <AuthGuard>
      <div className="space-y-8">
        <div>
          <PageHeader
            title="Pengumpulan Tugas"
            description="Kumpulkan, filter, ubah, dan kelola tugas Anda."
          />
          <SubmissionForm />
        </div>

        <Separator />

        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <SubmissionList />
        </Suspense>
      </div>
    </AuthGuard>
  );
}
