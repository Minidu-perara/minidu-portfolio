import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <main id="main" className="shell flex flex-1 flex-col items-start justify-center py-32">
        <h1 className="display text-[clamp(2.75rem,1.2rem+6.2vw,7rem)] text-bright">There’s no page here.</h1>
        <p className="mt-5 max-w-lg text-lg">The address may have a typo, or the page has moved.</p>
        <Link href="/" className="button mt-8">
          Go to the home page
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
