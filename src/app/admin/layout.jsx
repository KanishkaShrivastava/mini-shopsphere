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
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />

      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={<p>Loading admin panel...</p>}>
      <ProtectedAdminLayout>
        {children}
      </ProtectedAdminLayout>
    </Suspense>
  );
}