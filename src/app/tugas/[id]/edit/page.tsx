import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthGuard } from "@/components/shared/auth-guard";
import { PageHeader } from "@/components/shared/page-header";
import { submissionIdSchema } from "@/lib/validations/submission";
import { EditSubmissionForm } from "../../_components/edit-submission-form";

export const metadata: Metadata = { title: "Ubah Tugas" };

export default async function EditSubmissionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const parsed = submissionIdSchema.safeParse(rawId);
  if (!parsed.success) notFound();

  return (
    <AuthGuard>
      <PageHeader
        title="Ubah Tugas"
        description="Perbarui kode mata kuliah atau ganti file lampiran tugas."
      />
      <EditSubmissionForm id={parsed.data} />
    </AuthGuard>
  );
}
