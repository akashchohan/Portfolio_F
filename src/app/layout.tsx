import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Akash Chohan | Intelligent Sensing & Embedded AI",
  description: "MSc Data Science researcher specializing in intelligent sensing, embedded AI, and experimental systems. Exploring quantum sensing, edge computing, and hardware-software co-design.",
  keywords: ["Akash Chohan", "Data Science", "Embedded AI", "Intelligent Sensing", "Quantum Sensing", "Edge AI", "University of Surrey"],
  authors: [{ name: "Akash Chohan" }],
  openGraph: {
    title: "Akash Chohan | Intelligent Sensing & Embedded AI",
    description: "MSc Data Science researcher specializing in intelligent sensing, embedded AI, and experimental systems.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
