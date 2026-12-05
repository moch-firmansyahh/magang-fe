"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDeleteSubmission } from "@/hooks/api/use-submissions";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";
import type { Submission } from "@/types/submission";

type DeleteSubmissionDialogProps = {
  submission: Pick<Submission, "id" | "courseCode"> | null;
  onClose: () => void;
  onDeleted?: () => void;
};

export function DeleteSubmissionDialog({
  submission,
  onClose,
  onDeleted,
}: DeleteSubmissionDialogProps) {
  const deleteSubmission = useDeleteSubmission();

  function handleConfirm() {
    if (!submission || deleteSubmission.isPending) return;
    deleteSubmission.mutate(submission.id, {
      onSuccess: (res) => {
        toast.success(res.message || "Data tugas berhasil dihapus");
        onClose();
        onDeleted?.();
      },
      onError: (error) => {
        if (getErrorStatus(error) === 404) {
          toast.info("Data pengumpulan tugas sudah tidak ada");
          onClose();
          return;
        }
        toast.error(getErrorMessage(error));
      },
    });
  }

  return (
    <ConfirmDialog
      open={submission !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Hapus pengumpulan tugas?"
      description={
        submission
          ? `Tugas mata kuliah “${submission.courseCode}” (ID ${submission.id}) akan di-soft-delete.`
          : ""
      }
      isPending={deleteSubmission.isPending}
      onConfirm={handleConfirm}
    />
  );
}
