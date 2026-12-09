"use server";

import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { homeFor } from "@/lib/dal";
import { createSession, deleteSession } from "@/lib/session";
import {
  fieldErrors,
  LoginSchema,
  SignupSchema,
  type AuthState,
} from "@/lib/validation";

const DUMMY_HASH = bcrypt.hashSync("mot-de-passe-factice", 12);

export async function signup(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = SignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  const { name, email, phone, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);
  let userId: number;

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "PATIENT",
        patient: { create: { fullName: name, phone } },
      },
      select: { id: true },
    });
    userId = user.id;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        errors: { email: "Un compte existe déjà avec cette adresse email." },
      };
    }

    throw error;
  }

  await createSession(userId, "PATIENT");
  redirect("/dashboard/patient");
}

export async function login(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordIsValid = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH,
  );

  if (!user || !passwordIsValid) {
    return { message: "Email ou mot de passe incorrect." };
  }

  await createSession(user.id, user.role);
  redirect(homeFor(user.role));
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
