// Teste simples para verificar se executeQuery funciona

import pool from './src/config/database.js';
import { executeQuery } from './src/utils/mysql-helper.js';

async function test() {
  try {
    console.log('🧪 Testando executeQuery...');
    
    // Teste 1: Query simples
    const result1 = await executeQuery(pool, 'SELECT 1 AS test');
    console.log('✅ Teste 1 passou:', result1.rows);
    
    // Teste 2: Query com parâmetros PostgreSQL style
    const result2 = await executeQuery(pool, 'SELECT $1 AS numero, $2 AS texto', [42, 'teste']);
    console.log('✅ Teste 2 passou:', result2.rows);
    
    // Teste 3: Buscar usuário admin
    const result3 = await executeQuery(pool, 
      'SELECT id_usuario, nome, email FROM usuarios WHERE email = $1',
      ['admin@biblioteca.com']
    );
    console.log('✅ Teste 3 passou:', result3.rows);
    
    console.log('\n🎉 Todos os testes passaram!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro nos testes:', error);
    process.exit(1);
  }
}

test();
