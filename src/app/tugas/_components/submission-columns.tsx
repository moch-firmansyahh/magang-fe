"use client";

import Link from "next/link";
import {
  createDataTableColumnHelper,
  type DataTableColumnDef,
} from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constant/routes";
import { formatDateTime } from "@/lib/format";
import type { Submission } from "@/types/submission";

type SubmissionColumnsOptions = {
  onDelete: (submission: Pick<Submission, "id" | "courseCode">) => void;
};

const columnHelper = createDataTableColumnHelper<Submission>();

export function getSubmissionColumns({
  onDelete,
}: SubmissionColumnsOptions): DataTableColumnDef<Submission>[] {
  return columnHelper.columns([
    columnHelper.accessor("courseCode", {
      header: "Mata Kuliah",
      meta: { className: "font-medium" },
      cell: ({ row }) => (
        <Link
          href={ROUTES.submissionDetail(row.original.id)}
          className="hover:underline"
        >
          {row.original.courseCode}
        </Link>
      ),
    }),
    columnHelper.accessor("taskType", {
      header: "Jenis Tugas",
      cell: ({ row }) =>
        row.original.taskType ? (
          <Badge variant="outline">{row.original.taskType.toUpperCase()}</Badge>
        ) : (
          "—"
        ),
    }),
    columnHelper.accessor("nim", {
      header: "NIM",
      meta: { className: "whitespace-nowrap" },
    }),
    columnHelper.accessor("role", {
      header: "Role",
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.role}</Badge>
      ),
    }),
    columnHelper.accessor("fileUrl", {
      header: "Lampiran",
      cell: ({ row }) =>
        row.original.fileUrl ? (
          <a
            href={row.original.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm underline underline-offset-4 hover:text-primary"
          >
            Lihat file
          </a>
        ) : (
          "—"
        ),
    }),
    columnHelper.accessor("createdAt", {
      header: "Dikumpulkan",
      meta: { className: "whitespace-nowrap" },
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    }),
    columnHelper.display({
      id: "actions",
      header: "Aksi",
      meta: { className: "text-right whitespace-nowrap" },
      cell: ({ row }) => (
        <>
          <Button asChild variant="ghost" size="sm">
            <Link href={ROUTES.submissionEdit(row.original.id)}>Ubah</Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() =>
              onDelete({
                id: row.original.id,
                courseCode: row.original.courseCode,
              })
            }
          >
            Hapus
          </Button>
        </>
      ),
    }),
  ]);
}
