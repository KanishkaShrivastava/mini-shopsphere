import Navbar from "@/src/components/Navbar";
import { CartProvider } from "@/src/context/cartContext";
import { AuthProvider } from "@/src/context/AuthContext";
import "./globals.css";

export const metadata = {
  title: {
    default: "Mini ShopSphere",
    template: "%s | Mini ShopSphere",
  },
  description: "Full-stack e-commerce store built with Next.js, JavaScript, and MongoDB.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <CartProvider>
          <AuthProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-500">
            Mini ShopSphere — Built with Next.js, JavaScript &amp; MongoDB
          </footer>
          </AuthProvider>
          </CartProvider>
      </body>
    </html>
  );
}
