"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter(); // this router is used to navigate in between pages
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.replace("/admin/dashboard");
    // Express.js authentication will be connected later.
  }
  return (
    <section className="flex min-h-dvh flex-col px-6 py-8 sm:px-12 xl:px-20">
      {/* Logo Section */}
      <Link href="/login" className="flex w-fit items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-white">
          <CalendarCheck className="size-6" />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight">roasterly.</h2>

          <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            Workforce Management
          </p>
        </div>
      </Link>

      {/* Main Login Forn  */}
      <div className="flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-md">
          {/* Heading */}
          {/* Heading */}
          <div className="mb-9 space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-foreground">
              Welcome back
            </h1>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Enter your credentials to access your workforce account.
            </p>
          </div>
          <form method="post" onSubmit={handleSubmit} className="space-y-6">
            {/* Email field */}
            <div className="space-y-2.5">
              <Label htmlFor="email">Email address</Label>

              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="username"
                  required
                  className="h-13 rounded-lg border-border bg-card pl-11 text-sm"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-2.5">
              <Label htmlFor="password">Password</Label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-13 rounded-lg border-border bg-card pl-11 pr-12 text-sm"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label
                htmlFor="remember"
                className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground"
              >
                <input
                  id="remember"
                  type="checkbox"
                  className="size-4 rounded accent-primary"
                />
                Remember me
              </label>

              <Link
                href="/forgot-password"
                className="text-sm font-medium text-primary transition-colors hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Sign in button */}
            <Button
              type="submit"
              className="h-13 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90"
            >
              Sign in
              <ArrowRight className="ml-2 size-4" />
            </Button>

            {/* Temporary frontend message */}
            {message && (
              <p
                role="status"
                className="rounded-lg border border-border bg-muted p-4 text-sm text-muted-foreground"
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
