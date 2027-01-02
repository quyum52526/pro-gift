import type { Metadata } from "next";

import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS, SITE_ADDRESS, SITE_CONTACT, SITE_NAME } from "@/lib/site";

const TITLE = "Privacy Policy";
const DESCRIPTION =
  "How Pro Gift handles your information: WhatsApp inquiries, logos you preview, vendor accounts and Google Analytics.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: {
    ...OPEN_GRAPH_DEFAULTS,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    url: "/privacy",
    images: [DEFAULT_OG_IMAGE],
  },
};

const LINK = "font-medium text-teal underline underline-offset-2";

// Keep this page true: update it when the site starts to collect or send anything new.
export default function PrivacyPage() {
  return (
    <main className="flex-1">
      <article className="mx-auto flex max-w-[760px] flex-col gap-10 px-4 py-14 text-base leading-7 text-muted-foreground sm:px-6 sm:py-[72px] [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_section]:flex [&_section]:flex-col [&_section]:gap-3 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6">
        <header className="flex flex-col gap-4">
          <h1 className="text-[clamp(30px,4.6vw,44px)] leading-[1.18] font-bold text-ink">Privacy Policy</h1>
          <p>
            This page explains what information {SITE_NAME} receives when you use www.progift.com.bd, and what we do
            with it.
          </p>
          <p className="text-sm">Last updated: 2 January 2027</p>
        </header>

        <section>
          <h2>When you contact us</h2>
          <p>
            Our quote buttons and forms open WhatsApp with a message already written. Nothing reaches us until you
            press send in WhatsApp. We then see your WhatsApp number and what you wrote, such as your name, company,
            delivery area and the products you want. We also receive what you tell us by phone or email.
          </p>
          <p>We use this to answer you, prepare a quote, and make and deliver your order.</p>
        </section>

        <section>
          <h2>Logos and designs you preview</h2>
          <ul>
            <li>A logo or photo you add to preview it on a product stays in your browser. It is not uploaded to us.</li>
            <li>
              When you order a printing design or a gift box on WhatsApp, the message includes a link that shows your
              choices. A printing link also holds the details you typed, such as a name and phone number. Anyone who has
              that link can open it, so share it only with people you trust.
            </li>
          </ul>
        </section>

        <section>
          <h2>Vendor accounts</h2>
          <p>
            If you register as a vendor, we store your business name, address, WhatsApp number, email, logo and the
            products you add. We use them to run your account and to contact you about supplying products. We email you a
            code to confirm your address or change your password. A cookie keeps you signed in for up to 30 days.
          </p>
        </section>

        <section>
          <h2>Visitor statistics (Google Analytics)</h2>
          <p>
            We use Google Analytics to learn how many people visit, which pages they open, how they found us, and which
            WhatsApp and phone buttons they press. Google sets cookies for this and receives details such as your
            browser, device type and approximate location.
          </p>
          <p>
            We do not send Google your name, your phone number, or the text of your WhatsApp message. We have turned off
            Google’s advertising features for these statistics.
          </p>
          <p>
            You can block these cookies in your browser settings, or install{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={LINK}>
              Google’s opt-out add-on
            </a>
            . The site works without them. Read{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              how Google uses this information
            </a>
            .
          </p>
        </section>

        <section>
          <h2>Who else handles your information</h2>
          <p>We do not sell your information. We share it only where it is needed:</p>
          <ul>
            <li>suppliers and delivery companies, for the parts of your order they handle;</li>
            <li>
              the services that run this site: Vercel (hosting), Supabase (database), Resend (vendor emails) and Google
              (statistics, and the map on our contact page);
            </li>
            <li>WhatsApp, when you message us there;</li>
            <li>the authorities, if the law requires it.</li>
          </ul>
          <p>Some of these companies store information outside Bangladesh.</p>
        </section>

        <section>
          <h2>Your choices</h2>
          <p>
            You can ask us what information we hold about you, or ask us to correct or delete it. We may need to keep
            order records where the law requires it. Email{" "}
            <a href={`mailto:${SITE_CONTACT.email}`} className={LINK}>
              {SITE_CONTACT.email}
            </a>{" "}
            or call{" "}
            <a href={SITE_CONTACT.phone.href} className={LINK}>
              {SITE_CONTACT.phone.label}
            </a>
            .
          </p>
          <p>
            {SITE_NAME}, {SITE_ADDRESS.full}
          </p>
        </section>

        <section>
          <h2>Changes to this page</h2>
          <p>If we change how we use information, we will update this page and the date at the top.</p>
        </section>
      </article>
    </main>
  );
}
