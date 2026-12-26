
export const MEMBERSHIP_PLANS = {
  "charter-membership": {
    id: "charter-membership",
    name: "Charter Membership",
    amount: 14999,
    currency: "INR",
    durationDays: 365,
    active: true,
    eligibility: "general",
    isCommunityEventVolAccess:true,
  },

  "charter-coach": {
    id: "charter-coach",
    name: "Charter Coach",
    amount: 14999,
    currency: "INR",
    durationDays: 365,
    active: true,
    eligibility: "kayapalat-active-coach",
    isCommunityEventVolAccess:true,
  },
    "purple-membership": {
    id: "purple-membership",
    name: "Purple Membership",
    amount: 1499,
    currency: "INR",
    durationDays: 30,
    active: true,
    eligibility: "general",
    isCommunityEventVolAccess:false,
  },
};

export function getMembershipPlan(planId) {
  return MEMBERSHIP_PLANS[planId] || null;
}
