"use client";
import Link from "next/link";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "next-auth/react";
import { Eye, EyeOff } from "lucide-react";
import AuthFlow from "@/components/auth/AuthFlow";
import Logo from "@/components/shared/Logo";

type AuthMode = "login" | "signup";

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const isLogin = mode === "login";
  const [forgetPassword, setForgetPassword] = useState(false);
  const [resetPending, setResetPending] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (resetPending) return;
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setResetPending(true);
    setResetMessage("");
    setResetError("");
    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setResetError(
          data.error || "Unable to send a reset link. Please try again.",
        );
      } else {
        setResetMessage(data.message);
      }
    } catch {
      setResetError("Unable to send a reset link. Please try again.");
    } finally {
      setResetPending(false);
    }
  };
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      if (isLogin) {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (!result || !result.ok || result.error) {
          alert("Login failed. Check your email and password.");
          return;
        }

        router.push("/dashboard");
        router.refresh();
        return;
      }

      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Signup failed");
        return;
      }

      router.push("/login");
    } catch {
      alert("Request failed. Please try again.");
    }
  };

  return (
    <main className="h-svh overflow-hidden bg-white">
      <div className="grid h-svh grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:grid-rows-none">
        <section className="flex min-h-0 items-center justify-center overflow-hidden px-4 py-3 sm:px-5">
          <div className={`ss-card w-full max-w-md ${isLogin ? "p-6" : "p-5"}`}>
            <div className="w-full">
              <Logo size="lg" className={isLogin ? "mb-5" : "mb-3"} />

              <div className={isLogin ? "mb-5" : "mb-3"}>
                <p className="ss-mono text-[11px] tracking-[0.14em] text-[#ff4017] uppercase">
                  {forgetPassword
                    ? "[ reset access ]"
                    : isLogin
                      ? "[ session start ]"
                      : "[ new workspace ]"}
                </p>
                <h1
                  className={`ss-display mt-2 text-[#18181b] ${isLogin ? "text-3xl" : "text-[1.7rem] leading-tight"}`}
                >
                  {forgetPassword
                    ? "Reset your password"
                    : isLogin
                      ? "Log in to review release intelligence"
                      : "Create your workspace"}
                </h1>
                <p
                  className={`mt-1.5 text-sm leading-5 text-[#71717a] ${isLogin ? "" : "[@media(max-height:720px)_and_(max-width:1023px)]:hidden"}`}
                >
                  {forgetPassword
                    ? "Enter your email and we’ll send you a link to choose a new password."
                    : isLogin
                      ? "Sign in to review connected repositories, pull requests, and release intelligence reports."
                      : "Create an account, connect GitHub, and start analysing pull requests before they ship."}
                </p>
              </div>

              {forgetPassword ? (
                <div>
                  <form
                    onSubmit={handleForgotPassword}
                    aria-busy={resetPending}
                  >
                    <div className="flex flex-col gap-1">
                      <label htmlFor="Email">Email address</label>
                      <Input
                        type="email"
                        id="Email"
                        name="email"
                        autoComplete="email"
                        maxLength={254}
                        placeholder="you@example.com"
                        className="ss-input"
                        required
                      />
                    </div>
                    {resetMessage && (
                      <p
                        role="status"
                        className="mt-3 text-sm text-[var(--ss-safe)]"
                      >
                        {resetMessage}
                      </p>
                    )}
                    {resetError && (
                      <p
                        role="alert"
                        className="mt-3 text-sm text-[var(--ss-fail)]"
                      >
                        {resetError}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        type="submit"
                        disabled={resetPending}
                        className="ss-btn ss-btn-dark cursor-pointer"
                      >
                        {resetPending ? "Sending…" : "Send reset link"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setForgetPassword(false);
                          setResetMessage("");
                          setResetError("");
                        }}
                        className="ss-btn ss-btn-ghost cursor-pointer"
                      >
                        Back to login
                      </Button>
                    </div>
                  </form>
                </div>
              ) : (
                <div>
                  <form
                    onSubmit={handleSubmit}
                    className={isLogin ? "space-y-4" : "space-y-3"}
                  >
                    {!isLogin && (
                      <div className="space-y-1.5">
                        <Label htmlFor="name">Full name</Label>
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder="Your name"
                          required
                          className="ss-input"
                        />
                      </div>
                    )}

                    <div className={isLogin ? "space-y-2" : "space-y-1.5"}>
                      <Label htmlFor="email">Email address</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        required
                        className="ss-input"
                      />
                    </div>

                    <div className={isLogin ? "space-y-2" : "space-y-1.5"}>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                        {isLogin && (
                          <Button
                            type="button"
                            onClick={() => {
                              setForgetPassword(true);
                            }}
                            className="h-auto cursor-pointer bg-transparent px-0 text-xs font-medium text-[var(--ss-ink)] underline hover:bg-transparent"
                          >
                            Forgot password?
                          </Button>
                        )}
                      </div>
                      <div className="relative">
                        <Input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete={
                            isLogin ? "current-password" : "new-password"
                          }
                          placeholder={
                            isLogin
                              ? "Enter your password"
                              : "At least 8 characters"
                          }
                          minLength={isLogin ? undefined : 8}
                          required
                          className="ss-input pr-12"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          aria-controls="password"
                          className="absolute inset-y-0 right-0 z-10 flex w-12 cursor-pointer items-center justify-center text-[#71717a] hover:text-[#18181b] focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                          {showPassword ? (
                            <EyeOff size={20} aria-hidden="true" />
                          ) : (
                            <Eye size={20} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="ss-btn ss-btn-dark w-full cursor-pointer"
                    >
                      {isLogin ? "Log in" : "Create account"}
                    </Button>
                  </form>

                  <p
                    className={`text-center text-sm text-[#71717a] ${isLogin ? "mt-4" : "mt-3"}`}
                  >
                    {isLogin ? "New to ShipSafer?" : "Already have an account?"}{" "}
                    <Link
                      href={isLogin ? "/signup" : "/login"}
                      className="font-medium text-[#18181b] hover:underline"
                    >
                      {isLogin ? "Create an account" : "Log in"}
                    </Link>
                  </p>
                  {!isLogin && (
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          signIn("google", {
                            callbackUrl: "/dashboard",
                          })
                        }
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[rgba(24,24,27,0.1)] bg-[#f4f4f5] px-3 py-1.5 text-sm font-medium transition hover:bg-[#ececee]"
                      >
                        <span className="text-base font-bold">G</span>
                        Google
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          signIn("github", {
                            callbackUrl: "/dashboard",
                          })
                        }
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[rgba(24,24,27,0.1)] bg-[#f4f4f5] px-3 py-1.5 text-sm font-medium transition hover:bg-[#ececee]"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                        GitHub
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
        <aside className="h-[132px] min-h-0 lg:h-full">
          <AuthFlow />
        </aside>
      </div>
    </main>
  );
}
