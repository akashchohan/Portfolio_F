import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--font" });

const line = "I build sensors and AI for things people can’t sense.";

export const metadata: Metadata = {
  metadataBase: new URL("https://akashchohan.com"),
  title: { default: "Akash Chohan", template: "%s · Akash Chohan" },
  description: `${line} Edge AI Researcher at Surrey AI Imaging, Harwell Campus, England.`,
  authors: [{ name: "Akash Chohan" }],
  openGraph: { title: "Akash Chohan", description: line, type: "website", images: ["/portrait/wide/000.webp"] },
};

export const viewport: Viewport = { themeColor: "#070609", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
