import pool from '../config/database.js';
import { executeQuery } from '../utils/mysql-helper.js';
import bcrypt from 'bcryptjs';

const nomesPrimeiro = [
  'João', 'Maria', 'Pedro', 'Ana', 'Carlos', 'Julia', 'Lucas', 'Beatriz', 'Rafael', 'Camila',
  'Fernando', 'Larissa', 'Gabriel', 'Patricia', 'Ricardo', 'Amanda', 'Rodrigo', 'Fernanda', 'Bruno', 'Mariana',
  'Diego', 'Carolina', 'Felipe', 'Juliana', 'Gustavo', 'Leticia', 'Thiago', 'Vanessa', 'Vinicius', 'Aline'
];

const sobrenomes = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes',
  'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Rocha', 'Almeida', 'Nascimento', 'Araujo', 'Melo', 'Barbosa',
  'Cardoso', 'Dias', 'Castro', 'Campos', 'Freitas', 'Cavalcanti', 'Monteiro', 'Mendes', 'Barros', 'Pinto'
];

const livrosTitulos = [
  'A Revolução dos Bichos', 'O Senhor dos Anéis', 'Harry Potter', 'O Hobbit', 'Cem Anos de Solidão',
  'O Pequeno Príncipe', 'O Código Da Vinci', 'A Menina que Roubava Livros', 'O Alquimista', 'A Culpa é das Estrelas',
  'Percy Jackson', 'As Crônicas de Nárnia', 'Orgulho e Preconceito', 'O Diário de Anne Frank', 'A Metamorfose',
  'O Retrato de Dorian Gray', 'Drácula', 'Frankenstein', 'O Morro dos Ventos Uivantes', 'Jane Eyre',
  'Os Miseráveis', 'O Conde de Monte Cristo', 'A Divina Comédia', 'Dom Quixote', 'Memórias Póstumas de Brás Cubas'
];

const autoresNomes = [
  'George Orwell', 'J.R.R. Tolkien', 'J.K. Rowling', 'Gabriel García Márquez', 'Antoine de Saint-Exupéry',
  'Dan Brown', 'Markus Zusak', 'Paulo Coelho', 'John Green', 'Rick Riordan',
  'C.S. Lewis', 'Jane Austen', 'Anne Frank', 'Franz Kafka', 'Oscar Wilde',
  'Bram Stoker', 'Mary Shelley', 'Emily Brontë', 'Charlotte Brontë', 'Victor Hugo',
  'Alexandre Dumas', 'Dante Alighieri', 'Miguel de Cervantes', 'Machado de Assis', 'José Saramago'
];

const categorias = [
  'Ficção', 'Romance', 'Fantasia', 'Aventura', 'Terror', 'Suspense', 'Drama', 'Poesia',
  'História', 'Biografia', 'Ciência', 'Filosofia', 'Autoajuda', 'Tecnologia', 'Infantil'
];

const acoes = [
  'LOGIN', 'LOGOUT', 'CADASTRO DE USUÁRIO', 'ATUALIZAR PERFIL',
  'CRIAR LIVRO', 'ATUALIZAR LIVRO', 'DELETAR LIVRO',
  'CRIAR AUTOR', 'ATUALIZAR AUTOR', 'DELETAR AUTOR',
  'CRIAR CATEGORIA', 'ATUALIZAR CATEGORIA', 'DELETAR CATEGORIA',
  'CRIAR EMPRÉSTIMO', 'DEVOLUÇÃO DE LIVRO', 'RENOVAR EMPRÉSTIMO',
  'VISUALIZAR CATÁLOGO', 'BUSCAR LIVRO', 'VISUALIZAR LOGS'
];

