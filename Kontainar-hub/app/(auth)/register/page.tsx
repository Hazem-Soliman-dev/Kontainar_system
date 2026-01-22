"use client";

import { ChangeEvent, FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2, Mail, Lock, User, Phone, Building2, Briefcase } from "lucide-react";

import { useAuthStore } from "../../../lib/store/auth-store";
import { Breadcrumb } from "../../../components/ui/breadcrumb";
import type { AuthSuccessBody } from "../../../lib/auth-response";
import { cn } from "@/lib/utils";
import { useLanguage } from "../../../components/providers/language-provider";
import { MotionWrapper } from "../../../components/ui/motion-wrapper";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: "supplier" | "trader";
  businessName: string;
  businessType: string;
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterPageContent />
    </Suspense>
  );
}

function RegisterFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
      <div className="w-full max-w-xl space-y-8 rounded-3xl bg-white dark:bg-neutral-900 p-8 shadow-lg">
        <div className="h-8 w-1/2 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800 mx-auto" />
        <div className="space-y-4">
          <div className="h-32 rounded-xl bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-32 rounded-xl bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-12 rounded-xl bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

const initialState: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  role: "supplier",
  businessName: "",
  businessType: "",
};

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [formState, setFormState] = useState<FormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange =
    (field: keyof FormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setFormState((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message ?? "Unable to register.");
      }

      const { user, token, subscription, dashboardPath } =
        data as AuthSuccessBody;
      setAuth({ user, token, subscription, dashboardPath });

      // Give persist middleware time to save to localStorage before redirect
      await new Promise((resolve) => setTimeout(resolve, 100));

      const redirect = searchParams.get("redirect");
      router.push(redirect ?? dashboardPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-neutral-900 flex flex-col relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -right-[10%] -top-[10%] h-[600px] w-[600px] rounded-full bg-primary-500/10 blur-[120px]" />
        <div className="absolute -left-[10%] bottom-[10%] h-[600px] w-[600px] rounded-full bg-secondary-500/10 blur-[120px]" />
      </div>

      <div className="w-full max-w-7xl mx-auto px-6 pt-8 z-10">
        <Breadcrumb />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8 z-10">
        <MotionWrapper variant="scale-up" delay={0.1} className="w-full max-w-xl">
          <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/80 backdrop-blur-xl p-8 shadow-strong">

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={t("auth.register.firstName")}
                  value={formState.firstName}
                  onChange={handleChange("firstName")}
                  placeholder="John"
                  required
                  icon={User}
                />
                <Input
                  label={t("auth.register.lastName")}
                  value={formState.lastName}
                  onChange={handleChange("lastName")}
                  placeholder="Doe"
                  required
                  icon={User}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={t("common.email")}
                  type="email"
                  value={formState.email}
                  onChange={handleChange("email")}
                  placeholder="john@example.com"
                  required
                  icon={Mail}
                />
                <Input
                  label={t("auth.register.phone")}
                  value={formState.phone}
                  onChange={handleChange("phone")}
                  placeholder="+1234567890"
                  required
                  icon={Phone}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={t("common.password")}
                  type="password"
                  value={formState.password}
                  onChange={handleChange("password")}
                  placeholder="••••••••"
                  required
                  icon={Lock}
                />
                <Input
                  label={t("auth.register.confirmPassword")}
                  type="password"
                  value={formState.confirmPassword}
                  onChange={handleChange("confirmPassword")}
                  placeholder="••••••••"
                  required
                  icon={Lock}
                />
              </div>

              <Select
                label={t("auth.register.iWantTo")}
                value={formState.role}
                onChange={handleChange("role")}
                options={[
                  { value: "supplier", label: t("auth.register.sellProducts") },
                  { value: "trader", label: t("auth.register.buyProducts") },
                ]}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={t("auth.register.businessName")}
                  value={formState.businessName}
                  onChange={handleChange("businessName")}
                  required
                  icon={Building2}
                />
                <Input
                  label={t("auth.register.businessType")}
                  value={formState.businessType}
                  onChange={handleChange("businessType")}
                  required
                  icon={Briefcase}
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-100 dark:bg-red-900/20 px-4 py-3 text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/30">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 dark:bg-blue-500 px-4 py-3 text-sm font-semibold text-neutral-100 dark:text-neutral-900 shadow-lg shadow-primary-500/20 transition-all hover:bg-blue-500 hover:shadow-primary-500/30 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("auth.register.creatingAccount")}
                  </>
                ) : (
                  <>
                    {t("auth.register.register")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 text-center">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {t("auth.register.alreadyHaveAccount")}{" "}
                <Link
                  href="/login"
                  className="font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-500 transition-colors"
                >
                  {t("auth.register.signIn")}
                </Link>
              </p>
            </div>
          </div>
        </MotionWrapper>
      </div>
    </div>
  );
}

type InputProps = {
  label: string;
  type?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  placeholder?: string;
  icon?: any;
};

function Input({
  label,
  type = "text",
  value,
  onChange,
  required,
  placeholder,
  icon: Icon,
}: InputProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-neutral-900 dark:text-neutral-100 uppercase tracking-wide ml-1">
        {label}
      </label>
      <div className="relative group">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 dark:text-neutral-400 group-focus-within:text-blue-500 transition-colors">
            <Icon className="h-4 w-4" />
          </div>
        )}
        <input
          className={cn(
            "w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/50 px-4 py-3 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none",
            Icon && "pl-10"
          )}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

type SelectProps = {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  options: Array<{ value: string; label: string }>;
};

function Select({ label, value, onChange, options }: SelectProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-neutral-900 dark:text-neutral-100 uppercase tracking-wide ml-1">
        {label}
      </label>
      <div className="relative">
        <select
          className="w-full appearance-none rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/50 px-4 py-3 text-sm text-neutral-900 dark:text-neutral-100 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
          value={value}
          onChange={onChange}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-600 dark:text-neutral-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </div>
      </div>
    </div>
  );
}
