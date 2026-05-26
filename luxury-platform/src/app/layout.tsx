import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LUXE ELITE | Where Extraordinary Becomes Everyday",
  description: "Premium luxury services platform connecting discerning clients with world-class suppliers. Concierge, travel, shopping, and lifestyle management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-luxury-black">
        {children}
      </body>
    </html>
  );
}
