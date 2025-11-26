// Helper para converter queries PostgreSQL para MySQL
// PostgreSQL usa $1, $2, etc. MySQL usa ?

export function convertQuery(query, params) {
  // Converter $1, $2, etc para ?
  let mysqlQuery = query;
  let paramCount = 1;
  
  while (mysqlQuery.includes(`$${paramCount}`)) {
    mysqlQuery = mysqlQuery.replaceAll(`$${paramCount}`, '?');
    paramCount++;
  }
  
  return { query: mysqlQuery, params };
}

// Executar query e retornar resultado no formato simplificado
export async function executeQuery(pool, query, params = []) {
  const { query: mysqlQuery, params: mysqlParams } = convertQuery(query, params);
  const [rows] = await pool.query(mysqlQuery, mysqlParams);
  
  // Para INSERT/UPDATE/DELETE, retornar o resultado completo com insertId, affectedRows, etc
  // Para SELECT, retornar o array de rows diretamente
  if (Array.isArray(rows)) {
    return rows;
  }
  
  // Resultado de INSERT/UPDATE/DELETE (objeto com insertId, affectedRows, etc)
  return rows;
}
