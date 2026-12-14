import { supabase } from './supabase';

// The ticket "type" on the Contact form, matched to a category in the database.
const TYPE_TO_CATEGORY = {
  web: 'ui-ux-design',
  brand: 'branding',
  '3d': '3d-design',
  photo: 'photography',
  event: 'events',
  other: null,
};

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

  let categoryId = null;
  const slug = TYPE_TO_CATEGORY[message.type];
  if (slug) {
    const { data } = await supabase.from('categories').select('id').eq('slug', slug).maybeSingle();
    categoryId = data?.id ?? null;
  }

  const { error } = await supabase.from('messages').insert({
    name: message.name,
    email: message.email,
    category_id: categoryId,
    message: message.message,
    ticket_no: message.ticketNo,
  });
  if (error) throw error;
  return { saved: true };
}
