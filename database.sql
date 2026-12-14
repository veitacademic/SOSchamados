CREATE DATABASE IF NOT EXISTS sos_chamados
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sos_chamados;

CREATE TABLE IF NOT EXISTS chamados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  protocolo VARCHAR(20) NOT NULL UNIQUE,
  laboratorio VARCHAR(80) NOT NULL,
  computador VARCHAR(40) NOT NULL,
  descricao TEXT NOT NULL,
  status ENUM('Aberto', 'Em andamento', 'Concluído') NOT NULL DEFAULT 'Aberto',
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Dados iniciais de exemplo para o cenário dos laboratórios
INSERT INTO chamados (protocolo, laboratorio, computador, descricao, status) VALUES
('CH-001', 'Laboratório 01', 'PC-12', 'Tela fica piscando após alguns minutos de uso e o cabo de vídeo parece frouxo.', 'Aberto'),
('CH-002', 'Laboratório 02', 'PC-08', 'Computador não reconhece o teclado USB em nenhuma das portas traseiras.', 'Em andamento');