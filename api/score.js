import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { player_id, score } = req.body;

  if (typeof player_id !== 'string' || !player_id.trim() || !Number.isInteger(score)) {
    return res.status(400).json({ error: 'Invalid data' });
  }

  const { error } = await supabase
    .from('scores')
    .insert({ player_id: player_id.trim(), score });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(201).json({ ok: true });
}