
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import EventsClient from "@/component/EventsClient";

export default async function EventsPage() {
  const session = await auth();

  if (!session?.user?.memberId) {
    redirect("/auth?mode=login");
  }

  if (!ObjectId.isValid(session.user.memberId)) {
    redirect("/auth?mode=login");
  }

  const db = await getDB();
  const memberId = new ObjectId(session.user.memberId);
  const now = new Date();

  // Find latest memberships.
  const memberships = await db
    .collection("memberships")
    .find({ memberId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(20)
    .toArray();

  const activeMembership = memberships.find((membership) => {
    if (membership.status !== "ACTIVE") return false;

    // Legacy active records without an endDate remain valid.
    if (!membership.endDate) return true;

    return new Date(membership.endDate) > now;
  });

  return (
    <EventsClient
      events={[]}
      hasActiveMembership={Boolean(activeMembership)}
      membershipPlan={activeMembership?.plan || ""}
      membershipEndDate={
        activeMembership?.endDate
          ? new Date(activeMembership.endDate).toISOString()
          : null
      }
      membershipPurchaseUrl="/dashboard/membership"
    />
  );
}
