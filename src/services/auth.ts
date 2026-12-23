import { stopSharing } from './locations';
import { supabase } from './supabase';

export function onUserChange(callback: (userId: string | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user.id ?? null);
  });
  return () => data.subscription.unsubscribe();
}

export function setAutoRefresh(enabled: boolean) {
  if (enabled) supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) throw error;
  return { needsConfirmation: !data.session };
}

export async function getEmail() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.email ?? '';
}

export async function changePassword(email: string, current: string, next: string) {
  await signIn(email, current);
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) throw error;
  await supabase.auth.signOut({ scope: 'others' });
}

export async function deleteAccount() {
  const { error } = await supabase.rpc('delete_account');
  if (error) throw error;
  await supabase.auth.signOut({ scope: 'local' });
}

export async function signOut(userId: string) {
  await stopSharing(userId);
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}
