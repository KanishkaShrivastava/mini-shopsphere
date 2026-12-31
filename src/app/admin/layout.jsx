import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import AdminSidebar from "@/src/components/admin/AdminSidebar";
import { connection } from "next/server";

async function ProtectedAdminLayout({ children }) {
  await connection();

  const admin = await getAdmin();

  if (!admin) {
    redirect("/admin/admin-login");
  }

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900 transition-colors dark:bg-gray-950 dark:text-gray-100">
      <AdminSidebar />

      <main className="min-w-0 flex-1 p-6">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <p className="p-6 text-gray-600 dark:text-gray-300">
          Loading admin panel...
        </p>
      }
    >
      <ProtectedAdminLayout>
        {children}
      </ProtectedAdminLayout>
    </Suspense>
  );
}