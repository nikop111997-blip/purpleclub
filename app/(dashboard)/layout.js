import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import UserDashboardLayout from "@/component/UserDashboardLayout";
import "@sjmc11/tourguidejs/src/scss/tour.scss";
import CharterCoachReferral from "@/component/CharterCoachReferral";
import FloatingHomeButton from "@/component/FloatingHomeButton";
export default async function DashboardLayout({ children }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth?mode=login");
  }
  console.log(session)

  return (
    <UserDashboardLayout session={session}>
      {children}
      <div className="flex items-center gap-3">
  <CharterCoachReferral />
  <FloatingHomeButton />
</div>
    </UserDashboardLayout>
  );
}