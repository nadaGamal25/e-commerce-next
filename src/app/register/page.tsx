"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { RegisterPayload } from "@/types/auth";

const registerSchema = z
  .object({
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(30, "Name must be under 30 characters"),
    email: z.string().email("Please enter a valid email address"),
    phone: z
      .string()
      .regex(/^01[0125][0-9]{8}$/, "Please enter a valid Egyptian phone number"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    rePassword: z.string(),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

interface FieldConfig {
  name: keyof RegisterFormData;
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
}

const fields: FieldConfig[] = [
  { name: "name",       label: "Full name",    type: "text",     placeholder: "John Doe",          autoComplete: "name" },
  { name: "email",      label: "Email",        type: "email",    placeholder: "you@example.com",   autoComplete: "email" },
  { name: "phone",      label: "Phone",        type: "tel",      placeholder: "01xxxxxxxxx",       autoComplete: "tel" },
  { name: "password",   label: "Password",     type: "password", placeholder: "••••••••",          autoComplete: "new-password" },
  { name: "rePassword", label: "Confirm password", type: "password", placeholder: "••••••••",      autoComplete: "new-password" },
];

export default function RegisterPage() {
  const { register: registerUser, isRegisterLoading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    registerUser(data as RegisterPayload);
  };

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-12">
      {/* Background grid texture */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="mb-10 text-center">
          <span className="inline-block text-xs font-mono tracking-[0.3em] text-zinc-500 uppercase mb-3">
             E-Commerce
          </span>
          <h1 className="text-3xl font-semibold text-white tracking-tight">
            Create account
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Join thousands of happy shoppers
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          {/* Global error */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="block text-xs font-medium text-zinc-400 mb-2 tracking-wide uppercase"
                >
                  {field.label}
                </label>
                <input
                  id={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  className={`w-full bg-zinc-950 border rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-all
                    focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500
                    ${errors[field.name] ? "border-red-500/60" : "border-zinc-800 hover:border-zinc-700"}`}
                  {...register(field.name)}
                />
                {errors[field.name] && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors[field.name]?.message}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={isRegisterLoading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed
                text-zinc-950 font-semibold text-sm rounded-lg py-3 mt-2 transition-all active:scale-[0.98]"
            >
              {isRegisterLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Creating account…
                </span>
              ) : (
                "Create account"
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-emerald-500 hover:text-emerald-400 font-medium transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
