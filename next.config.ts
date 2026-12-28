import type { NextConfig } from "next";

const SUBSTACK_URL = "https://minidu.substack.com/";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Vercel names static files itself, which wins over the links' download
      // name, so repeat it here (profile.resume.downloadName).
      {
        source: "/resume.pdf",
        headers: [{ key: "Content-Disposition", value: 'inline; filename="Minidu-Perera-Software-Engineer-CV.pdf"' }],
      },
    ];
  },

  // Routes from previous versions of the site. Everything now lives on the
  // single home page (or on Substack), so keep old links working. Temporary
  // (307) redirects so the paths can be reused later without browsers having
  // cached a permanent redirect.
  async redirects() {
    return [
      { source: "/portfolio", destination: "/", permanent: false },
      { source: "/about", destination: "/#experience", permanent: false },
      { source: "/projects", destination: "/#projects", permanent: false },
      { source: "/skills", destination: "/#skills", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
      { source: "/socials", destination: "/#contact", permanent: false },
      { source: "/writing/:path*", destination: SUBSTACK_URL, permanent: false },
      { source: "/notes/:path*", destination: SUBSTACK_URL, permanent: false },
      { source: "/Master%20Resume%20Minidu.pdf", destination: "/resume.pdf", permanent: false },
      { source: "/case-studies/smib-loan-disbursement", destination: "/case-studies/loan-disbursement", permanent: false },
    ];
  },
};

export default nextConfig;
