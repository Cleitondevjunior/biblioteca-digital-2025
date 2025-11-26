// Teste do convertQuery

import { convertQuery } from './src/utils/mysql-helper.js';

const testQuery = 'SELECT * FROM test WHERE id = $1 ORDER BY name DESC LIMIT $2 OFFSET $3';
const testParams = [5, 3, 0];

console.log('Query Original:', testQuery);
console.log('Params:', testParams);

const { query: convertedQuery, params: convertedParams } = convertQuery(testQuery, testParams);

console.log('\nQuery Convertida:', convertedQuery);
console.log('Params Convertidos:', convertedParams);

// Verificar se todas as conversões foram feitas
if (convertedQuery.includes('$')) {
  console.log('\n❌ ERRO: Ainda há $ na query!');
  const matches = convertedQuery.match(/\$\d+/g);
  console.log('Marcadores não convertidos:', matches);
} else {
  console.log('\n✅ Conversão bem-sucedida!');
}
