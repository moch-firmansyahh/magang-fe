"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Paperclip, Save, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constant/routes";
import {
  useGetDetailSubmission,
  useUpdateSubmission,
} from "@/hooks/api/use-submissions";
import {
  getErrorMessage,
  getErrorStatus,
  getHonoValidationErrors,
} from "@/lib/errors";
import {
  updateSubmissionSchema,
  type UpdateSubmissionFormValues,
} from "@/lib/validations/submission";
import {
  COURSE_CODES,
  type UpdateSubmissionInput,
} from "@/types/submission";

function EditSubmissionInner({
  id,
  initialCourseCode,
  existingFileUrl,
}: {
  id: number;
  initialCourseCode: string;
  existingFileUrl: string | null;
}) {
  const router = useRouter();
  const [fileInputKey, setFileInputKey] = useState(0);
  const updateSubmission = useUpdateSubmission();

  const form = useForm<
    UpdateSubmissionFormValues,
    unknown,
    UpdateSubmissionInput
  >({
    resolver: zodResolver(updateSubmissionSchema),
    defaultValues: {
      courseCode: initialCourseCode,
      file: null,
    },
  });

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  const selectedFile = useWatch({ control, name: "file" });

  function clearFile() {
    setValue("file", null, { shouldValidate: true });
    setFileInputKey((prev) => prev + 1);
  }

  const onSubmit = handleSubmit(async (parsed) => {
    if (isSubmitting || updateSubmission.isPending) return;
    try {
      const response = await updateSubmission.mutateAsync({
        id,
        input: parsed,
      });
      toast.success(response.message || "Data tugas berhasil diperbarui");
      router.replace(ROUTES.submissionDetail(id));
    } catch (error) {
      const serverErrors = getHonoValidationErrors(error);
      if (serverErrors?.mataKuliah?.[0]) {
        setError("courseCode", {
          type: "server",
          message: serverErrors.mataKuliah[0],
        });
      }
      if (serverErrors?.fileTugas?.[0]) {
        setError("file", {
          type: "server",
          message: serverErrors.fileTugas[0],
        });
      }
      setError("root", { type: "server", message: getErrorMessage(error) });
    }
  });

  const busy = isSubmitting || updateSubmission.isPending;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Ubah Tugas #{id}</CardTitle>
        <CardDescription>
          Perbarui mata kuliah dan/atau ganti file lampiran tugas.
        </CardDescription>
      </CardHeader>

      <Separator />

      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.courseCode}>
              <FieldLabel htmlFor="edit-x-course">Mata Kuliah</FieldLabel>
              <Controller
                control={control}
                name="courseCode"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="edit-x-course"
                      className="w-full"
                      aria-invalid={!!errors.courseCode}
                    >
                      <SelectValue placeholder="Pilih mata kuliah" />
                    </SelectTrigger>
                    <SelectContent>
                      {COURSE_CODES.map((code) => (
                        <SelectItem key={code} value={code}>
                          {code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldDescription>
                Pilih kode mata kuliah baru atau biarkan tetap sama saat
                mengganti file.
              </FieldDescription>
              <FieldError errors={[errors.courseCode]} />
            </Field>

            <Field data-invalid={!!errors.file}>
              <FieldLabel htmlFor="edit-file-upload">
                Ganti Lampiran File Tugas (opsional)
              </FieldLabel>
              {existingFileUrl ? (
                <p className="text-xs text-muted-foreground">
                  File saat ini:{" "}
                  <a
                    href={existingFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    Lihat file lama
                  </a>
                </p>
              ) : null}
              <Controller
                control={control}
                name="file"
                render={({ field }) => (
                  <Input
                    key={fileInputKey}
                    id="edit-file-upload"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                    aria-invalid={!!errors.file}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      field.onChange(file);
                    }}
                  />
                )}
              />
              {selectedFile ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate font-medium">
                      {selectedFile.name}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={clearFile}
                    aria-label="Hapus file terpilih"
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              ) : null}
              <FieldDescription>
                Format JPG, PNG, WEBP, atau PDF dengan ukuran maksimal 100 KB.
              </FieldDescription>
              <FieldError errors={[errors.file]} />
            </Field>

            {errors.root ? <FieldError errors={[errors.root]} /> : null}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button type="submit" disabled={busy}>
                <Save className="size-4" />
                {busy ? "Menyimpan…" : "Simpan Perubahan"}
              </Button>
              <Button asChild variant="outline" disabled={busy}>
                <Link href={ROUTES.submissionDetail(id)}>Batal</Link>
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

export function EditSubmissionForm({ id }: { id: number }) {
  const { data, error, isPending, refetch } = useGetDetailSubmission(id);

  if (isPending) {
    return <Skeleton className="h-72 w-full max-w-2xl" aria-busy="true" />;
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

  return (
    <EditSubmissionInner
      key={data.updatedAt}
      id={id}
      initialCourseCode={data.courseCode}
      existingFileUrl={data.fileUrl}
    />
  );
}
