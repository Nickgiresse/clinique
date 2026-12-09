"use client";

import { useActionState } from "react";
import Image from "next/image";
import { cn } from "cn";
import { login } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AuthState } from "@/lib/validation";
interface Login1Props {
  heading?: string;
  logo?: {
    url: string;
    src: string;
    alt: string;
    title?: string;
    className?: string;
  };
  buttonText?: string;
  googleText?: string;
  signupText?: string;
  signupUrl?: string;
  className?: string;
}

const Login1 = ({
  heading = "Connexion",
  logo = {
    url: "/",
    src: "/gfam-icone.png",
    alt: "Logo GFAM",
    title: "GFAM",
  },
  buttonText = "Se connecter",
  signupText = "Pas encore de compte ?",
  signupUrl = "/signup",
  className,
}: Login1Props) => {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    login,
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
          <form
            action={formAction}
            className="flex w-full max-w-sm min-w-0 flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-md"
          >
            {heading && <h1 className="text-xl font-semibold">{heading}</h1>}
            <Input
              type="email"
              id="login-email"
              placeholder="Email"
              autoComplete="email"
              name="email"
              className="text-sm"
              required
            />
            {state?.errors?.email && (
              <p className="w-full text-sm text-destructive" role="alert">
                {state.errors.email}
              </p>
            )}
            <Input
              type="password"
              id="login-password"
              placeholder="Password"
              autoComplete="current-password"
              name="password"
              className="text-sm"
              required
            />
            {state?.errors?.password && (
              <p className="w-full text-sm text-destructive" role="alert">
                {state.errors.password}
              </p>
            )}
            {state?.message && (
              <p className="w-full text-sm text-destructive" role="alert">
                {state.message}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Connexion..." : buttonText}
            </Button>
          </form>
          <div className="flex justify-center gap-1 text-sm text-muted-foreground">
            <p>{signupText}</p>
            <a
              href={signupUrl}
              className="font-medium text-primary hover:underline"
            >
              Créer un compte
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Login1 };
