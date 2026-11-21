import PaymentsClient from "@/component/PaymentClient";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function PaymentsPage() {
  const session = await auth();

  if (!session?.user?.memberId) {
    redirect("/auth?mode=login");
  }

  return <PaymentsClient />;
}
