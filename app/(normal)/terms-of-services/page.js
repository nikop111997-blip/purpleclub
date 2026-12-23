// app/terms/page.js
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body" });

export const metadata = { title: "Terms of Service | Purple Club" };


const sections = [
  { id: "about", title: "About these Terms", items: [
    "1.1 These Terms are a contract between you and ‘Inshape Runners Club’, a proprietorship, registered at 209 Sethi Building, Gumanpura, Kota (“Purple Club”, “we”, “us”).",
    "1.2 They apply when you tick the acceptance box and pay. Please read Clause 5 (City launch and refunds) and Clause 8 (Health) carefully.",
  ]},
  { id: "definitions", title: "Definitions", items: [[
    "Charter Member: a person who buys a Charter Membership.",
    "Charter Coach: a Kayapalat Active Coach whose application we have accepted in writing.",
    "Home City: the city named in your order confirmation.",
    "Launch: the first regular weekly Session in your Home City open to all members there. A demo, trial, or promotional event is not a Launch.",
    "Launch Period: [6-12] months from the date we receive your full payment.",
    "Session: a guided Purple Club session.",
    "Session Rate: First Session is FREE (Prior registration required). ₹300 per Session, per person, including taxes. Purple Party is priced at ₹500/- per person.",
  ]]},
  { id: "eligibility", title: "Eligibility", items: [
    "3.1 You must be 18 or older to buy a membership. Minors may attend only where we allow it, with a parent or guardian’s written consent and presence.",
    "3.2 You must give accurate information and keep it updated.",
  ]},
  { id: "fees", title: "Membership and fees", items: [
    "4.1 The Charter fee is ₹14,999 for 12 months, all-inclusive.",
    "4.2 Your benefits are those listed on our website on your purchase date. We will keep a copy and provide it on request.",
    "4.3 Your 12 months begin on the Launch date, not the payment date.",
    "4.4 Membership does not renew automatically. We will ask for your consent before any renewal charge.",
    "4.5 Membership is personal. You may transfer it once, with our written approval, which we will not unreasonably refuse.",
    "4.6 Pay only through our official channels and obtain a receipt. Coaches may not accept fees in cash or into personal accounts.",
  ]},
  { id: "launch", title: "City launch and refunds", items: [
    "5.1 Launch commitment. We will launch in your Home City within the Launch Period.",
    "5.2 Extension. If venue, permission, safety or similar reasons delay us, we may extend the Launch Period once, by up to [90] days. We will tell you the reason and new date before the original period ends.",
    "5.3 Cancellation and refunds. Since the first Purple experience is free, any amount paid is neither refundable nor transferable.",
    "5.5 Attending in other cities. Before Launch, you may attend Sessions in any operating Purple Club city, subject to capacity and booking.",
    "5.6 If we do not Launch in time. You may choose to:",
    ["(a) wait, and keep your right to a refund until Launch;",
     "(b) move your membership to another operating city; or",
     "(c) cancel and receive a refund under Clause 5.7."],
    "5.7 Refund calculation. We will refund the full fee, less:",
    ["(a) the Session Rate multiplied by the number of Sessions you attended in any city; and",
     "(b) the disclosed price of any kit you received."],
    "We will not deduct an administrative charge where we failed to Launch. Free trials and Sessions we cancelled will not be counted.",
    "5.8 After Launch. We will give a pro-rata refund for the unused period if we permanently stop Sessions in your Home City.",
    "5.10 Nothing in this Clause limits your rights under the laws of India.",
  ]},
  { id: "sessions", title: "Sessions", items: [
    "6.1 Sessions are usually held on Sundays for about 90-120 minutes. We may change the venue, time or coach with reasonable notice.",
    "6.2 If we cancel for weather, safety or another reason, we will offer a replacement Session or extend your membership by one week.",
    "6.3 If Sessions stop for more than [30] consecutive days, your membership will be extended by the same period.",
  ]},
  { id: "coaches", title: "Additional terms for Charter Coaches", items: [
    "7.1 Status. You are an independent participant, not our employee, partner, agent or franchisee. You may not sign contracts or make commitments for us.",
    "7.2 No income promise. The Charter Coach fee buys the listed membership benefits. It does not buy a job, territory, investment or guaranteed income. No payment is earned for merely recruiting people. Any paid role needs a separate written agreement.",
    "7.3 Standards. You must:",
    ["(a) remain a Kayapalat Active Coach and hold the qualifications we require;",
     "(b) follow our safety and conduct rules;",
     "(c) stay within your competence and report every injury within 24 hours;",
     "(d) not diagnose, prescribe, or promise cures or specific weight loss; and",
     "(e) not promise launch dates, refunds or benefits beyond these Terms."],
    "7.4 Member information. Use members’ data only for Purple Club activities. Do not export contact lists or use them to sell other products.",
    "7.5 Brand. You may use our name and logo only as approved, and must stop when your status ends.",
    "7.6 Loss of status. If you cease to be a Kayapalat Active Coach, we may convert you to a Charter Member for the remaining term without refunding your fees.",
    "7.7 Refunds. Clause 5 applies equally to Charter Coaches.",
  ]},
  { id: "health", title: "Health and safety", items: [
    "8.1 Sessions involve physical activity and carry risks such as strains, falls and aggravation of existing conditions.",
    "8.2 Consult a doctor before joining if you are pregnant, recovering from surgery, or have a heart, blood pressure, joint, respiratory or other relevant condition.",
    "8.3 Tell the coach about relevant limitations, and stop if you feel pain, dizziness or breathlessness.",
    "8.4 Check ingredients before consuming any products, and tell us about allergies. Post workout recovery Shakes are optional and are not medicine.",
    "8.5 Body composition assessments are non-invasive health assessments, and not medical diagnosis or treatment oriented.",
  ]},
  { id: "conduct", title: "Conduct", items: [
    "9.1 Harassment, discrimination, violence, intoxication, theft, unsafe behaviour, filming others without consent and unauthorised selling are prohibited.",
    "9.2 We may remove anyone who creates an immediate safety risk.",
  ]},
  { id: "photos", title: "Photos and content", items: [
    "10.1 We will ask for separate, optional consent before using your identifiable image or testimonial in marketing. Refusing will not affect your membership.",
    "10.2 You may withdraw consent for future use at any time.",
    "10.3 Purple Club’s name, logo, programmes and content belong to us or our licensors.",
  ]},
  { id: "privacy", title: "Privacy", items: [
    "11.1 We handle personal data under our Privacy Policy at [link].",
    "11.2 We will collect health and body composition data only with your consent and for the stated purpose. We will not sell it.",
  ]},
  { id: "liability", title: "Liability", items: [
    "12.1 We are only responsible for providing our services with reasonable care.",
    "12.2 To the extent the law allows, we are not liable for loss caused by your failure to disclose a relevant condition, your disregard of safety instructions, or events beyond our reasonable control.",
    "12.3 Subject to Clause 12.4, our total liability is limited to the fee you paid in the previous 12 months.",
    "12.4 Nothing excludes liability for death or injury caused by our proven negligence, fraud, wilful misconduct, or anything that cannot legally be excluded.",
  ]},
  { id: "termination", title: "Suspension and termination", items: [
    "13.1 For a breach, we will give written notice and [7] days to respond or correct it. We may suspend immediately for serious safety, harassment or fraud concerns.",
    "13.2 If we terminate for a proven serious breach, we may deduct Sessions used and our reasonable, documented losses. We will refund any balance.",
    "13.3 If we terminate without fault on your part, we will refund the unused period pro rata.",
  ]},
  { id: "events", title: "Events beyond our control", items: [
    "Neither party is liable for delay caused by events such as a natural disaster, an epidemic or a government restriction.",
  ]},
  { id: "changes", title: "Changes to these Terms", items: [
    "We will give [30] days’ notice of material changes. Changes will not reduce refund rights or core benefits you have already paid for without your consent.",
  ]},
  { id: "complaints", title: "Complaints", items: [
    "Grievance Officer: [Sneha Sehgal, designation]",
    "Email: team@kayapalat.in",
    "We will acknowledge complaints within 72 hours and resolve them within one month.",
  ]},
  { id: "law", title: "Law and disputes", items: [
    "17.1 Indian law applies. The parties will first try to resolve disputes amicably within 30 days.",
    "17.2 Courts at Kota will have jurisdiction, without affecting your right to approach any competent Consumer Commission.",
  ]},
  { id: "general", title: "General", items: [
    "If one clause is invalid, the rest continues. These Terms, your order confirmation and the benefits listed at purchase form the entire agreement. If translations differ, the English version applies, subject to law.",
  ]},
];

