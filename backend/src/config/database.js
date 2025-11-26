import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Configuração do pool de conexões MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'biblioteca_digital',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Teste de conexão
pool.getConnection()
  .then((connection) => {
    console.log('✅ Conectado ao MySQL');
    connection.release();
  })
  .catch((err) => {
    console.error('❌ Erro ao conectar no MySQL:', err.message);
    console.error('💡 Verifique se o MySQL está rodando e as credenciais no .env estão corretas');
  });

export default pool;
