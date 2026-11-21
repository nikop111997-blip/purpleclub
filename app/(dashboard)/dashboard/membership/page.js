import MembershipClient from "@/component/MembershipClient";
import { auth } from "@/lib/auth";

export default async function MembershipPage() {
   const session = await auth();

  if (!session?.user?.memberId) {
    redirect("/auth?mode=login");
  }
  return <MembershipClient session={session} />;
}