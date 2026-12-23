import { supabase } from './supabase';

export interface Circle {
  id: string;
  name: string;
  inviteCode: string;
  isOwner: boolean;
}

export interface Member {
  userId: string;
  name: string;
}

export async function listCircles(userId: string): Promise<Circle[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('role, groups!inner(id, name, invite_code)')
    .eq('user_id', userId)
    .order('joined_at')
    .overrideTypes<{ role: string; groups: { id: string; name: string; invite_code: string } }[]>();
  if (error) throw error;
  return data.map(({ role, groups }) => ({
    id: groups.id,
    name: groups.name,
    inviteCode: groups.invite_code,
    isOwner: role === 'owner',
  }));
}

export async function listMembers(circleId: string): Promise<Member[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('user_id, display_name')
    .eq('group_id', circleId)
    .order('joined_at');
  if (error) throw error;
  return data.map((row) => ({ userId: row.user_id, name: row.display_name }));
}

export async function createCircle(name: string, memberName: string): Promise<string> {
  const { data, error } = await supabase.rpc('create_group', {
    group_name: name,
    member_name: memberName,
  });
  if (error) throw error;
  return data.id;
}

export async function joinCircle(code: string, memberName: string): Promise<string> {
  const { data, error } = await supabase.rpc('join_group', { code, member_name: memberName });
  if (error) throw error;
  if (!data?.id) throw new Error('invalid_invite_code');
  return data.id;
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
