import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SYNCIFY Studio",
  description: "Quotations and invoices for SYNCIFY smart home projects",
};

export const viewport: Viewport = {
  themeColor: "#0a4e49",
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
