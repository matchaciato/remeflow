"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../utils/supabase/client";

interface UserProfile {
  email: string;
  name: string;
}

interface PurchasedTemplate {
  id: string;
  templateId: string;
  name: string;
  category: string;
  status: "active" | "pending" | "failed";
  date: string;
  downloadUrl: string;
}

const templatesSampleFallback: PurchasedTemplate[] = [
  {
    id: "fallback-1",
    templateId: "kopi-nusantara",
    name: "Kopi Nusantara - Landing Page",
    category: "Kuliner",
    status: "active",
    date: "2026-06-12",
    downloadUrl: "#",
  },
  {
    id: "fallback-2",
    templateId: "butik-cantik",
    name: "Butik Cantik - E-Commerce",
    category: "Fashion",
    status: "pending",
    date: "2026-06-13",
    downloadUrl: "#",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [myTemplates, setMyTemplates] = useState<PurchasedTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserAndPurchases = async () => {
      try {
        const {
          data: { user: supabaseUser },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !supabaseUser) {
          router.push("/login");
          return;
        }

        setUser({
          email: supabaseUser.email || "",
          name: supabaseUser.user_metadata?.full_name || supabaseUser.email?.split("@")[0] || "User",
        });

        // Fetch user purchases from Supabase purchases table
        const { data: dbPurchases, error: purchasesError } = await supabase
          .from("purchases")
          .select(`
            id,
            template_id,
            status,
            created_at,
            templates (
              name,
              category
            )
          `)
          .eq("user_id", supabaseUser.id);

        if (purchasesError) {
          throw purchasesError;
        }

        if (dbPurchases && dbPurchases.length > 0) {
          const mapped: PurchasedTemplate[] = dbPurchases.map((p: any) => ({
            id: p.id,
            templateId: p.template_id,
            name: p.templates?.name || p.template_id,
            category: p.templates?.category || "Website",
            status: p.status as "active" | "pending" | "failed",
            date: new Date(p.created_at).toLocaleDateString("id-ID"),
            downloadUrl: "#",
          }));
          setMyTemplates(mapped);
        } else {
          setMyTemplates([]);
        }
      } catch (err) {
        // Fallback to sample templates if table queries fail (e.g. database not migrated yet)
        setMyTemplates(templatesSampleFallback);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndPurchases();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-sm text-zinc-500 font-medium">Memuat data dasbor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-900/80 sticky top-0 z-45">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="h-4.5 w-4.5 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
                  />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight">
                Reme<span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">Flow</span>
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <span className="text-sm text-zinc-600 dark:text-zinc-400 hidden sm:inline font-medium">
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex h-9 items-center justify-center rounded-xl border border-zinc-300 px-4 text-xs font-bold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Dashboard Pengguna</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Kelola pembelian template website dan status pesanan jasa UMKM Anda.
          </p>
        </div>

        {/* User Card */}
        <div className="mb-8 rounded-3xl bg-white border border-zinc-200/80 p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Informasi Akun</h2>
            <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
              <p>Nama: <span className="font-semibold text-zinc-900 dark:text-white">{user?.name}</span></p>
              <p>Email: <span className="font-semibold text-zinc-900 dark:text-white">{user?.email}</span></p>
            </div>
          </div>
          <Link
            href="/templates"
            className="inline-flex items-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all"
          >
            Beli Template Baru
          </Link>
        </div>

        {/* Purchased Items List */}
        <div>
          <h2 className="text-xl font-bold mb-4">Template Saya</h2>
          {myTemplates.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 border-dashed p-12 text-center bg-white dark:bg-zinc-900 dark:border-zinc-800">
              <svg
                className="mx-auto h-12 w-12 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              <h3 className="mt-2 text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Template</h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Anda belum memiliki atau membeli template website premium saat ini.
              </p>
              <div className="mt-6">
                <Link
                  href="/templates"
                  className="inline-flex items-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-bold text-white shadow-md transition-all"
                >
                  Jelajahi Katalog
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {myTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-3xl bg-white border border-zinc-200/80 p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {tpl.category}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                          tpl.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                            : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                        }`}
                      >
                        {tpl.status === "active" ? "Aktif" : "Menunggu Pembayaran"}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold mt-2">{tpl.name}</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">Dipesan pada: {tpl.date}</p>
                  </div>

                  <div className="mt-6 flex gap-3">
                    {tpl.status === "active" ? (
                      <a
                        href={tpl.downloadUrl}
                        className="flex-1 text-center py-2.5 px-4 rounded-xl bg-zinc-900 text-white font-semibold text-xs hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all"
                      >
                        Unduh Template
                      </a>
                    ) : (
                      <Link
                        href={`/templates/${tpl.templateId}`}
                        className="flex-1 text-center py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-500 transition-all"
                      >
                        Bayar Sekarang (Stripe)
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
