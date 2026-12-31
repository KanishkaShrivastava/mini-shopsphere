import Navbar from "@/src/components/Navbar";
import { CartProvider } from "@/src/context/cartContext";
import { AuthProvider } from "@/src/context/AuthContext";


import { ThemeProvider } from "@/src/context/ThemeContext";
import "./globals.css";

export const metadata = {
  title: {
    default: "Mini ShopSphere",
    template: "%s | Mini ShopSphere",
  },
  description:
    "Full-stack e-commerce store built with Next.js, JavaScript, and MongoDB.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white text-gray-900 dark:bg-slate-950 dark:text-gray-100 transition-colors duration-300">
        <ThemeProvider>
          <CartProvider>
            <AuthProvider>
              <Navbar />

              <main className="flex-1">
                {children}
              </main>

              <footer className="
                border-t border-gray-200
                bg-white text-gray-500
                dark:border-slate-700
                dark:bg-slate-900 dark:text-gray-400
                py-6 text-center text-sm
                transition-colors duration-300
              ">
                Mini ShopSphere — Built with Next.js,
                JavaScript &amp; MongoDB
              </footer>
            </AuthProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}