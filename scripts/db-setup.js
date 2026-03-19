const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function main() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) { console.error('.env.local not found'); process.exit(1); }
  require('dotenv').config({ path: envPath });
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) { console.error('DATABASE_URL missing in .env.local'); process.exit(1); }

  const pool = new Pool({ connectionString: dbUrl });
  const schema = fs.readFileSync(path.resolve(process.cwd(), 'db/schema.sql'), 'utf8');
  try {
    console.log('Running schema...');
    await pool.query(schema);
    console.log('Schema created successfully.');
  } catch (e) {
    console.error('Schema error', e);
    process.exit(1);
  } finally {
    await pool.end();
  }
}
main();
