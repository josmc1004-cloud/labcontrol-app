import { createClient } from '@supabase/supabase-js';

// La URL y la clave "publishable" son públicas por diseño: la seguridad real
// la da Row Level Security en la base de datos (cada usuario ve solo lo suyo).
const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://qalrmilemmggcflwugbs.supabase.co';
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_8Belv6X3rnQagMyKrt8gDQ_j7SFe5Y4';

export const supabase = createClient(url, key);
