import LoginBranding from "@/features/auth/login-branding";
import LoginForm from "@/features/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Roasterly workforce account",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-2">
      <LoginForm />
      <LoginBranding />
    </main>
  );
}
