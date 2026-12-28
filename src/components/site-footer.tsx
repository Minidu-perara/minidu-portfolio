import Link from "next/link";
import { profile } from "@/content/profile";

const linkClass = "inline-flex min-h-11 items-center underline decoration-dim decoration-1 underline-offset-[0.3em] hover:text-bright hover:decoration-bright";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-col gap-x-10 gap-y-2 py-8 md:flex-row md:items-center md:justify-between">
        <p>
          {profile.name}, {profile.location}
        </p>
        <ul className="flex flex-wrap gap-x-7">
          {profile.footerLinks.map(({ label, href }) => (
            <li key={label}>
              <a href={href} className={linkClass}>
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/services" className={linkClass}>
              Freelance work
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
