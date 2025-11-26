import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function resetDatabase() {
  try {
    console.log('🔧 Conectando ao MySQL...');
    
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
    });

    console.log('✅ Conectado');
    console.log('🗑️  Removendo banco antigo...');
    
    await connection.query('DROP DATABASE IF EXISTS biblioteca_digital');
    console.log('✅ Banco removido');
    
    await connection.end();
    console.log('');
    console.log('✅ Pronto! Agora execute: npm run init-db');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
}

resetDatabase();
