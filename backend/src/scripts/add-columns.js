import mysql from 'mysql2/promise';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function addColumns() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'biblioteca_digital',
    multipleStatements: true
  });

  try {
    const sql = fs.readFileSync(
      join(__dirname, '../../../database/add-columns.sql'),
      'utf8'
    );

    console.log('Adicionando colunas...');
    await connection.query(sql);
    console.log('✅ Colunas adicionadas com sucesso!');
  } catch (error) {
    console.error('Erro:', error.message);
  } finally {
    await connection.end();
  }
}

addColumns();
