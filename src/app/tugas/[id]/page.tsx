import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthGuard } from "@/components/shared/auth-guard";
import { submissionIdSchema } from "@/lib/validations/submission";
import { SubmissionDetailView } from "../_components/submission-detail-view";

export const metadata: Metadata = { title: "Detail Tugas" };

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const parsed = submissionIdSchema.safeParse(rawId);
  if (!parsed.success) notFound();

  return (
    <AuthGuard>
      <SubmissionDetailView id={parsed.data} />
    </AuthGuard>
  );
}
