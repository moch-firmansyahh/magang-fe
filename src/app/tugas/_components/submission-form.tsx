"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Paperclip, RotateCcw, Send, X } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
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
import { useMe } from "@/hooks/api/use-auth";
import { useCreateSubmission } from "@/hooks/api/use-submissions";
import { getErrorMessage, getHonoValidationErrors } from "@/lib/errors";
import {
  createSubmissionSchema,
  type CreateSubmissionFormOutput,
  type CreateSubmissionFormValues,
} from "@/lib/validations/submission";
import {
  COURSE_CODES,
  TASK_TYPES,
  USER_ROLES,
  type UserRole,
} from "@/types/submission";

const NO_TASK_TYPE_VALUE = "__none__";

const DEFAULT_VALUES: CreateSubmissionFormValues = {
  courseCode: "",
  taskType: "",
  file: null,
};

export function SubmissionForm() {
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const { data: user } = useMe();
  const createSubmission = useCreateSubmission();

  const form = useForm<
    CreateSubmissionFormValues,
    unknown,
    CreateSubmissionFormOutput
  >({
    resolver: zodResolver(createSubmissionSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  const selectedFile = useWatch({ control, name: "file" });

  function clearFile() {
    setValue("file", null, { shouldValidate: true });
    setFileInputKey((prev) => prev + 1);
  }

  function handleReset() {
    reset(DEFAULT_VALUES);
    setFileInputKey((prev) => prev + 1);
  }

  const onSubmit = handleSubmit(async (parsed) => {
    if (isSubmitting || createSubmission.isPending || !user) return;

    const role: UserRole = (USER_ROLES as readonly string[]).includes(user.role)
      ? (user.role as UserRole)
      : "mahasiswa";

    try {
      const response = await createSubmission.mutateAsync({
        ...parsed,
        role,
        nim: user.nim,
      });
      toast.success(response.message || "Tugas berhasil dikumpulkan");
      handleReset();
    } catch (error) {
      const serverErrors = getHonoValidationErrors(error);
      if (serverErrors?.mataKuliah?.[0]) {
        setError("courseCode", {
          type: "server",
          message: serverErrors.mataKuliah[0],
        });
      }
      if (serverErrors?.jenisTugas?.[0]) {
        setError("taskType", {
          type: "server",
          message: serverErrors.jenisTugas[0],
        });
      }
      if (serverErrors?.fileTugas?.[0]) {
        setError("file", {
          type: "server",
          message: serverErrors.fileTugas[0],
        });
      }

      setError("root", {
        type: "server",
        message: getErrorMessage(error),
      });
    }
  });

  const busy = isSubmitting || createSubmission.isPending;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Kumpulkan Tugas Baru</CardTitle>
        <CardDescription>
          Isi detail mata kuliah dan lampirkan file tugas Anda.
        </CardDescription>
      </CardHeader>

      <Separator />

      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field data-invalid={!!errors.courseCode}>
                <FieldLabel htmlFor="x-course">Mata Kuliah</FieldLabel>
                <Controller
                  control={control}
                  name="courseCode"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="x-course"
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
                <FieldDescription>Wajib dipilih.</FieldDescription>
                <FieldError errors={[errors.courseCode]} />
              </Field>

              <Field data-invalid={!!errors.taskType}>
                <FieldLabel htmlFor="param-task-type">
                  Jenis Tugas (opsional)
                </FieldLabel>
                <Controller
                  control={control}
                  name="taskType"
                  render={({ field }) => (
                    <Select
                      value={field.value || NO_TASK_TYPE_VALUE}
                      onValueChange={(value) =>
                        field.onChange(
                          value === NO_TASK_TYPE_VALUE ? "" : value,
                        )
                      }
                    >
                      <SelectTrigger
                        id="param-task-type"
                        className="w-full"
                        aria-invalid={!!errors.taskType}
                      >
                        <SelectValue placeholder="Pilih jenis tugas" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NO_TASK_TYPE_VALUE}>
                          Tanpa jenis tugas
                        </SelectItem>
                        {TASK_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldDescription>
                  Opsional; pilih kategori tugas jika ada.
                </FieldDescription>
                <FieldError errors={[errors.taskType]} />
              </Field>
            </div>

            <Field data-invalid={!!errors.file}>
              <FieldLabel htmlFor="file-upload">
                Lampiran File Tugas (opsional)
              </FieldLabel>
              <Controller
                control={control}
                name="file"
                render={({ field }) => (
                  <Input
                    key={fileInputKey}
                    id="file-upload"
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
              <Button type="submit" disabled={busy || !user}>
                <Send className="size-4" />
                {busy ? "Mengirim…" : "Kumpulkan Tugas"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={handleReset}
              >
                <RotateCcw className="size-4" />
                Reset
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
