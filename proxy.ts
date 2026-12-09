import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifyToken } from "@/lib/token";

const PUBLIC_PATHS = ["/", "/login", "/signup", "/services"];
const ROLE_PATHS = [
  { path: "/doctor", role: "DOCTOR" },
  { path: "/reception", role: "RECEPTIONIST" },
  { path: "/dashboard/clinique", role: "RECEPTIONIST" },
  { path: "/dashboard/patient", role: "PATIENT" },
] as const;

function isPublicPath(path: string) {
  return PUBLIC_PATHS.some(
    (publicPath) =>
      path === publicPath || (publicPath !== "/" && path.startsWith(`${publicPath}/`)),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = isPublicPath(pathname);
  const session = await verifyToken(
    request.cookies.get(SESSION_COOKIE)?.value,
  );
  const home =
    session?.role === "DOCTOR"
      ? "/doctor"
      : session?.role === "PATIENT"
        ? "/dashboard/patient"
        : "/dashboard/clinique";

  if (!isPublic && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (session && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL(home, request.url));
  }

  const restrictedPath = ROLE_PATHS.find(
    ({ path }) => pathname === path || pathname.startsWith(`${path}/`),
  );
  if (session && restrictedPath && restrictedPath.role !== session.role) {
    return NextResponse.redirect(new URL(home, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)",
  ],
};
