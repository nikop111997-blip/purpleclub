// app/privacy/page.js
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body" });

export const metadata = { title: "Privacy Policy | Purple Club" };

// [title, paragraphs and lists]; an array inside is a bulleted list.
const sections = [
  ["Who we are", [
    "Purple Club is run by ‘Inshape Runners Club’, a proprietorship, registered at 209 Sethi Building, Gumanpura, Kota. This policy explains what personal data we collect, why, and the choices you have.",
  ]],
  ["What we collect", [[
    "Contact and account details: name, phone number, email, age and Home City.",
    "Booking and payment details: membership, Sessions attended, transaction references and receipts.",
    "Health and body composition data, only with your separate consent.",
    "Photos and testimonials, only with your separate, optional consent.",
    "Website data: IP address, device and browser details, pages viewed, clicks, scrolling and referring source.",
  ]]],
  ["Why we use it", [[
    "To register you, run Sessions, manage membership and process payments and refunds.",
    "To keep participants safe during physical activity.",
    "To answer questions and complaints.",
    "To send offers and run advertising, where you have consented.",
    "To understand and improve our website.",
    "To meet legal obligations.",
  ]]],
  ["Cookies and tracking tools", [
    "We use cookies and similar technologies through these services:",
    [
      "Google Tag Manager: loads and controls the other tags on our website.",
      "Google Analytics: measures visits and how the website is used.",
      "Meta Pixel: measures our ads on Facebook and Instagram and helps show relevant ads to website visitors.",
      "Microsoft Clarity: records how visitors use the website, including heatmaps and session replays of clicks and scrolling.",
    ],
    "Google, Meta and Microsoft may process this data under their own privacy policies, including on servers outside India. Analytics and advertising tools should run only after you agree. You can withdraw that agreement through our cookie settings or block cookies in your browser.",
  ]],
  ["Marketing", [
    "With your consent, we may contact you by email, SMS, WhatsApp or phone about Sessions, launches and offers. You can opt out at any time using the link in a message or by writing to us. Opting out does not affect your membership. We may still send essential messages about bookings, payments and safety.",
    "We do not use your health or body composition data for advertising.",
  ]],
  ["Who we share it with", [
    "We share data only as needed with coaches, payment, hosting, communication, analytics and advertising providers, and with authorities where the law requires. We do not sell your health or body composition data.",
  ]],
  ["How long we keep it", [
    "We keep personal data only as long as needed for the purposes above or as the law requires. Membership records are kept for 365 days. Website analytics data is kept for as per the the 365 days",
  ]],
  ["Security", [
    "We use reasonable safeguards, including restricted access, to protect personal data. No system is completely secure. If a breach affects your data, we will notify you as the law requires.",
  ]],
  ["Children", [
    "Memberships are for people aged 18 or older. Where we allow a minor to attend, we collect their data only with verifiable consent from a parent or guardian, and we do not track them or target ads at them.",
  ]],
  ["Your choices and rights", [
    "Subject to applicable law, you may ask to:",
    [
      "access a summary of your data and how it is used;",
      "correct, complete, update or erase it;",
      "withdraw consent for future use; and",
      "nominate someone to exercise your rights if you die or cannot act.",
    ],
  ]],
  ["Contact and complaints", [
    "Grievance Officer: Ajay Sethi, Founder. Email: info@purpleclub.in.",
    "We will acknowledge complaints within 72 hours and resolve them within one month. You may also complain to the Data Protection Board of India once the relevant provisions apply.",
  ]],
  ["Changes to this policy", [
    "We will post changes here with a new effective date, and ask for fresh consent where the law requires it.",
  ]],
];

const slug = (t) => t.toLowerCase().replaceAll(" ", "-");
const mark = (text) =>
  text.split(/(\[[^\]]+\])/).map((p, i) =>
    i % 2 ? <mark key={i} className="bg-[#CCFF00] px-1 text-black">{p}</mark> : p
  );

export default function PrivacyPage() {
  return (
    <main className={`${display.variable} ${body.variable} min-h-screen bg-white font-[family-name:var(--body)] text-base leading-relaxed text-black`}>
      <header className="bg-[#6B3FA0] px-4 pb-16 pt-36 sm:pt-48 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-[family-name:var(--display)] text-5xl font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-7xl lg:text-8xl">
            Privacy Policy
          </h1>
          <p className="mt-5 text-lg font-bold">Effective {mark("23 December 2026")}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-10 lg:grid-cols-[300px_1fr]">
        <nav aria-label="Contents" className="self-start rounded-[32px] border-[3px] border-black p-6 shadow-[8px_8px_0_#000] lg:sticky lg:top-26">
          {sections.map(([title]) => (
            <a key={title} href={`#${slug(title)}`} className="block py-1.5 text-sm font-semibold hover:text-[#6B3FA0] hover:underline">
              {title}
            </a>
          ))}
        </nav>
        <div>
          {sections.map(([title, items]) => (
            <section key={title} id={slug(title)} className="max-w-[70ch] scroll-mt-6 pb-10">
              <h2 className="mb-4 font-[family-name:var(--display)] text-3xl font-bold leading-tight tracking-tight md:text-4xl">{title}</h2>
              {items.map((item, i) =>
                Array.isArray(item) ? (
                  <ul key={i} className="mb-3 list-disc pl-5">
                    {item.map((li) => <li key={li}>{mark(li)}</li>)}
                  </ul>
                ) : (
                  <p key={i} className="mb-3">{mark(item)}</p>
                )
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}