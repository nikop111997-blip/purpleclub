

import PayUButton from "@/component/PayUButton";
import { auth } from "@/lib/auth";


export default async function PaymentTestPage() {
    const session = await auth();
  console.log(session)
  const customer = {
    firstName: session.user.name,
    phone: session.user.mobile,
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border p-8 shadow-sm">

        <h1 className="text-2xl font-bold">
          Test Payment
        </h1>

        <p className="mt-2 text-gray-500">
          Digital Marketing Course
        </p>

        <h2 className="my-6 text-3xl font-bold">
          ₹4,999
        </h2>

        <PayUButton
          productId="charter-membership"
          customer={customer}
        />

      </div>
    </main>
  );
}