const ips = ['192.168.1.', '10.0.0.', '172.16.0.', '192.168.0.'];
const userAgents = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
  'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
];

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function popularBanco() {
  console.log('🚀 Iniciando população do banco de dados...\n');
  
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    console.log('✅ Transação iniciada\n');

    // 1. CRIAR USUÁRIOS (100 usuários)
    console.log('📝 Criando 100 usuários...');
    const passwordHash = await bcrypt.hash('senha123', 10);
    const usuarioIds = [];
    
    for (let i = 0; i < 100; i++) {
      const nome = `${randomItem(nomesPrimeiro)} ${randomItem(sobrenomes)}`;
      const email = `${nome.toLowerCase().replace(' ', '.')}${i}@email.com`;
      
      const result = await executeQuery(connection,
        'INSERT INTO usuarios (nome, email, password_hash, telefone, is_admin, is_bibliotecario) VALUES ($1, $2, $3, $4, $5, $6)',
        [nome, email, passwordHash, `(11) 9${randomInt(1000, 9999)}-${randomInt(1000, 9999)}`, false, i < 10]
      );
      usuarioIds.push(result.rows.insertId);
    }
    console.log(`✅ ${usuarioIds.length} usuários criados\n`);

    // 2. CRIAR AUTORES (50 autores)
    console.log('📚 Criando 50 autores...');
    const autorIds = [];
    
    for (let i = 0; i < 50; i++) {
      const result = await executeQuery(connection,
        'INSERT INTO autores (nome, data_nascimento, nacionalidade) VALUES ($1, $2, $3)',
        [
          i < autoresNomes.length ? autoresNomes[i] : `${randomItem(nomesPrimeiro)} ${randomItem(sobrenomes)}`,
          randomDate(new Date(1900, 0, 1), new Date(1990, 0, 1)).toISOString().split('T')[0],
          randomItem(['Brasileiro', 'Americano', 'Inglês', 'Francês', 'Alemão', 'Espanhol', 'Italiano'])
        ]
      );
      autorIds.push(result.rows.insertId);
    }
    console.log(`✅ ${autorIds.length} autores criados\n`);

    // 3. CRIAR CATEGORIAS (20 categorias) - buscar existentes primeiro
    console.log('🏷️  Criando/Buscando 20 categorias...');
    const categoriaIds = [];
    
    // Primeiro buscar categorias existentes
    const categoriasExistentes = await executeQuery(connection, 'SELECT id_categoria FROM categorias');
    if (categoriasExistentes.rows.length > 0) {
      categoriasExistentes.rows.forEach(cat => categoriaIds.push(cat.id_categoria));
      console.log(`   ℹ️  ${categoriasExistentes.rows.length} categorias já existem`);
    }
    
    // Criar novas se necessário
    for (let i = categoriaIds.length; i < 20; i++) {
      const descricao = `${randomItem(['Ficção', 'Não-Ficção', 'Literatura', 'Técnico', 'Acadêmico'])} ${i + 1}`;
      try {
        const result = await executeQuery(connection,
          'INSERT INTO categorias (descricao) VALUES ($1)',
          [descricao]
        );
        categoriaIds.push(result.rows.insertId);
      } catch (err) {
        // Se der erro de duplicata, apenas continuar
        if (err.code !== 'ER_DUP_ENTRY') throw err;
      }
    }
    console.log(`✅ Total de ${categoriaIds.length} categorias disponíveis\n`);

    // 4. CRIAR LIVROS (300 livros)
    console.log('📖 Criando 300 livros...');
    const livroIds = [];
    
    for (let i = 0; i < 300; i++) {
      const titulo = i < livrosTitulos.length ? livrosTitulos[i] : `${randomItem(livrosTitulos)} - Vol. ${i + 1}`;
      const isbn = `978-${randomInt(10, 99)}-${randomInt(1000, 9999)}-${randomInt(100, 999)}-${randomInt(0, 9)}`;
      const quantidade = randomInt(1, 15);
      
      const result = await executeQuery(connection,
        'INSERT INTO livros (titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel) VALUES ($1, $2, $3, $4, $5)',
        [titulo, isbn, randomInt(1950, 2024), quantidade, quantidade]
      );
      
      const livroId = result.rows.insertId;
      livroIds.push(livroId);
      
      // Associar 1-3 autores
      const numAutores = randomInt(1, 3);
      const autoresSelecionados = new Set();
      for (let j = 0; j < numAutores; j++) {
        autoresSelecionados.add(randomItem(autorIds));
      }
      
      for (const autorId of autoresSelecionados) {
        await executeQuery(connection,
          'INSERT INTO livro_autor (id_livro, id_autor) VALUES ($1, $2)',
          [livroId, autorId]
        );
      }
      
      // Associar 1-2 categorias
      const numCategorias = randomInt(1, 2);
      const categoriasSelecionadas = new Set();
      for (let j = 0; j < numCategorias; j++) {
        categoriasSelecionadas.add(randomItem(categoriaIds));
      }
      
      for (const categoriaId of categoriasSelecionadas) {
        await executeQuery(connection,
          'INSERT INTO categorias_livros (id_livro, id_categoria) VALUES ($1, $2)',
          [livroId, categoriaId]
        );
      }
    }
    console.log(`✅ ${livroIds.length} livros criados\n`);

    // 5. CRIAR EMPRÉSTIMOS (400 empréstimos)
    console.log('📤 Criando 400 empréstimos...');
    let emprestimosCount = 0;
    const startDate = new Date(2024, 0, 1);
    const endDate = new Date();
    
    for (let i = 0; i < 400; i++) {
      const usuarioId = randomItem(usuarioIds);
      const livroId = randomItem(livroIds);
      const dataEmprestimo = randomDate(startDate, endDate);
      const status = Math.random() > 0.3 ? 'devolvido' : 'ativo';
      const dataDevolucao = status === 'devolvido' ? randomDate(dataEmprestimo, endDate) : null;
      
      await executeQuery(connection,
        'INSERT INTO emprestimos (id_usuario, id_livro, data_emprestimo, data_devolucao, status) VALUES ($1, $2, $3, $4, $5)',
        [usuarioId, livroId, dataEmprestimo.toISOString().slice(0, 19).replace('T', ' '), 
         dataDevolucao ? dataDevolucao.toISOString().slice(0, 19).replace('T', ' ') : null, status]
      );
      emprestimosCount++;
    }
    console.log(`✅ ${emprestimosCount} empréstimos criados\n`);

    // 6. CRIAR LOGS (1200 logs)
    console.log('📊 Criando 1200 logs de acesso...');
    let logsCount = 0;
    
    for (let i = 0; i < 1200; i++) {
      const usuarioId = randomItem(usuarioIds);
      const acao = randomItem(acoes);
      const dataHora = randomDate(startDate, endDate);
      const ip = `${randomItem(ips)}${randomInt(1, 254)}`;
      const userAgent = randomItem(userAgents);
      
      await executeQuery(connection,
        'INSERT INTO logs_acesso (id_usuario, acao, data_hora, ip_address, user_agent) VALUES ($1, $2, $3, $4, $5)',
        [usuarioId, acao, dataHora.toISOString().slice(0, 19).replace('T', ' '), ip, userAgent]
      );
      logsCount++;
      
      if ((i + 1) % 200 === 0) {
        console.log(`   ⏳ ${i + 1}/1200 logs criados...`);
      }
    }
    console.log(`✅ ${logsCount} logs criados\n`);

    await connection.commit();
    console.log('✅ Transação commitada com sucesso!\n');
    
    // Estatísticas finais
    console.log('📊 RESUMO FINAL:');
    console.log('================');
    console.log(`👥 Usuários: ${usuarioIds.length}`);
    console.log(`✍️  Autores: ${autorIds.length}`);
    console.log(`🏷️  Categorias: ${categoriaIds.length}`);
    console.log(`📚 Livros: ${livroIds.length}`);
    console.log(`📤 Empréstimos: ${emprestimosCount}`);
    console.log(`📊 Logs: ${logsCount}`);
    console.log('================');
    console.log(`🎉 TOTAL: ${usuarioIds.length + autorIds.length + categoriaIds.length + livroIds.length + emprestimosCount + logsCount} registros criados!`);
    
  } catch (error) {
    await connection.rollback();
    console.error('❌ Erro ao popular banco:', error);
    throw error;
  } finally {
    connection.release();
    process.exit(0);
  }
}

popularBanco();