// Highlights unfilled [placeholders] so they are hard to miss before launch.
const mark = (text) =>
  text.split(/(\[[^\]]+\])/).map((part, i) => (i % 2 ? <mark key={i} className="bg-[#CCFF00] px-1 text-black">{part}</mark> : part));

const h2 = "mb-4 font-[family-name:var(--display)] text-3xl font-bold leading-tight tracking-tight md:text-4xl";
const card = "mb-10 rounded-[32px] border-[3px] border-black p-6 shadow-[8px_8px_0_#000] md:p-8";

export default function TermsPage() {
  return (
    <main className={`${display.variable} ${body.variable} min-h-screen bg-white font-[family-name:var(--body)] text-base leading-relaxed text-black`}>
      <header className="bg-[#6B3FA0] px-4 pb-16 pt-36 sm:pt-48 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-[family-name:var(--display)] text-5xl font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-7xl lg:text-8xl">
            Terms of Service
          </h1>
          <p className="mt-5 text-lg font-bold">Purple Club Charter Members and Charter Coaches</p>
          <p className="mt-2 text-lg font-bold">Version 1.0, effective {mark("23 December 2026")}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-10 lg:grid-cols-[300px_1fr]">
        <nav aria-label="Contents" className="self-start rounded-[32px] border-[3px] border-black p-6 shadow-[8px_8px_0_#000] lg:sticky lg:top-26 lg:max-h-[calc(100vh-3rem)] lg:overflow-auto">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="block py-1.5 text-sm font-semibold hover:text-[#6B3FA0] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6B3FA0]">
              {s.title}
            </a>
          ))}
        </nav>
        <div>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className={`max-w-[70ch] scroll-mt-6 ${s.id === "launch" || s.id === "health" ? card : "pb-10"}`}>
              <h2 className={h2}>{s.title}</h2>
              {s.items.map((item, i) =>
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

      {/* Preview of the checkout wording. Wire these up on your checkout page. */}
      <aside className="bg-[#CCFF00] px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <h2 className={h2}>Before you pay</h2>
          {[
            "I have read and accept the Terms of Service and Privacy Policy.",
            "I understand that Purple Club has not yet launched in my Home City, that Launch is planned within [6-12] months, and that refunds are governed by Clause 5.",
          ].map((text) => (
            <label key={text} className="mt-5 flex max-w-[70ch] gap-3 font-bold">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#6B3FA0]" />
              <span>{mark(text)}</span>
            </label>
          ))}
        </div>
      </aside>
    </main>
  );
}