import bcrypt from 'bcryptjs';

async function gerarHashes() {
  const senhas = {
    'Administrador (admin123)': 'admin123',
    'Bibliotecário (biblio123)': 'biblio123',
    'Usuário (user123)': 'user123'
  };

  console.log('====================================');
  console.log('HASHES BCRYPT PARA USUÁRIOS DE TESTE');
  console.log('====================================\n');

  for (const [descricao, senha] of Object.entries(senhas)) {
    const hash = await bcrypt.hash(senha, 10);
    console.log(`${descricao}`);
    console.log(`Senha original: ${senha}`);
    console.log(`Hash: ${hash}\n`);
  }

  console.log('====================================');
  console.log('Copie os hashes acima para o arquivo database/init.sql');
  console.log('====================================');
}

gerarHashes();
