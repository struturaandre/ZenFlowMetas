
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dbvgcoucktsceszznwbk.supabase.co';
const supabaseKey = 'sb_publishable_uJMAZyQ93NiUpia9TwQ96Q_n_Aupywa';

export const supabase = createClient(supabaseUrl, supabaseKey);
