-- =========================================================
-- SCRIPT DE INICIALIZAÇÃO DA BIBLIOTECA DIGITAL
-- =========================================================
-- Execute este script no PostgreSQL para criar o banco e popular com dados iniciais

CREATE DATABASE biblioteca_digital;
\c biblioteca_digital;

-- =========================================================
-- TABELA: USUÁRIOS
-- =========================================================
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  telefone VARCHAR(50),
  password_hash TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  is_bibliotecario BOOLEAN DEFAULT FALSE,
  ativo BOOLEAN DEFAULT TRUE,
  data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- TABELA: AUTORES
-- =========================================================
CREATE TABLE IF NOT EXISTS autores (
  id_autor SERIAL PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  data_nascimento DATE,
  nacionalidade VARCHAR(100)
);

-- =========================================================
-- TABELA PRINCIPAL: CATEGORIAS
-- =========================================================
CREATE TABLE IF NOT EXISTS categorias (
  id_categoria SERIAL PRIMARY KEY,
  descricao VARCHAR(120) NOT NULL UNIQUE
);

-- =========================================================
-- TABELA: LIVROS
-- =========================================================
CREATE TABLE IF NOT EXISTS livros (
  id_livro SERIAL PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  ano_publicacao INT,
  quantidade_total INT NOT NULL DEFAULT 1,
  quantidade_disponivel INT NOT NULL DEFAULT 1
);

-- =========================================================
-- TABELA AUXILIAR (N:N): CATEGORIAS X LIVROS
-- =========================================================
CREATE TABLE IF NOT EXISTS categorias_livros (
  id_livro INT NOT NULL,
  id_categoria INT NOT NULL,
  PRIMARY KEY (id_livro, id_categoria),
  FOREIGN KEY (id_livro) REFERENCES livros(id_livro) ON DELETE CASCADE,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) ON DELETE CASCADE
);

-- =========================================================
-- TABELA N:N: LIVRO X AUTOR
-- =========================================================
CREATE TABLE IF NOT EXISTS livro_autor (
  id_livro INT NOT NULL,
  id_autor INT NOT NULL,
  PRIMARY KEY (id_livro, id_autor),
  FOREIGN KEY (id_livro) REFERENCES livros(id_livro) ON DELETE CASCADE,
  FOREIGN KEY (id_autor) REFERENCES autores(id_autor) ON DELETE CASCADE
);

-- =========================================================
-- TABELA: EMPRÉSTIMOS
-- =========================================================
CREATE TABLE IF NOT EXISTS emprestimos (
  id_emprestimo SERIAL PRIMARY KEY,
  data_emprestimo TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_devolucao TIMESTAMP NULL,
  status VARCHAR(50) DEFAULT 'ativo',
  id_usuario INT NOT NULL,
  id_livro INT NOT NULL,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_livro) REFERENCES livros(id_livro) ON DELETE CASCADE
);

-- =========================================================
-- TABELA: LOGS DE ACESSO
-- =========================================================
CREATE TABLE IF NOT EXISTS logs_acesso (
  id_log SERIAL PRIMARY KEY,
  data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acao VARCHAR(255),
  ip_address VARCHAR(50),
  user_agent TEXT,
  id_usuario INT NOT NULL,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- =========================================================
-- ÍNDICES AUXILIARES
-- =========================================================
CREATE INDEX IF NOT EXISTS idx_livros_isbn ON livros(isbn);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_emprestimos_status ON emprestimos(status);
CREATE INDEX IF NOT EXISTS idx_logs_usuario ON logs_acesso(id_usuario);

-- =========================================================
-- DADOS INICIAIS
-- =========================================================

-- Inserir usuário administrador (senha: admin123)
INSERT INTO usuarios (nome, email, password_hash, is_admin, is_bibliotecario) VALUES
('Administrador', 'admin@biblioteca.com', '$2a$10$RbKKJ9HkxvNCHBZj8G0XKOXw..erWJqQJAWCwOeAWzqHShS.rYQQ2', true, true);

-- Inserir bibliotecário (senha: biblio123)
INSERT INTO usuarios (nome, email, password_hash, is_bibliotecario) VALUES
('Bibliotecário', 'bibliotecario@biblioteca.com', '$2a$10$Xw/3oSOfhjWtgTr3ZUoguO17mLj6MeZo/8ciZlN77th4gMz4z5JrW', true);

-- Inserir usuário comum (senha: user123)
INSERT INTO usuarios (nome, email, password_hash) VALUES
('João Silva', 'joao@email.com', '$2a$10$f2NQSzRjJcYTMBLliRpca.D6bf4l.1XKIMPFIeb5hEmHPpckxYFuG');

-- Inserir categorias
INSERT INTO categorias (descricao) VALUES
('Ficção Científica'),
('Romance'),
('Fantasia'),
('Terror'),
('Biografia'),
('História'),
('Tecnologia'),
('Educação');

-- Inserir autores
INSERT INTO autores (nome, data_nascimento, nacionalidade) VALUES
('Isaac Asimov', '1920-01-02', 'Russo-Americano'),
('J.K. Rowling', '1965-07-31', 'Britânica'),
('Stephen King', '1947-09-21', 'Americano'),
('George Orwell', '1903-06-25', 'Britânico'),
('Machado de Assis', '1839-06-21', 'Brasileiro');

-- Inserir livros
INSERT INTO livros (titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel) VALUES
('Fundação', '978-0553293357', 1951, 5, 5),
('Harry Potter e a Pedra Filosofal', '978-8532530787', 1997, 10, 10),
('It: A Coisa', '978-8581050584', 1986, 3, 3),
('1984', '978-8535914849', 1949, 8, 8),
('Dom Casmurro', '978-8572326971', 1899, 6, 6);

-- Associar livros com autores
INSERT INTO livro_autor (id_livro, id_autor) VALUES
(1, 1), -- Fundação - Isaac Asimov
(2, 2), -- Harry Potter - J.K. Rowling
(3, 3), -- It - Stephen King
(4, 4), -- 1984 - George Orwell
(5, 5); -- Dom Casmurro - Machado de Assis

-- Associar livros com categorias
INSERT INTO categorias_livros (id_livro, id_categoria) VALUES
(1, 1), -- Fundação - Ficção Científica
(2, 3), -- Harry Potter - Fantasia
(3, 4), -- It - Terror
(4, 1), -- 1984 - Ficção Científica
(5, 2); -- Dom Casmurro - Romance

-- =========================================================
-- FIM DO SCRIPT
-- =========================================================

-- Mensagem de confirmação
SELECT 'Banco de dados criado com sucesso!' as mensagem;
SELECT COUNT(*) as total_usuarios FROM usuarios;
SELECT COUNT(*) as total_livros FROM livros;
SELECT COUNT(*) as total_autores FROM autores;
SELECT COUNT(*) as total_categorias FROM categorias;
