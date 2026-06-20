"use client";

import React, { useState } from "react";
import Link from "next/link";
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

interface FormField {
  id: string;
  name: string;
  type: string;
  label: string;
  placeholder: string;
  required: boolean;
}

interface NavLink {
  href: string;
  text: string;
}

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const formFields: FormField[] = [
    {
      id: "email",
      name: "email",
      type: "email",
      label: "Alamat Email",
      placeholder: "nama@umkm.com",
      required: true,
    },
  ];

  const navigationLinks: NavLink[] = [
    { href: "/login", text: "Kembali ke Halaman Masuk" },
    { href: "/register", text: "Belum punya akun? Daftar Sekarang" },
  ];

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const redirectToUrl = `${window.location.origin}/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        { redirectTo: redirectToUrl }
      );

      if (resetError) throw resetError;

      setSuccess(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage || "Gagal mengirim email pemulihan sandi.");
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
              <CardTitle className="text-xl text-emerald-650 dark:text-emerald-400">Email Dikirim</CardTitle>
              <CardDescription>
                Tautan pemulihan kata sandi telah dikirim ke alamat email Anda. Silakan periksa kotak masuk dan ikuti petunjuknya.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {navigationLinks.slice(0, 1).map((link, idx) => (
                <Button key={idx} asChild className="w-full">
                  <Link href={link.href}>{link.text}</Link>
                </Button>
              ))}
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
            <CardTitle className="text-xl">Lupa Kata Sandi</CardTitle>
            <CardDescription>
              Masukkan alamat email terdaftar Anda untuk menerima tautan pemulihan kata sandi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleResetPassword}>
              <FieldGroup>
                {formFields.map((field) => (
                  <Field key={field.id}>
                    <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
                    <Input
                      id={field.id}
                      name={field.name}
                      type={field.type}
                      required={field.required}
                      placeholder={field.placeholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>
                ))}
                <Field>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Mengirim..." : "Kirim Tautan Pemulihan"}
                  </Button>
                  <div className="flex flex-col gap-2 mt-2">
                    {navigationLinks.map((link, idx) => (
                      <FieldDescription key={idx} className="text-center">
                        <Link href={link.href}>{link.text}</Link>
                      </FieldDescription>
                    ))}
                  </div>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
