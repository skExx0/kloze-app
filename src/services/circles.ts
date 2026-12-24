import { supabase } from './supabase';

export interface Circle {
  id: string;
  name: string;
  inviteCode: string;
  isOwner: boolean;
  requiresApproval: boolean;
}

export interface Member {
  userId: string;
  name: string;
  sharesExact: boolean;
}

export interface JoinRequest {
  userId: string;
  name: string;
}

export async function listCircles(userId: string): Promise<Circle[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('role, groups!inner(id, name, invite_code, requires_approval)')
    .eq('user_id', userId)
    .order('joined_at')
    .overrideTypes<
      {
        role: string;
        groups: { id: string; name: string; invite_code: string; requires_approval: boolean };
      }[]
    >();
  if (error) throw error;
  return data.map(({ role, groups }) => ({
    id: groups.id,
    name: groups.name,
    inviteCode: groups.invite_code,
    isOwner: role === 'owner',
    requiresApproval: groups.requires_approval,
  }));
}

export async function listMembers(circleId: string): Promise<Member[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('user_id, display_name, shares_exact')
    .eq('group_id', circleId)
    .order('joined_at');
  if (error) throw error;
  return data.map((row) => ({
    userId: row.user_id,
    name: row.display_name,
    sharesExact: row.shares_exact,
  }));
}

export async function createCircle(name: string, memberName: string): Promise<string> {
  const { data, error } = await supabase.rpc('create_group', {
    group_name: name,
    member_name: memberName,
  });
  if (error) throw error;
  return data.id;
}

export async function joinCircle(code: string, memberName: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('join_group', { code, member_name: memberName });
  if (error) throw error;
  if (data.status === 'invalid') throw new Error('invalid_invite_code');
  return data.status === 'joined' ? data.id : null;
}

export async function leaveCircle(circle: Circle, userId: string) {
  const { error } = circle.isOwner
    ? await supabase.from('groups').delete().eq('id', circle.id)
    : await supabase.from('group_members').delete().eq('group_id', circle.id).eq('user_id', userId);
  if (error) throw error;
}

export async function removeMember(circleId: string, userId: string) {
  const { error } = await supabase.rpc('remove_member', {
    target_group: circleId,
    target_user: userId,
  });
  if (error) throw error;
}

export async function regenerateInviteCode(circleId: string) {
  const { error } = await supabase.rpc('regenerate_invite_code', { target_group: circleId });
  if (error) throw error;
}

export async function listRequests(circleId: string): Promise<JoinRequest[]> {
  const { data, error } = await supabase
    .from('join_requests')
    .select('user_id, display_name')
    .eq('group_id', circleId)
    .order('requested_at');
  if (error) throw error;
  return data.map((row) => ({ userId: row.user_id, name: row.display_name }));
}

export async function countOwnRequests(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('join_requests')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (error) throw error;
  return count ?? 0;
}

export async function approveRequest(circleId: string, userId: string) {
  const { error } = await supabase.rpc('approve_request', {
    target_group: circleId,
    target_user: userId,
  });
  if (error) throw error;
}

export async function rejectRequest(circleId: string, userId: string) {
  const { error } = await supabase
    .from('join_requests')
    .delete()
    .eq('group_id', circleId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function setRequiresApproval(circleId: string, requiresApproval: boolean) {
  const { error } = await supabase
    .from('groups')
    .update({ requires_approval: requiresApproval })
    .eq('id', circleId);
  if (error) throw error;
}

export async function setSharesExact(circleId: string, userId: string, sharesExact: boolean) {
  const { error } = await supabase
    .from('group_members')
    .update({ shares_exact: sharesExact })
    .eq('group_id', circleId)
    .eq('user_id', userId);
  if (error) throw error;
}
