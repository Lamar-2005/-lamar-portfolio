import { supabase } from './supabase';

/**
 * Saves a contact-form message to the Supabase table `messages`.
 * Until Supabase keys are added (.env.local) it only logs the message,
 * so the form can still be tested.
 */
export async function sendMessage(message) {
  if (!supabase) {
    // eslint-disable-next-line no-console
    console.info('[contact] Supabase is not connected yet. Message not saved:', message);
    await new Promise((r) => setTimeout(r, 700));
    return { saved: false };
  }
  const { error } = await supabase.from('messages').insert({
    name: message.name,
    email: message.email,
    project_type: message.type,
    message: message.message,
    ticket_no: message.ticketNo,
  });
  if (error) throw error;
  return { saved: true };
}
