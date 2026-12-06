
import type { Metadata } from "next";
import AppSidebar from "@/components/app-sidebar";
import AppHeader from "@/components/app-header";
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
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <AppSidebar />

        <main className="min-h-screen pt-16 md:ml-[260px] md:pt-0">
          <AppHeader />

          {children}
        </main>
      </body>
    </html>
  );
}
