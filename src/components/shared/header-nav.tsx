"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constant/routes";
import { useLogout, useMe } from "@/hooks/api/use-auth";

export function HeaderNav() {
  const { data: user, hasToken, isPending } = useMe();
  const logout = useLogout();

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex items-center gap-3 text-sm"
    >
      {hasToken ? (
        <>
          <Link
            href={ROUTES.submissions}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Pengumpulan Tugas
          </Link>
          {isPending ? (
            <span className="text-xs text-muted-foreground">Memuat akun…</span>
          ) : user ? (
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {user.name} · NIM {user.nim}
            </Badge>
          ) : null}
          <Button type="button" variant="ghost" size="sm" onClick={logout}>
            <LogOut className="size-4" />
            Keluar
          </Button>
        </>
      ) : (
        <>
          <Link
            href={ROUTES.login}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Masuk
          </Link>
          <Button asChild size="sm">
            <Link href={ROUTES.register}>Daftar</Link>
          </Button>
        </>
      )}
    </nav>
  );
}
