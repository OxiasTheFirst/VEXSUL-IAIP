import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import "./globals.css";

const TITLE = "VEXSUL — Industrial Intelligence Cloud for Asset & Maintenance Operations";
const DESCRIPTION =
  "The industrial intelligence cloud used by Fortune-500 operators to manage assets, technicians, maintenance and IoT-connected equipment across every plant and branch.";
const OG_IMAGE =
  "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d81756ba-4ea0-4acb-8daf-ad19089555de/id-preview-39be7362--9bc51486-382a-4fb9-b03f-f19b38e33ffc.lovable.app-1785031733486.png";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    images: [{ url: OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0F14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
