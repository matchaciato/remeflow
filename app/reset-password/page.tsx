"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { AppLogo } from "@/components/app-logo";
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
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface ResetFormField {
  id: string;
  name: string;
  type: string;
  label: string;
  required: boolean;
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const resetFormFields: ResetFormField[] = [
    {
      id: "password",
      name: "password",
      type: "password",
      label: "Kata Sandi Baru",
      required: true,
    },
    {
      id: "confirmPassword",
      name: "confirmPassword",
      type: "password",
      label: "Konfirmasi Kata Sandi Baru",
      required: true,
    },
  ];

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("Kata sandi dan konfirmasi kata sandi tidak cocok.");
      setLoading(false);
      return;
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) throw updateError;

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 3050);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage || "Gagal memperbarui kata sandi.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 md:p-10 bg-zinc-50 dark:bg-zinc-950">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <Link href="/" className="flex items-center gap-x-2 font-medium w-max mx-auto">
            <AppLogo className="size-6" />
            <p className="text-lg font-medium">RemeFlow</p>
          </Link>
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-xl text-emerald-650 dark:text-emerald-400">Kata Sandi Diperbarui</CardTitle>
              <CardDescription>
                Kata sandi Anda berhasil diperbarui. Anda akan diarahkan kembali ke halaman masuk dalam beberapa detik.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Button asChild className="w-full">
                <Link href="/login">Masuk Sekarang</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 md:p-10 bg-zinc-50 dark:bg-zinc-950">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex items-center gap-x-2 font-medium w-max mx-auto">
          <AppLogo className="size-6" />
          <p className="text-lg font-medium">RemeFlow</p>
        </Link>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Setel Ulang Kata Sandi</CardTitle>
            <CardDescription>
              Masukkan kata sandi baru Anda di bawah ini untuk memulihkan akun Anda.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleUpdatePassword}>
              <FieldGroup>
                {resetFormFields.map((field) => (
                  <Field key={field.id}>
                    <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
                    <Input
                      id={field.id}
                      name={field.name}
                      type={field.type}
                      required={field.required}
                      value={field.id === "password" ? password : confirmPassword}
                      onChange={(e) =>
                        field.id === "password"
                          ? setPassword(e.target.value)
                          : setConfirmPassword(e.target.value)
                      }
                    />
                  </Field>
                ))}
                <Field>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Menyimpan..." : "Perbarui Kata Sandi"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
