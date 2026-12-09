import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Login1 } from "@/components/login1";
import { getCurrentUser, homeFor } from "@/lib/dal";

async function LoginPageContent() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));

  return <Login1 />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}