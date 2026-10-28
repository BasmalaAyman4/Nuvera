import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Permission } from './permissions';
export const requireStaff = cache(async () => {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: staff, error } = await client
    .from('staff_accounts')
    .select('user_code,display_name,is_active')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error || !staff?.is_active) redirect('/admin/login?error=access');
  return { client, user, staff };
});
export async function requirePermission(permission: Permission) {
  const ctx = await requireStaff();
  const { data, error } = await ctx.client.rpc('has_permission', {
    required_permission: permission,
  });
  if (error || !data)
    throw new Error('You do not have permission for this operation.');
  return ctx;
}
export async function getPermissions() {
  const { client, user } = await requireStaff();
  const { data, error } = await client
    .from('user_roles')
    .select('role_permissions:roles(role_permissions(permission_code))')
    .eq('user_id', user.id);
  if (error) throw new Error('Unable to load permissions.');
  return new Set(
    data.flatMap(
      (row) =>
        row.role_permissions?.role_permissions.map((p) => p.permission_code) ??
        [],
    ),
  );
}
