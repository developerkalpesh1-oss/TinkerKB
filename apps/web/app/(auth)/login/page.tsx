"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { api, ApiError } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { PRODUCT_NAME } from "@/lib/branding";
import { ThemeToggle } from "@/components/features/theme-toggle";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { AuthStatus } from "@/lib/types";

export default function LaunchPage() {
  const t = useTranslations("Login");
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [authStatus, setAuthStatus] = React.useState<AuthStatus | null>(null);
  const [statusError, setStatusError] = React.useState<string | null>(null);
  const [statusLoading, setStatusLoading] = React.useState(true);
  const [loading, setLoading] = React.useState(false);

  const loadAuthStatus = React.useCallback(async () => {
    setStatusLoading(true);
    setStatusError(null);
    setAuthStatus(null);
    try {
      setAuthStatus(await api.authStatus());
    } catch (error) {
      setStatusError(error instanceof ApiError ? error.message : t("statusFailed"));
    } finally {
      setStatusLoading(false);
    }
  }, [t]);

  React.useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!authStatus) return;
    const nextName = name.trim();
    const nextEmail = email.trim();
    if (authStatus.mode === "local" && !nextName) return;
    if (authStatus.mode === "password" && (!nextEmail || !password)) return;
    setLoading(true);
    try {
      const response = authStatus.registration_required
        ? await api.register({ name: nextName, email: nextEmail, password })
        : authStatus.mode === "password"
          ? await api.login({ email: nextEmail, password })
          : await api.login({ name: nextName });
      setToken(response.access_token);
      toast.success(t("welcome", { name: response.user.name }));
      router.replace("/chat");
    } catch (error) {
      const message = error instanceof ApiError ? error.message : t("failed");
      toast.error(message);
      setLoading(false);
    }
  }

  return (
    <main className="bg-space-field relative flex min-h-[100svh] w-full flex-col px-5 py-5 sm:px-9 sm:py-7">
      <header className="relative z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5" aria-label={PRODUCT_NAME}>
          <span className="relative flex size-10 shrink-0 items-center justify-center">
            <span aria-hidden className="absolute inset-0 rounded-[22%] bg-[hsl(var(--tk-violet)/0.35)] blur-md" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sag-icon.png"
              alt=""
              width={40}
              height={40}
              className="relative size-10 rounded-[22%] object-contain shadow-soft"
            />
          </span>
          <span className="font-display text-sm font-semibold tracking-tight">{PRODUCT_NAME}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <a
            href="https://www.kalpeshmhase.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E5E7EB] bg-card/80 px-3.5 text-xs font-medium text-muted-foreground shadow-soft outline-none backdrop-blur-md transition-colors hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring dark:border-border"
          >
            <Sparkles className="size-3.5 text-primary" />
            <span>Tinkerism</span>
          </a>
        </div>
      </header>

      <section className="relative z-20 flex flex-1 items-center justify-center py-8 sm:py-10">
        <div className="w-full max-w-[400px] animate-fade-in text-center">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-secondary/80 px-3 py-1 text-[11px] font-medium text-secondary-foreground shadow-soft dark:border-border">
            <Sparkles className="size-3 text-primary" />
            {PRODUCT_NAME}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("hero")}
          </h1>

          <form
            onSubmit={onSubmit}
            className="mt-7 flex flex-col gap-4 rounded-2xl border border-[#E5E7EB] bg-card/95 p-6 text-left shadow-lift backdrop-blur-xl dark:border-border"
          >
            {!authStatus ? (
              <div className="flex flex-col items-center gap-3 py-4 text-center text-sm text-muted-foreground">
                {statusLoading ? <Spinner /> : null}
                <p>{statusError ?? t("loading")}</p>
              </div>
            ) : authStatus.mode === "local" ? (
              <Field>
                <FieldLabel htmlFor="name">{t("nameLabel")}</FieldLabel>
                <Input
                  id="name"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t("namePlaceholder")}
                  autoComplete="name"
                  autoFocus
                />
              </Field>
            ) : (
              <>
                {authStatus.registration_required ? (
                  <Field>
                    <FieldLabel htmlFor="name">{t("nameLabel")}</FieldLabel>
                    <Input
                      id="name"
                      maxLength={120}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={t("namePlaceholder")}
                      autoComplete="name"
                    />
                  </Field>
                ) : null}
                <Field>
                  <FieldLabel htmlFor="email">{t("emailLabel")}</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    required
                    maxLength={255}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("emailPlaceholder")}
                    autoComplete="email"
                    autoFocus
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="password">{t("passwordLabel")}</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={authStatus.registration_required ? 8 : undefined}
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={t("passwordPlaceholder")}
                    autoComplete={authStatus.registration_required ? "new-password" : "current-password"}
                  />
                </Field>
              </>
            )}
            {statusError ? (
              <Button type="button" variant="outline" onClick={() => void loadAuthStatus()}>
                {t("retry")}
              </Button>
            ) : null}
            <Button
              type="submit"
              size="lg"
              disabled={
                loading ||
                !authStatus ||
                (authStatus.mode === "local" ? !name.trim() : !email.trim() || !password)
              }
              className="mt-1 w-full bg-tk-gradient shadow-soft hover:shadow-lift"
            >
              {loading ? <Spinner /> : <ArrowRight className="size-4" />}
              {loading
                ? t("submitting")
                : authStatus?.registration_required
                  ? t("register")
                  : t("submit")}
            </Button>
          </form>
        </div>
      </section>
      <footer className="relative z-20 pb-1 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Tinkerism · {PRODUCT_NAME}
      </footer>
    </main>
  );
}
