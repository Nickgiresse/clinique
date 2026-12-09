import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Signup1 } from "@/components/signup1";
import { getCurrentUser, homeFor } from "@/lib/dal";

async function SignupPageContent() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));

  return <Signup1 />;
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupPageContent />
    </Suspense>
  );
}