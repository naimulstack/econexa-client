import Link from "next/link"
import {
  FileText,
  UserCheck,
  Recycle,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  Ban,
  Scale,
  Mail,
  ArrowRight,
  Leaf,
} from "lucide-react"

const sections = [
  {
    icon: UserCheck,
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using EcoNexa, you agree to follow these Terms & Conditions. If you do not agree with these terms, please do not use the platform.",
    points: [
      "These terms apply to all users of the EcoNexa platform.",
      "You must use the platform in accordance with applicable laws.",
      "We may update these terms when necessary.",
    ],
  },
  {
    icon: UserCheck,
    title: "2. User Accounts",
    content:
      "You may need an account to access certain EcoNexa services. You are responsible for maintaining the security of your account.",
    points: [
      "Provide accurate and up-to-date registration information.",
      "Keep your login credentials confidential.",
      "Do not share your password or OTP with anyone.",
      "Notify the EcoNexa team if you suspect unauthorized account access.",
      "Do not create accounts using false or misleading information.",
    ],
  },
  {
    icon: Recycle,
    title: "3. Waste Collection Services",
    content:
      "EcoNexa provides a platform for requesting and managing waste collection and recycling-related services.",
    points: [
      "Customers must provide accurate pickup addresses and contact information.",
      "Customers should select appropriate waste categories.",
      "Customers should provide their preferred pickup date and time.",
      "Pickup schedules are subject to request review and operator availability.",
      "An admin may review and assign an operator to a collection request.",
      "Operators record the actual collected waste weight.",
    ],
  },
  {
    icon: CalendarCheck,
    title: "4. Pickup Requests and Scheduling",
    content:
      "Submitting a pickup request does not automatically guarantee a confirmed collection appointment.",
    points: [
      "Requests may be reviewed, approved, rejected, or scheduled.",
      "The actual collection schedule depends on operational availability.",
      "Customers should keep their pickup address accessible and accurate.",
      "Request status should be checked through the customer dashboard.",
    ],
  },
  {
    icon: CreditCard,
    title: "5. Pricing and Payments",
    content:
      "EcoNexa follows a post-collection billing process. Customers are not required to pay when initially submitting a pickup request.",
    points: [
      "The operator records the actual weight of collected waste.",
      "The final bill is calculated using the actual weight and applicable category pricing.",
      "The customer can pay after the final bill is generated.",
      "A request may remain in Awaiting Payment status until payment is verified.",
      "Payment is considered successful only after backend verification.",
      "Customers should follow the payment instructions shown on the platform.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "6. Payment Security",
    content:
      "Payments are processed through the payment method made available by EcoNexa.",
    points: [
      "Do not share payment passwords, OTPs, or confidential credentials.",
      "Do not consider a payment successful solely because of a browser redirect.",
      "Payment status is determined through the platform's verification process.",
      "Contact support if your payment status does not update correctly.",
    ],
  },
  {
    icon: Ban,
    title: "7. Prohibited Activities",
    content:
      "Users must not misuse EcoNexa or interfere with the proper operation of the platform.",
    points: [
      "Providing false registration or pickup information.",
      "Attempting unauthorized access to another user's account.",
      "Manipulating payment or collection information.",
      "Submitting abusive, harmful, or misleading content.",
      "Interfering with platform security or normal functionality.",
      "Using the platform for unlawful activities.",
    ],
  },
  {
    icon: AlertCircle,
    title: "8. AI Assistant and Information",
    content:
      "EcoNexa may provide AI-powered assistance for general questions about waste management, recycling, and platform services.",
    points: [
      "AI-generated responses are intended for general informational purposes.",
      "AI responses may occasionally be incomplete or inaccurate.",
      "Users should verify important service or payment information through official platform records.",
      "The AI assistant cannot independently confirm a transaction or complete a service action without verified backend functionality.",
    ],
  },
  {
    icon: Scale,
    title: "9. Service Availability and Changes",
    content:
      "We may improve, modify, suspend, or discontinue certain platform features when necessary for maintenance, security, or operational reasons.",
    points: [
      "Features and services may change over time.",
      "Temporary interruptions may occur due to maintenance or technical issues.",
      "We aim to keep the platform accessible and reliable.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "10. Limitation of Responsibility",
    content:
      "EcoNexa aims to provide reliable waste collection and recycling coordination. However, the platform may experience technical interruptions, delays, or circumstances beyond its reasonable control. Nothing in these terms excludes responsibilities that cannot legally be excluded under applicable law.",
    points: [],
  },
  {
    icon: FileText,
    title: "11. Changes to These Terms",
    content:
      "EcoNexa may revise these Terms & Conditions from time to time. Updated terms will be published on this page with a revised last-updated date. Continued use of the platform after changes are published indicates acceptance of the revised terms, where permitted by applicable law.",
    points: [],
  },
  {
    icon: Mail,
    title: "12. Contact and Support",
    content:
      "If you have questions about these Terms & Conditions or need help with your account, pickup request, or payment, please contact the EcoNexa team through the available support options on our website.",
    points: [],
  },
]

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-200">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50 px-4 py-20 sm:py-28 dark:from-green-950/40 dark:via-slate-950 dark:to-slate-900">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-green-200/40 blur-3xl dark:bg-green-500/10" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-500/10" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-600 shadow-sm dark:bg-green-500/10 dark:text-green-400">
            <FileText size={34} />
          </div>

          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-4 py-2 text-sm font-semibold text-green-700 dark:border-green-800 dark:bg-slate-900 dark:text-green-400">
            <Leaf size={15} />
            Clear Rules, Better Experience
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-green-950 sm:text-5xl lg:text-6xl dark:text-white">
            Terms &{" "}
            <span className="text-green-600 dark:text-green-400">
              Conditions
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-400">
            Please read these terms carefully before using EcoNexa. They explain
            your responsibilities and the rules that help us maintain a reliable
            waste collection platform.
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
            These Terms & Conditions govern your access to and use of EcoNexa, a
            smart waste collection and recycling platform. By registering,
            accessing, or using our services, you agree to comply with these
            terms.
          </p>
        </div>
      </section>

      {/* Terms Sections */}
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
            Let&apos;s Build a Cleaner Future Together
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-green-100">
            Thank you for being part of EcoNexa and supporting responsible waste
            management.
          </p>
          <Link
            href="/services"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-green-800 transition hover:bg-green-50"
          >
            Explore Our Services <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  )
}
