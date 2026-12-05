"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constant/routes";
import { useGetDetailSubmission } from "@/hooks/api/use-submissions";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";
import { formatDateTime } from "@/lib/format";
import { DeleteSubmissionDialog } from "./delete-submission-dialog";

export function SubmissionDetailView({ id }: { id: number }) {
  const router = useRouter();
  const { data, error, isPending, refetch } = useGetDetailSubmission(id);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Memuat tugas">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!data) {
    const status = getErrorStatus(error);
    const isTerminalStatus = status === 404 || status === 403;
    return (
      <ErrorState
        title={
          status === 404
            ? "Tugas tidak ditemukan"
            : status === 403
              ? "Akses ditolak"
              : undefined
        }
        message={getErrorMessage(error)}
        onRetry={isTerminalStatus ? undefined : () => refetch()}
      />
    );
  }

  const isImage = data.mimeType?.startsWith("image/") ?? false;

  return (
    <div>
      <PageHeader
        title={`Tugas #${data.id}: ${data.courseCode}`}
        description={`Dikumpulkan ${formatDateTime(data.createdAt)}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={ROUTES.submissions}>Kembali</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={ROUTES.submissionEdit(data.id)}>Ubah</Link>
            </Button>
            <Button
              variant="destructive"
              onClick={() => setConfirmingDelete(true)}
            >
              Hapus
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{data.role}</Badge>
        <Badge variant="outline">NIM: {data.nim}</Badge>
        {data.taskType ? (
          <Badge variant="outline">
            Jenis: {data.taskType.toUpperCase()}
          </Badge>
        ) : null}
        <Badge variant="outline">Public ID: {data.publicID}</Badge>
      </div>

      <Card>
        <CardContent className="space-y-4">
          {data.fileUrl ? (
            isImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- URL S3/CDN dari backend bebas domain
              <img
                src={data.fileUrl}
                alt={`Lampiran tugas ${data.id}`}
                referrerPolicy="no-referrer"
                className="max-h-80 w-full rounded-lg bg-muted/30 object-contain"
              />
            ) : (
              <div className="rounded-lg border p-3 text-sm">
                <a
                  href={data.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 hover:text-primary"
                >
                  Buka lampiran ({data.mimeType ?? "file"})
                </a>
                {data.fileSize !== null ? (
                  <span className="ml-2 text-muted-foreground">
                    ({(data.fileSize / 1024).toFixed(1)} KB)
                  </span>
                ) : null}
              </div>
            )
          ) : (
            <p className="text-sm text-muted-foreground">
              Tidak ada file lampiran.
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            Diperbarui {formatDateTime(data.updatedAt)}
          </p>
        </CardContent>
      </Card>

      <DeleteSubmissionDialog
        submission={
          confirmingDelete
            ? { id: data.id, courseCode: data.courseCode }
            : null
        }
        onClose={() => setConfirmingDelete(false)}
        onDeleted={() => router.replace(ROUTES.submissions)}
      />
    </div>
  );
}
