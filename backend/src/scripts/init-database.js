import mysql from 'mysql2/promise';
import { readFileSync } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

async function initDatabase() {
  try {
    console.log('🔧 Conectando ao MySQL...');
    
    // Conectar sem especificar database para criar o banco
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      multipleStatements: true
    });

    console.log('✅ Conectado ao MySQL');
    console.log('📝 Lendo script SQL...');

    // Ler o arquivo SQL
    const sqlScript = readFileSync('../database/init-mysql.sql', 'utf8');

    console.log('⚙️  Executando script...');
    
    // Executar o script
    await connection.query(sqlScript);

    console.log('✅ Banco de dados criado com sucesso!');
    console.log('');
    console.log('📊 Verificando dados inseridos...');

    // Conectar ao banco criado
    const db = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: 'biblioteca_digital'
    });

    const [usuarios] = await db.query('SELECT COUNT(*) as total FROM usuarios');
    const [livros] = await db.query('SELECT COUNT(*) as total FROM livros');
    const [autores] = await db.query('SELECT COUNT(*) as total FROM autores');
    const [categorias] = await db.query('SELECT COUNT(*) as total FROM categorias');

    console.log(`✅ ${usuarios[0].total} usuários criados`);
    console.log(`✅ ${livros[0].total} livros criados`);
    console.log(`✅ ${autores[0].total} autores criados`);
    console.log(`✅ ${categorias[0].total} categorias criadas`);
    console.log('');
    console.log('🎉 Sistema pronto para uso!');
    console.log('');
    console.log('🔐 Credenciais de teste:');
    console.log('   Admin:        admin@biblioteca.com / admin123');
    console.log('   Bibliotecário: bibliotecario@biblioteca.com / biblio123');
    console.log('   Usuário:      joao@email.com / user123');

    await connection.end();
    await db.end();
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
}

initDatabase();
