"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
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
import { ROUTES } from "@/constant/routes";
import { useAuthToken, useRegister } from "@/hooks/api/use-auth";
import { getErrorMessage, getHonoValidationErrors } from "@/lib/errors";
import { registerSchema } from "@/lib/validations/auth";
import type { RegisterFormValues, RegisterInput } from "@/types/auth";
import { USER_ROLES } from "@/types/submission";

export function RegisterForm() {
  const router = useRouter();
  const token = useAuthToken();
  const registerMutation = useRegister();

  useEffect(() => {
    if (token) {
      router.replace(ROUTES.submissions);
    }
  }, [token, router]);

  const form = useForm<RegisterFormValues, unknown, RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      nim: "",
      role: "mahasiswa",
      password: "",
    },
  });

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (parsed) => {
    if (isSubmitting || registerMutation.isPending) return;
    try {
      const res = await registerMutation.mutateAsync(parsed);
      toast.success(
        res.message || "Registrasi berhasil! Silakan masuk dengan akun Anda.",
      );
      router.replace(ROUTES.login);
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

  const busy = isSubmitting || registerMutation.isPending;

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>Daftar Akun</CardTitle>
        <CardDescription>
          Buat akun mahasiswa baru untuk mengakses pengumpulan tugas.
        </CardDescription>
      </CardHeader>

      <Separator />

      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="register-name">Nama</FieldLabel>
              <Input
                id="register-name"
                autoComplete="username"
                placeholder="Contoh: Firman Pratama"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldDescription>3–100 karakter (unik).</FieldDescription>
              <FieldError errors={[errors.name]} />
            </Field>

            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="register-email">Email</FieldLabel>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="Contoh: firman@kampus.ac.id"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <FieldError errors={[errors.email]} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.nim}>
                <FieldLabel htmlFor="register-nim">NIM</FieldLabel>
                <Input
                  id="register-nim"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="Contoh: 2024001"
                  aria-invalid={!!errors.nim}
                  {...register("nim")}
                />
                <FieldError errors={[errors.nim]} />
              </Field>

              <Field data-invalid={!!errors.role}>
                <FieldLabel htmlFor="register-role">Role</FieldLabel>
                <Controller
                  control={control}
                  name="role"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="register-role"
                        className="w-full"
                        aria-invalid={!!errors.role}
                      >
                        <SelectValue placeholder="Pilih role" />
                      </SelectTrigger>
                      <SelectContent>
                        {USER_ROLES.map((roleValue) => (
                          <SelectItem key={roleValue} value={roleValue}>
                            {roleValue}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.role]} />
              </Field>
            </div>

            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="register-password">Password</FieldLabel>
              <PasswordInput
                id="register-password"
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              <FieldDescription>8–100 karakter.</FieldDescription>
              <FieldError errors={[errors.password]} />
            </Field>

            {errors.root ? <FieldError errors={[errors.root]} /> : null}

            <Button type="submit" className="w-full" disabled={busy}>
              <UserPlus className="size-4" />
              {busy ? "Mendaftar…" : "Daftar"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        <span>
          Sudah punya akun?{" "}
          <Link
            href={ROUTES.login}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Masuk di sini
          </Link>
        </span>
      </CardFooter>
    </Card>
  );
}
