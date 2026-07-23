import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://simplyze.io"),
  title: {
    default: "Simplyze | Decision Intelligence",
    template: "%s | Simplyze",
  },
  description:
    "See what changed, why it matters, and what to do next with Simplyze.",
  openGraph: {
    title: "Simplyze | Decision Intelligence",
    description: "See what changed, why it matters, and what to do next.",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1731,
        height: 909,
        alt: "Simplyze interactive decision dashboard and what-if scenario controls",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Simplyze | Decision Intelligence",
    description: "See what changed, why it matters, and what to do next.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
