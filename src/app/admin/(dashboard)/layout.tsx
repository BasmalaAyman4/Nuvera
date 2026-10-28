import { requireStaff, getPermissions } from '@/features/access-control/server';
import { AdminShell } from '@/components/layouts/admin-shell';
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { staff } = await requireStaff();
  const permissions = await getPermissions();
  return (
    <AdminShell name={staff.display_name} permissions={permissions}>
      {children}
    </AdminShell>
  );
}
