import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/src/components/Navbar";
import { CartProvider } from "@/src/context/cartContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini ShopSphere",
  description: "Full-stack e-commerce store built with Next.js, TypeScript, and MongoDB.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <CartProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-500">
            Mini ShopSphere — Built with Next.js, TypeScript &amp; MongoDB
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
