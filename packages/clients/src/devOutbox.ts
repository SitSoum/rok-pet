import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Development only: emails and phone codes land as text files in <repo>/.data/outbox.
export async function saveDevMessage(name: string, text: string): Promise<void> {
  if (process.env.NODE_ENV === 'production') throw new Error('the outbox folder is for development only');
  const dir = process.env.LOCAL_OUTBOX_DIR ?? path.resolve(process.cwd(), '..', '..', '.data', 'outbox');
  await mkdir(dir, { recursive: true });
  const file = `${new Date().toISOString().replace(/[:.]/g, '-')}-${name.replace(/[^a-z0-9+]/gi, '_')}.txt`;
  await writeFile(path.join(dir, file), text);
  console.log(`[outbox] ${file}`);
}
