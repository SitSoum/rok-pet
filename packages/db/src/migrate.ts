import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';

const url = process.env.DATABASE_URL ?? 'postgres://rokpet:rokpet@127.0.0.1:5433/rokpet';
const sql = postgres(url, { max: 1 });
await migrate(drizzle(sql), { migrationsFolder: new URL('../migrations', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') });
await sql.end();
console.log('migrations applied');
