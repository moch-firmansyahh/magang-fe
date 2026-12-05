"use client";

import { RotateCcw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_LIMIT, DEFAULT_PAGE } from "@/constant/pagination";
import { ROUTES } from "@/constant/routes";
import { useGetListSubmissions } from "@/hooks/api/use-submissions";
import { getErrorMessage } from "@/lib/errors";
import { parseSubmissionSearchParams } from "@/lib/validations/submission";
import {
  COURSE_CODES,
  TASK_TYPES,
  type CourseCode,
  type Submission,
  type SubmissionFilter,
  type TaskType,
} from "@/types/submission";
import { DeleteSubmissionDialog } from "./delete-submission-dialog";
import { getSubmissionColumns } from "./submission-columns";

const ALL_FILTER_VALUE = "__all__";

function buildSubmissionsHref(filters: SubmissionFilter): string {
  const params = new URLSearchParams();
  if (filters.page > DEFAULT_PAGE) params.set("page", String(filters.page));
  if (filters.limit !== DEFAULT_LIMIT) {
    params.set("limit", String(filters.limit));
  }
  if (filters.courseCode) params.set("courseCode", filters.courseCode);
  if (filters.taskType) params.set("taskType", filters.taskType);

  const query = params.toString();
  return query ? `${ROUTES.submissions}?${query}` : ROUTES.submissions;
}

export function SubmissionList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseSubmissionSearchParams(searchParams),
    [searchParams],
  );

  const { data, error, isPending, isError, isFetching, refetch } =
    useGetListSubmissions(filters);

  const [toDelete, setToDelete] = useState<Pick<
    Submission,
    "id" | "courseCode"
  > | null>(null);

  const columns = useMemo(
    () => getSubmissionColumns({ onDelete: setToDelete }),
    [],
  );

  function updateFilter(patch: Partial<SubmissionFilter>) {
    const next: SubmissionFilter = {
      ...filters,
      ...patch,
      page: DEFAULT_PAGE,
    };
    router.replace(buildSubmissionsHref(next), { scroll: false });
  }

  function resetFilters() {
    router.replace(ROUTES.submissions, { scroll: false });
  }

  const hasActiveFilter = Boolean(filters.courseCode || filters.taskType);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Daftar Pengumpulan Tugas
          </h2>
          {data ? (
            <p className="text-sm text-muted-foreground">
              {data.meta.totalData} tugas ditemukan
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.courseCode ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              updateFilter({
                courseCode:
                  value === ALL_FILTER_VALUE
                    ? undefined
                    : (value as CourseCode),
              })
            }
          >
            <SelectTrigger className="w-44" aria-label="Filter mata kuliah">
              <SelectValue placeholder="Semua mata kuliah" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER_VALUE}>
                Semua mata kuliah
              </SelectItem>
              {COURSE_CODES.map((code) => (
                <SelectItem key={code} value={code}>
                  {code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.taskType ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              updateFilter({
                taskType:
                  value === ALL_FILTER_VALUE ? undefined : (value as TaskType),
              })
            }
          >
            <SelectTrigger className="w-40" aria-label="Filter jenis tugas">
              <SelectValue placeholder="Semua jenis tugas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER_VALUE}>
                Semua jenis tugas
              </SelectItem>
              {TASK_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilter ? (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              <RotateCcw className="size-3.5" />
              Reset filter
            </Button>
          ) : null}
        </div>
      </div>

      {isPending ? (
        <div
          className="space-y-2"
          aria-busy="true"
          aria-label="Memuat daftar tugas"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : isError && !data ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilter
              ? "Tidak ada tugas yang cocok dengan filter"
              : "Belum ada pengumpulan tugas"
          }
          description={
            hasActiveFilter
              ? "Coba ubah atau reset filter mata kuliah dan jenis tugas."
              : "Kumpulkan tugas pertama melalui form di atas."
          }
          action={
            hasActiveFilter ? (
              <Button variant="outline" onClick={resetFilters}>
                Reset filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data.data}
            getRowId={(row) => String(row.id)}
            className={isFetching ? "opacity-70 transition-opacity" : undefined}
          />

          <PaginationControls
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            hrefForPage={(nextPage) =>
              buildSubmissionsHref({ ...filters, page: nextPage })
            }
          />
        </>
      )}

      <DeleteSubmissionDialog
        submission={toDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
