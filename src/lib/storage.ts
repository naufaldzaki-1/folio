import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ConfigError } from "@/lib/error-message";

let cachedClient: { key: string; client: SupabaseClient } | null = null;
let verifiedBucket: { key: string; until: number } | null = null;

// All user documents (uploaded CVs and generated CV PDFs) live in one private
// bucket, separated by key prefix. The server never exposes a public URL; bytes
// are streamed through an authenticated route instead.
export function storageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET ?? "folio-cvs";
}

function storageClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new ConfigError("Konfigurasi Supabase Storage belum lengkap.");
  const cacheKey = `${url}|${key}`;
  if (!cachedClient || cachedClient.key !== cacheKey) {
    cachedClient = {
      key: cacheKey,
      client: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
    };
  }
  return cachedClient.client;
}

export function privateStorage() {
  return storageClient().storage.from(storageBucket());
}

// A public bucket would expose every user's CV to the internet, so an existing
// public bucket is treated as a configuration error instead of being used.
export async function ensurePrivateBucket() {
  const bucket = storageBucket();
  const client = storageClient();
  const cacheKey = `${cachedClient?.key ?? ""}|${bucket}`;
  if (verifiedBucket && verifiedBucket.key === cacheKey && Date.now() < verifiedBucket.until) {
    return;
  }
  const { data, error } = await client.storage.getBucket(bucket);
  if (error || !data || data.public) {
    verifiedBucket = null;
    throw new ConfigError("Bucket CV tidak tersedia atau bukan private. Periksa konfigurasi Storage.");
  }
  verifiedBucket = { key: cacheKey, until: Date.now() + 60_000 };
}

export async function uploadPrivate(path: string, body: Buffer, contentType: string) {
  const { error } = await privateStorage().upload(path, body, { contentType, upsert: true });
  if (error) throw new Error("Gagal menyimpan dokumen secara privat.");
}

export async function downloadPrivate(path: string) {
  const { data, error } = await privateStorage().download(path);
  if (error || !data) throw new Error("Dokumen tidak ditemukan di storage.");
  return Buffer.from(await data.arrayBuffer());
}

export async function removePrivate(paths: string[]) {
  if (!paths.length) return;
  await privateStorage().remove(paths).catch(() => undefined);
}
