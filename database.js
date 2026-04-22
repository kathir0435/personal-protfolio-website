const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const connectDB = async () => {
  try {
    await pool.query('SELECT NOW()');
    console.log('PostgreSQL connected');
    await createTables();
  } catch (err) {
    console.error('DB connection error:', err);
    process.exit(1);
  }
};

const createTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id        SERIAL PRIMARY KEY,
      title     VARCHAR(120)  NOT NULL,
      slug      VARCHAR(120)  UNIQUE NOT NULL,
      summary   TEXT          NOT NULL,
      body      TEXT,
      tags      TEXT[]        DEFAULT '{}',
      github    VARCHAR(255),
      demo      VARCHAR(255),
      featured  BOOLEAN       DEFAULT false,
      created_at TIMESTAMPTZ  DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id        SERIAL PRIMARY KEY,
      name      VARCHAR(100) NOT NULL,
      email     VARCHAR(200) NOT NULL,
      message   TEXT         NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Seed sample projects if table is empty
  const { rowCount } = await pool.query('SELECT 1 FROM projects LIMIT 1');
  if (rowCount === 0) {
    await pool.query(`
      INSERT INTO projects (title, slug, summary, tags, github, demo, featured) VALUES
      ('ShopFlow', 'shopflow', 'Full-stack marketplace with Stripe payments', ARRAY['Next.js','PostgreSQL','Stripe'], 'https://github.com/alexr/shopflow', 'https://shopflow.vercel.app', true),
      ('Docly', 'docly', 'Chat with any PDF using RAG + OpenAI', ARRAY['React','Python','Pinecone'], 'https://github.com/alexr/docly', 'https://docly.app', true),
      ('AuthKit', 'authkit', 'Drop-in OAuth2 microservice', ARRAY['TypeScript','Docker','Redis'], 'https://github.com/alexr/authkit', null, false)
    `);
    console.log('Seeded sample projects');
  }
};

module.exports = { pool, connectDB };
