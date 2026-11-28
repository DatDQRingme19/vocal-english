import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig, VocabWord } from '../types';

const WORDS_STORAGE_KEY = 'vocab_daily_words_v1';
const SUPABASE_CONFIG_KEY = 'vocab_daily_supabase_config_v1';

interface SupabaseRow {
  id: string;
  date: string;
  english: string;
  vietnamese: string;
  pronunciation: string | null;
  note: string | null;
  created_at: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }

  try {
    const raw = localStorage.getItem(SUPABASE_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseConfig;
    if (parsed.url?.trim() && parsed.anonKey?.trim()) {
      return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
    }
  } catch {
    return null;
  }
  return null;
}

export function isEnvSupabaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL?.trim() &&
      import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
  );
}

export function saveSupabaseConfig(config: SupabaseConfig | null): void {
  if (!config || !config.url.trim() || !config.anonKey.trim()) {
    localStorage.removeItem(SUPABASE_CONFIG_KEY);
    return;
  }
  localStorage.setItem(
    SUPABASE_CONFIG_KEY,
    JSON.stringify({
      url: config.url.trim(),
      anonKey: config.anonKey.trim(),
    })
  );
}

function getSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.anonKey);
}

export function loadLocalWords(): VocabWord[] {
  try {
    const raw = localStorage.getItem(WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as VocabWord[];
  } catch {
    return [];
  }
}

export function saveLocalWords(words: VocabWord[]): void {
  localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(words));
}

function rowToWord(row: SupabaseRow): VocabWord {
  return {
    id: row.id,
    date: row.date,
    english: row.english,
    vietnamese: row.vietnamese,
    pronunciation: row.pronunciation ?? '',
    note: row.note ?? '',
    createdAt: row.created_at,
  };
}

function wordToRow(word: VocabWord): SupabaseRow {
  return {
    id: word.id,
    date: word.date,
    english: word.english,
    vietnamese: word.vietnamese,
    pronunciation: word.pronunciation,
    note: word.note,
    created_at: word.createdAt,
  };
}

export async function fetchWordsFromCloud(): Promise<{
  words: VocabWord[] | null;
  error: string | null;
}> {
  const client = getSupabaseClient();
  if (!client) return { words: null, error: null };

  const { data, error } = await client
    .from('vocab_words')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { words: null, error: error.message };
  }

  const words = (data as SupabaseRow[]).map(rowToWord);
  saveLocalWords(words);
  return { words, error: null };
}

export async function upsertWordToCloud(word: VocabWord): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { error } = await client
    .from('vocab_words')
    .upsert(wordToRow(word), { onConflict: 'id' });

  return error ? error.message : null;
}

export async function deleteWordFromCloud(id: string): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { error } = await client.from('vocab_words').delete().eq('id', id);
  return error ? error.message : null;
}

export async function pushAllWordsToCloud(words: VocabWord[]): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return 'Chưa cấu hình Supabase.';
  if (words.length === 0) return null;

  const { error } = await client
    .from('vocab_words')
    .upsert(words.map(wordToRow), { onConflict: 'id' });

  return error ? error.message : null;
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
