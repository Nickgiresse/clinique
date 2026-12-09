"use client";
import { cn } from "cn";
import Image from "next/image";
import { useActionState } from "react";
import { signup } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AuthState } from "@/lib/validation";
interface Signup1Props {
  heading?: string;
  logo?: {
    url: string;
    src: string;
    alt: string;
    title?: string;
  };
  buttonText?: string;
  googleText?: string;
  signupText?: string;
  signupUrl?: string;
  className?: string;
}

const Signup1 = ({
  heading = "Créer un compte patient",
  logo = {
    url: "/",
    src: "/gfam-icone.png",
    alt: "Logo GFAM",
    title: "GFAM",
  },
  buttonText = "Créer mon compte",
  signupText = "Déjà un compte ?",
  signupUrl = "/login",
  className,
}: Signup1Props) => {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signup,
    undefined,
  );

  return (
    <section className={cn("h-screen bg-muted", className)}>
      <div className="flex h-full items-center justify-center">
        {/* Logo */}
        <div className="flex flex-col items-center gap-6 lg:justify-start">
          <a href={logo.url || "/"} aria-label={logo.title ?? logo.alt}>
            {logo.src ? (
              <Image
                src={logo.src}
                alt={logo.alt}
                title={logo.title}
                width={48}
                height={48}
                className="size-12 object-contain"
              />
            ) : (
              <span className="text-xl font-semibold">{logo.title}</span>
            )}
          </a>
          <div className="flex w-full max-w-sm min-w-0 flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-md">
            {heading && <h1 className="text-xl font-semibold">{heading}</h1>}
            <form action={formAction} className="flex w-full flex-col gap-4">
              <Input
                type="text"
                placeholder="Name"
                autoComplete="name"
                name="name"
                className="text-sm"
                required
              />
              {state?.errors?.name && (
                <p className="text-sm text-destructive" role="alert">
                  {state.errors.name}
                </p>
              )}
              <Input
                type="email"
                placeholder="Email"
                autoComplete="email"
                name="email"
                className="text-sm"
                required
              />
              {state?.errors?.email && (
                <p className="text-sm text-destructive" role="alert">
                  {state.errors.email}
                </p>
              )}
              <Input
                type="tel"
                placeholder="Téléphone"
                autoComplete="tel"
                name="phone"
                className="text-sm"
                required
              />
              {state?.errors?.phone && (
                <p className="text-sm text-destructive" role="alert">
                  {state.errors.phone}
                </p>
              )}
              <Input
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                name="password"
                className="text-sm"
                required
              />
              {state?.errors?.password && (
                <p className="text-sm text-destructive" role="alert">
                  {state.errors.password}
                </p>
              )}
              {state?.message && (
                <p className="text-sm text-destructive" role="alert">
                  {state.message}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={pending}>
                {pending ? "Création..." : buttonText}
              </Button>
            </form>
          </div>
          <div className="flex justify-center gap-1 text-sm text-muted-foreground">
            <p>{signupText}</p>
            <a
              href={signupUrl}
              className="font-medium text-primary hover:underline"
            >
              Se connecter
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Signup1 };
