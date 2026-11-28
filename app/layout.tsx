
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Versatile Invoice",
  description:
    "Aplikasi pengelolaan invoice penjualan Versatile Packing Supplier.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}