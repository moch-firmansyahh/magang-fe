"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ROUTES } from "@/constant/routes";
import { useAuthToken, useLogin } from "@/hooks/api/use-auth";
import { getErrorMessage, getHonoValidationErrors } from "@/lib/errors";
import { loginSchema } from "@/lib/validations/auth";
import type { LoginInput } from "@/types/auth";

export function LoginForm() {
  const router = useRouter();
  const token = useAuthToken();
  const login = useLogin();

  useEffect(() => {
    if (token) {
      router.replace(ROUTES.submissions);
    }
  }, [token, router]);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      name: "",
      password: "",
    },
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    if (isSubmitting || login.isPending) return;
    try {
      const res = await login.mutateAsync(values);
      toast.success(res.message || "Login berhasil!");
      router.replace(ROUTES.submissions);
    } catch (error) {
      const serverErrors = getHonoValidationErrors(error);
      if (serverErrors?.akun?.[0]) {
        setError("root", { type: "server", message: serverErrors.akun[0] });
        return;
      }
      setError("root", {
        type: "server",
        message: getErrorMessage(error),
      });
    }
  });

  const busy = isSubmitting || login.isPending;

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>Masuk Akun</CardTitle>
        <CardDescription>
          Masuk menggunakan nama dan password terdaftar untuk mengumpulkan tugas.
        </CardDescription>
      </CardHeader>

      <Separator />

      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="login-name">Nama</FieldLabel>
              <Input
                id="login-name"
                autoComplete="username"
                placeholder="Masukkan nama lengkap"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                placeholder="Masukkan password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              <FieldError errors={[errors.password]} />
            </Field>

            {errors.root ? <FieldError errors={[errors.root]} /> : null}

            <Button type="submit" className="w-full" disabled={busy}>
              <LogIn className="size-4" />
              {busy ? "Memproses…" : "Masuk"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        <span>
          Belum punya akun?{" "}
          <Link
            href={ROUTES.register}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Daftar di sini
          </Link>
        </span>
      </CardFooter>
    </Card>
  );
}
