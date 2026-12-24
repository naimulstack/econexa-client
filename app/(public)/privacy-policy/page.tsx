import Link from "next/link"
import {
  ShieldCheck,
  Lock,
  UserCheck,
  Database,
  Cookie,
  Mail,
  ArrowRight,
  Leaf,
} from "lucide-react"

const sections = [
  {
    icon: Database,
    title: "1. Information We Collect",
    content:
      "When you use EcoNexa, we may collect information necessary to provide our services.",
    points: [
      "Personal information such as your name and email address.",
      "Contact information such as your phone number.",
      "Pickup address and preferred collection schedule.",
      "Waste categories and collection request information.",
      "Payment transaction information required to verify payments.",
      "Technical information such as browser and device details.",
    ],
  },
  {
    icon: UserCheck,
    title: "2. How We Use Your Information",
    content:
      "We use collected information to operate, maintain, and improve the EcoNexa platform.",
    points: [
      "To create and manage your account.",
      "To process and manage waste collection requests.",
      "To assign collection operators and coordinate pickups.",
      "To calculate collection charges based on actual collected waste weight.",
      "To process and verify payments.",
      "To provide customer support and improve user experience.",
      "To provide AI-powered assistance and recycling guidance.",
    ],
  },
  {
    icon: Lock,
    title: "3. Data Protection and Security",
    content:
      "We take reasonable technical and organizational measures to protect your information against unauthorized access, alteration, disclosure, or destruction.",
    points: [
      "Access to personal information is restricted according to user roles.",
      "Authentication and authorization mechanisms help protect accounts.",
      "Payment verification is handled through the configured payment provider.",
      "Users should keep their passwords and OTPs confidential.",
    ],
  },
  {
    icon: Database,
    title: "4. Information Sharing",
    content:
      "EcoNexa does not make your personal information publicly available. Information may be shared when necessary to operate the platform.",
    points: [
      "Assigned operators may receive relevant pickup details to complete collection.",
      "Payment providers may process necessary transaction information.",
      "Authorized administrators may access information needed to manage services.",
      "Information may be disclosed when required by applicable law.",
    ],
  },
  {
    icon: Cookie,
    title: "5. Cookies and Technical Information",
    content:
      "EcoNexa may use cookies or similar technologies to support authentication, maintain sessions, remember preferences, and improve website functionality.",
    points: [
      "Authentication and session management.",
      "Remembering relevant user preferences.",
      "Understanding website performance and improving usability.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "6. AI Assistant and User Messages",
    content:
      "EcoNexa provides an AI assistant to help users understand waste collection, recycling, and platform services.",
    points: [
      "Messages may be processed by an AI service to generate responses.",
      "Chat messages may be stored to maintain service records.",
      "Do not share passwords, OTPs, or sensitive payment credentials in chat.",
      "The AI assistant should not be treated as a source of verified personal account or payment information unless such information is retrieved through authorized platform functionality.",
    ],
  },
  {
    icon: UserCheck,
    title: "7. Your Privacy Rights",
    content:
      "You may contact EcoNexa to ask about your personal information or request assistance with your account.",
    points: [
      "Request information about personal data associated with your account.",
      "Ask for correction of inaccurate profile information.",
      "Request assistance with account-related privacy concerns.",
      "Ask questions about how your information is used.",
    ],
  },
  {
    icon: Lock,
    title: "8. Data Retention",
    content:
      "We retain information for as long as reasonably necessary to provide our services, maintain transaction and collection records, resolve disputes, and meet applicable legal requirements.",
    points: [
      "Account and profile information may be retained while your account is active.",
      "Collection and payment records may be retained for operational and record-keeping purposes.",
      "Retention periods may vary depending on the type of information and applicable requirements.",
    ],
  },
  {
    icon: Mail,
    title: "9. Contact Us",
    content:
      "If you have questions, concerns, or requests regarding this Privacy Policy, please contact the EcoNexa team through the contact options available on our website.",
    points: [],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-200">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50 px-4 py-20 sm:py-28 dark:from-green-950/40 dark:via-slate-950 dark:to-slate-900">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-green-200/40 blur-3xl dark:bg-green-500/10" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-500/10" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-600 shadow-sm dark:bg-green-500/10 dark:text-green-400">
            <ShieldCheck size={34} />
          </div>

          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-4 py-2 text-sm font-semibold text-green-700 dark:border-green-800 dark:bg-slate-900 dark:text-green-400">
            <Leaf size={15} />
            Your Privacy Matters
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-green-950 sm:text-5xl lg:text-6xl dark:text-white">
            Privacy{" "}
            <span className="text-green-600 dark:text-green-400">Policy</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-400">
            Your trust is important to us. Learn how EcoNexa collects, uses,
            protects, and manages your personal information.
          </p>

          <p className="mt-6 text-sm text-slate-500 dark:text-slate-500">
            Last updated: December 23, 2026
          </p>
        </div>
      </section>

      {/* Intro */}
      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl border border-green-100 bg-green-50/70 p-6 sm:p-9 dark:border-green-900/50 dark:bg-green-950/20">
          <h2 className="text-xl font-bold text-green-950 dark:text-green-400">
            Welcome to EcoNexa
          </h2>
          <p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">
            EcoNexa is a smart waste collection and recycling platform. This
            Privacy Policy explains how information is handled when you visit
            our website, create an account, request waste collection, use our
            services, or interact with our AI assistant.
          </p>
          <p className="mt-3 leading-8 text-slate-600 dark:text-slate-400">
            By using EcoNexa, you acknowledge that your information may be
            processed as described in this policy.
          </p>
        </div>
      </section>

      {/* Policy Sections */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {sections.map((section) => {
            const Icon = section.icon

            return (
              <article
                key={section.title}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-green-200 hover:shadow-md sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-green-900"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-bold text-green-950 dark:text-white">
                      {section.title}
                    </h2>

                    <p className="mt-3 leading-8 text-slate-600 dark:text-slate-400">
                      {section.content}
                    </p>

                    {section.points.length > 0 && (
                      <ul className="mt-5 space-y-3">
                        {section.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-3 text-sm leading-7 text-slate-600 dark:text-slate-400"
                          >
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-green-500" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-green-700 px-6 py-12 text-center sm:px-12 dark:bg-green-900">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            Have Questions About Your Privacy?
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-green-100">
            We are committed to transparency and protecting your information.
            Contact our team if you need assistance.
          </p>
          <Link
            href="/contact"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-green-800 transition hover:bg-green-50"
          >
            Contact Us <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  )
}
