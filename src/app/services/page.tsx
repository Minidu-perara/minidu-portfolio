import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { ClientQuote } from "@/components/ui/client-quote";
import { clientReview, profile, services } from "@/content/profile";

const { seo } = services;

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: "/services" },
  openGraph: { type: "website", url: "/services", siteName: profile.name, title: seo.title, description: seo.description },
};

export default function ServicesPage() {
  return (
    <>
      <main id="main" className="flex-1 pt-28 pb-20 md:pt-40">
        <div className="shell">
          <h1 className="display max-w-[9em] text-[clamp(2.75rem,1.2rem+6.2vw,7rem)] text-bright">{services.headline}</h1>
          <p className="mt-6 max-w-[38rem] text-lg text-pretty sm:text-xl sm:leading-normal">{services.text}</p>
          <EmailButton className="mt-8" />

          <section aria-labelledby="jobs-heading" className="mt-14 grid md:mt-20 gap-x-10 gap-y-6 lg:grid-cols-12">
            <h2 id="jobs-heading" className="display text-[1.75rem] text-bright lg:col-span-4 lg:text-[2.75rem]">
              What I do
            </h2>
            <ul className="border-t border-line lg:col-span-8">
              {services.jobs.map((job) => (
                <li key={job.title} className="border-b border-line py-6">
                  <h3 className="text-xl leading-snug font-medium text-bright">{job.title}</h3>
                  <p className="mt-1.5 max-w-[42rem] text-pretty">{job.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="steps-heading" className="mt-14 grid md:mt-20 gap-x-10 gap-y-6 lg:grid-cols-12">
            <h2 id="steps-heading" className="display text-[1.75rem] text-bright lg:col-span-4 lg:text-[2.75rem]">
              How it works
            </h2>
            <div className="lg:col-span-8">
              <ol className="list-decimal space-y-3 pl-6 text-lg marker:font-medium marker:text-bright">
                {services.steps.map((step) => (
                  <li key={step} className="pl-1.5 text-pretty">
                    {step}
                  </li>
                ))}
              </ol>
              <EmailButton className="mt-8" />
            </div>
          </section>

          <section aria-labelledby="review-heading" className="mt-14 grid md:mt-20 gap-x-10 gap-y-6 lg:grid-cols-12">
            <h2 id="review-heading" className="display text-[1.75rem] text-bright lg:col-span-4 lg:text-[2.75rem]">
              From a client
            </h2>
            <ClientQuote quote={clientReview} className="lg:col-span-8" />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function EmailButton({ className }: { className: string }) {
  return (
    <a href={`mailto:${profile.email}?subject=${encodeURIComponent("A freelance job")}`} className={`button print:hidden ${className}`}>
      {services.button}
    </a>
  );
}
