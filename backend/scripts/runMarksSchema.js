require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function parseStatements(sql) {
  return sql
    .split(';')
    .map((block) =>
      block
        .split('\n')
        .filter((line) => !line.trim().startsWith('--'))
        .join('\n')
        .trim()
    )
    .filter((statement) => statement.length > 0);
}

async function runMarksSchema() {
  const schemaPath = path.join(__dirname, '../../database/marks.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  const statements = parseStatements(sql);

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'student_erp',
  });

  try {
    for (const statement of statements) {
      await connection.query(statement);
      console.log('Executed:', statement.split('\n')[0]);
    }
    console.log('Marks schema applied successfully.');
  } finally {
    await connection.end();
  }
}

runMarksSchema().catch((err) => {
  console.error('Marks schema migration failed:', err.message);
  process.exit(1);
});
