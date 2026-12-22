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

export async function signOut(userId: string) {
  await stopSharing(userId);
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}
