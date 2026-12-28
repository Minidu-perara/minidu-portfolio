"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { navItems, profile } from "@/content/profile";
import { onScrollFrame } from "@/lib/scroll";

const linkClass = "flex min-h-11 items-center text-[0.9375rem] font-medium text-bright/85 underline-offset-[0.4em] hover:text-bright hover:underline";
const menuItems = [...navItems.map(({ id, label }) => ({ label, href: `/#${id}` })), { label: "Freelance work", href: "/services" }];

/**
 * Fixed header: links on wide screens, one menu button on phones. The hero
 * already shows the name and the CV button, so the bar only repeats them
 * (`after-hero` in globals.css) once the hero has gone.
 */
export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDialogElement>(null);

  // Clear over the gradient at the top, solid once text runs under it.
  useEffect(
    () =>
      onScrollFrame(() => {
        const header = headerRef.current;
        if (!header) return;
        const hero = document.getElementById("top");
        header.dataset.scrolled = String(window.scrollY > 16);
        header.dataset.named = String(!hero || window.scrollY > hero.offsetHeight / 2);
      }),
    [],
  );

  const closeMenu = () => menuRef.current?.close();

  return (
    <header
      ref={headerRef}
      className="site-header fixed inset-x-0 top-0 z-50 border-b border-transparent pt-[env(safe-area-inset-top,0px)] transition-colors duration-200 data-[scrolled=true]:border-line data-[scrolled=true]:bg-ink/85 data-[scrolled=true]:backdrop-blur-lg print:hidden"
    >
      <nav aria-label="Main" className="shell flex h-(--bar) max-w-none items-center justify-between gap-2">
        <Link href="/#top" aria-label={`${profile.name}, home`} className="after-hero flex min-h-11 items-center text-[1.0625rem] font-medium tracking-tight whitespace-nowrap text-bright">
          {profile.name}
        </Link>

        <ul className="hidden items-center gap-5 whitespace-nowrap md:flex lg:gap-7">
          {navItems.map((item) => (
            <li key={item.id}>
              <a href={`/#${item.id}`} className={linkClass}>
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <a href={profile.resume.href} download={profile.resume.downloadName} className="button button-quiet text-[0.9375rem]">
              Download CV
            </a>
          </li>
        </ul>

        <div className="flex items-center gap-2 md:hidden">
          <a href={profile.resume.href} download={profile.resume.downloadName} className="after-hero button button-quiet min-h-11 px-3.5 py-0 text-[0.9375rem] whitespace-nowrap">
            Download CV
          </a>
          <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menuRef.current?.showModal()} className="menu-button" />
        </div>
      </nav>

      {/* The wheel belongs to the menu while it is open, not to the page's smooth scroll. */}
      <dialog ref={menuRef} aria-label="Menu" data-lenis-prevent className="menu">
        <div className="relative flex min-h-full flex-col">
          <div className="shell flex h-(--bar) shrink-0 items-center justify-between">
            <span className="text-[1.0625rem] font-medium tracking-tight">{profile.name}</span>
            <button type="button" aria-label="Close menu" onClick={closeMenu} className="menu-button menu-close" />
          </div>
          <ul className="shell py-6">
            {menuItems.map(({ label, href }, i) => (
              <li key={href} className="menu-item" style={{ "--i": i } as React.CSSProperties}>
                <Link href={href} onClick={closeMenu} className="display flex min-h-14 items-center text-[2.25rem] active:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="actions shell mt-auto pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <a href={`mailto:${profile.email}`} className="button">
              Email me
            </a>
            <a href={profile.resume.href} download={profile.resume.downloadName} className="button button-quiet">
              Download CV
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
