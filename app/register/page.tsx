"use client"

import { SignupForm } from "@/components/signup-form"
import { AppLogo } from "@/components/app-logo"
import Link from "next/dist/client/link"

export default function SignupPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex items-center gap-x-2 font-medium w-max mx-auto">
          <AppLogo className="size-6" />
          <p className="text-lg font-medium">RemeFlow</p>
        </Link>
        <SignupForm />
      </div>
    </div>
  )
}
