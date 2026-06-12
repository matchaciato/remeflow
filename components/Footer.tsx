import React from "react";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          {/* Logo & Description */}
          <div className="space-y-6 xl:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="h-5 w-5 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
                  />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Reme<span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">Flow</span>
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Solusi pembuatan website premium untuk UMKM Indonesia. Cepat, aman, teroptimasi SEO, dan siap menerima pembayaran online via Stripe.
            </p>
            <div className="flex space-x-6">
              {/* Socials / Dummies */}
              <a href="#" className="text-zinc-400 hover:text-indigo-600 dark:hover:text-zinc-200">
                <span className="sr-only">Facebook</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                </svg>
              </a>
              <a href="#" className="text-zinc-400 hover:text-indigo-600 dark:hover:text-zinc-200">
                <span className="sr-only">Instagram</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.008 3.792.052 1.03.048 1.93.203 2.632.477a4.747 4.747 0 011.664 1.088 4.75 4.75 0 011.088 1.664c.274.702.43 1.602.477 2.632.044 1.01.052 1.362.052 3.792s-.008 2.783-.052 3.791c-.047 1.03-.203 1.93-.477 2.633a4.747 4.747 0 01-1.088 1.664 4.75 4.75 0 01-1.664 1.088c-.702.274-1.602.43-2.632.477-1.008.044-1.361.052-3.792.052s-2.784-.008-3.792-.052c-1.03-.047-1.93-.203-2.631-.477a4.748 4.748 0 01-1.664-1.088 4.75 4.75 0 01-1.088-1.664c-.274-.702-.43-1.603-.477-2.633C2.007 14.817 2 14.464 2 12.315s.008-2.784.052-3.792c.047-1.03.203-1.93.477-2.632A4.748 4.748 0 013.617 4.75a4.75 4.75 0 011.664-1.088c.702-.274 1.602-.43 2.632-.477C8.82 2.01 9.172 2 11.315 2h1c.015 0 .015.015.015.015zm-.315 1.885c-2.385 0-2.678.008-3.62.051-.89.04-1.374.19-1.696.315a3.266 3.266 0 00-1.185.77 3.268 3.268 0 00-.77 1.185c-.124.32-.274.805-.315 1.696-.043.942-.05 1.235-.05 3.62s.007 2.678.05 3.62c.04.89.19 1.374.315 1.696.182.478.43.9.77 1.242.342.342.764.59 1.242.77.32.124.805.274 1.696.315.942.043 1.235.05 3.62.05s2.678-.007 3.62-.05c.89-.04 1.374-.19 1.696-.315a3.267 3.267 0 001.185-.77c.342-.342.59-.764.77-1.242.124-.32.274-.805.315-1.696.043-.942.05-1.235.05-3.62s-.007-2.678-.05-3.62c-.04-.89-.19-1.374-.315-1.696a3.268 3.268 0 00-.77-1.185 3.266 3.266 0 00-1.185-.77c-.32-.124-.805-.274-1.696-.315-.942-.043-1.235-.05-3.62-.05zM12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" clipRule="evenodd" />
                </svg>
              </a>
              <a href="#" className="text-zinc-400 hover:text-indigo-600 dark:hover:text-zinc-200">
                <span className="sr-only">Twitter</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
            </div>
          </div>

          {/* Links & Submenus */}
          <div className="mt-12 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Layanan</h3>
                <ul role="list" className="mt-4 space-y-3">
                  <li>
                    <a href="#harga" className="text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-zinc-50">
                      Jasa Pembuatan Landing Page
                    </a>
                  </li>
                  <li>
                    <a href="#harga" className="text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-zinc-50">
                      Jasa Website Company Profile
                    </a>
                  </li>
                  <li>
                    <a href="#harga" className="text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-zinc-50">
                      Website E-Commerce (Toko Online)
                    </a>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Integrasi & Teknologi</h3>
                <ul role="list" className="mt-4 space-y-3">
                  <li>
                    <span className="text-sm text-zinc-500 dark:text-zinc-500">Next.js & React</span>
                  </li>
                  <li>
                    <span className="text-sm text-zinc-500 dark:text-zinc-500">Supabase DB & Storage</span>
                  </li>
                  <li>
                    <span className="text-sm text-zinc-500 dark:text-zinc-500">Stripe Payment Gateway</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Bantuan</h3>
                <ul role="list" className="mt-4 space-y-3">
                  <li>
                    <a href="#faq" className="text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-zinc-50">
                      FAQ
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-zinc-50">
                      Hubungi Kami
                    </a>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Sponsor & Partner</h3>
                <div className="mt-4 flex flex-wrap gap-4 items-center opacity-60 dark:opacity-40">
                  {/* Minified badges */}
                  <span className="text-xs font-bold border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400">Next.js</span>
                  <span className="text-xs font-bold border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400">Supabase</span>
                  <span className="text-xs font-bold border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400">Stripe</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            &copy; {new Date().getFullYear()} RemeFlow. All rights reserved.
          </p>
          <div className="flex space-x-6 text-xs text-zinc-500 dark:text-zinc-400">
            <a href="#" className="hover:text-indigo-600">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
