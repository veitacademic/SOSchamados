# SOS Chamados — Central de Suporte aos Laboratórios

Sistema web de *help desk* para registrar e acompanhar problemas técnicos nos computadores dos laboratórios do **Instituto Alquimista de Aço**.

Alunos e professores (**solicitantes**) abrem chamados e acompanham o andamento. A **equipe de suporte** gerencia a fila de atendimento, atualiza status, registra notas técnicas e consulta a linha do tempo de cada chamado.

---

## Sumário

1. [Funcionalidades](#funcionalidades)
2. [Tecnologias](#tecnologias)
3. [Estrutura do projeto](#estrutura-do-projeto)
4. [Pré-requisitos](#pré-requisitos)
5. [Instalação e execução](#instalação-e-execução)
6. [Banco de dados](#banco-de-dados)
7. [Descobrir endereço e porta](#descobrir-endereço-e-porta)
8. [Acessar de outro dispositivo](#acessar-de-outro-dispositivo)
9. [Contas de demonstração](#contas-de-demonstração)
10. [API](#api)
11. [Solução de problemas](#solução-de-problemas)
12. [Observações de segurança](#observações-de-segurança)

---

## Funcionalidades

**Autenticação**
- Login, cadastro de novos solicitantes e logout, com sessão no servidor.
- Senhas armazenadas com `password_hash()`.
- Dois perfis: `solicitante` e `suporte`.

**Portal do solicitante**
- Abertura de chamado com laboratório, computador, categoria, prioridade e descrição.
- Aviso de possível chamado duplicado.
- Acompanhamento dos chamados com busca e filtro por status.

**Painel do suporte**
- Indicadores de atendimento e filtro por laboratório.
- Fila de atendimento em **lista** ou **kanban**.
- Alteração rápida de status, nota técnica e exclusão de chamados.
- Área de impressão de chamados.

**Geral**
- Linha do tempo (histórico) de cada chamado.
- Atualização automática a cada 15 segundos.
- Tema claro/escuro.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Front-end | HTML5, CSS3 e JavaScript puro (sem frameworks) |
| Back-end | PHP 8+ (API em JSON, `PDO`) |
| Banco de dados | MySQL / MariaDB |
| Ambiente de desenvolvimento | XAMPP (Apache + MySQL) |

## Estrutura do projeto

```
sos-chamados/
├── index.html          # Interface (login, portal do solicitante, painel do suporte)
├── style.css           # Estilos (tema escuro e impressão)
├── app.js              # Lógica do front-end e chamadas à API
├── database.sql        # Criação do banco e da tabela base de chamados
├── config/
│   └── db.php          # Conexão com o MySQL (PDO)
└── api/
    ├── auth.php        # Login, cadastro, logout e verificação de sessão
    └── chamados.php    # Listagem, criação, atualização e exclusão de chamados
```

## Pré-requisitos

- [XAMPP](https://www.apachefriends.org/) com **PHP 8.0 ou superior** (Apache e MySQL).
- Um navegador moderno.
- Para acesso por outro dispositivo: computador e dispositivo na **mesma rede** (Wi-Fi/LAN).

## Instalação e execução

### 1. Copiar o projeto

Coloque a pasta `sos-chamados` dentro do diretório público do Apache:

| Sistema | Caminho |
| --- | --- |
| Windows | `C:\xampp\htdocs\sos-chamados` |
| Linux | `/opt/lampp/htdocs/sos-chamados` |
| macOS | `/Applications/XAMPP/htdocs/sos-chamados` |

### 2. Iniciar os serviços

No **XAMPP Control Panel**, clique em **Start** em:

- **Apache**
- **MySQL**

### 3. Criar o banco de dados

Veja a seção [Banco de dados](#banco-de-dados) logo abaixo. **Importante:** o `database.sql` sozinho não cria todas as tabelas que o código usa.

### 4. Conferir a conexão

O arquivo `config/db.php` usa o padrão do XAMPP:

```php
$host   = '127.0.0.1';
$dbname = 'sos_chamados';
$user   = 'root';
$pass   = '';   // senha vazia no XAMPP
```

### 5. Abrir o sistema

No próprio computador:

```
http://localhost/sos-chamados/
```

### Alternativa: servidor embutido do PHP

Com o MySQL ligado, rode dentro da pasta do projeto:

```bash
php -S 0.0.0.0:8000
```

O sistema ficará em `http://localhost:8000/`. O `0.0.0.0` permite conexões de outros dispositivos da rede.

---

## Banco de dados

### O que o `database.sql` faz

Cria o banco `sos_chamados` e a tabela `chamados` (campos `id`, `protocolo`, `laboratorio`, `computador`, `descricao`, `status`, `criado_em`), com dois chamados de exemplo (`CH-001` e `CH-002`).

**Importar:**

- **phpMyAdmin:** `http://localhost/phpmyadmin` → aba **Importar** → selecione `database.sql`.
- **Terminal:** `mysql -u root < database.sql`

### O que falta para o sistema funcionar

O código PHP usa estruturas que o `database.sql` não cria:

| O código usa | Onde | Situação no `database.sql` |
| --- | --- | --- |
| Tabela `usuarios` | `api/auth.php` | Não existe |
| Tabela `chamados_historico` | `api/chamados.php` | Não existe |
| Colunas `usuario_id`, `categoria`, `prioridade`, `solicitante`, `nota_tecnica`, `atualizado_em` em `chamados` | `api/chamados.php` | Não existem |

Sem elas, o login retorna "Erro ao inicializar tabela de usuários" e as telas de chamados não carregam. Depois de importar o `database.sql`, execute o script complementar abaixo (no phpMyAdmin, aba **SQL**, com o banco `sos_chamados` selecionado):

```sql
USE sos_chamados;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  perfil ENUM('suporte', 'solicitante') NOT NULL DEFAULT 'solicitante',
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE chamados
  ADD COLUMN usuario_id INT NULL AFTER id,
  ADD COLUMN categoria ENUM('Hardware','Software','Rede','Periféricos','Outros')
      NOT NULL DEFAULT 'Hardware' AFTER computador,
  ADD COLUMN prioridade ENUM('Baixa','Média','Alta','Crítica')
      NOT NULL DEFAULT 'Média' AFTER categoria,
  ADD COLUMN solicitante VARCHAR(120) NOT NULL DEFAULT '' AFTER prioridade,
  ADD COLUMN nota_tecnica TEXT NULL AFTER status,
  ADD COLUMN atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP,
  ADD CONSTRAINT fk_chamados_usuario
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS chamados_historico (
  id INT AUTO_INCREMENT PRIMARY KEY,
  chamado_id INT NOT NULL,
  status_novo ENUM('Aberto','Em andamento','Concluído') NOT NULL,
  observacao TEXT NULL,
  autor VARCHAR(120) NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historico_chamado
    FOREIGN KEY (chamado_id) REFERENCES chamados(id) ON DELETE CASCADE
);
```

As contas de demonstração não precisam ser inseridas: o `auth.php` as cria sozinho no primeiro acesso, quando a tabela `usuarios` está vazia.

---

## Descobrir endereço e porta

### Porta

| Forma de execução | Porta padrão |
| --- | --- |
| Apache (XAMPP) | **80** (não aparece na URL) |
| Apache em porta alternativa | **8080** ou outra que você tenha definido |
| `php -S 0.0.0.0:8000` | **8000** (a que você escolher no comando) |

Para confirmar a porta do Apache, veja a coluna **Port(s)** ao lado de *Apache* no XAMPP Control Panel. Se a porta não for a 80, ela precisa aparecer na URL (por exemplo, `:8080`).

### Endereço (IP) do computador

O IP é o endereço que os outros dispositivos usam para encontrar o servidor.

**Windows**
```cmd
ipconfig
```
Procure **Endereço IPv4** no adaptador Wi-Fi ou Ethernet ativo (algo como `192.168.0.15`).

**Linux**
```bash
hostname -I
```

**macOS**
```bash
ipconfig getifaddr en0
```

---

## Acessar de outro dispositivo

1. Inicie Apache e MySQL (ou o servidor embutido do PHP) no computador servidor.
2. Descubra o IP e a porta, conforme a seção anterior.
3. Conecte o celular, tablet ou outro computador à **mesma rede** do servidor.
4. No navegador do outro dispositivo, digite:

   ```
   http://IP-DO-SERVIDOR/sos-chamados/
   ```

   Exemplos:
   - Apache na porta 80: `http://192.168.0.15/sos-chamados/`
   - Apache na porta 8080: `http://192.168.0.15:8080/sos-chamados/`
   - Servidor embutido do PHP: `http://192.168.0.15:8000/`

O front-end chama a API por caminhos relativos (`./api/auth.php` e `./api/chamados.php`), então não é preciso alterar nenhum arquivo para o acesso funcionar pelo IP.

### Liberar no firewall do Windows

Se a página não abrir, permita o Apache nas **Redes privadas** quando o Windows perguntar. Se o aviso não apareceu, crie a regra (PowerShell como administrador):

```powershell
New-NetFirewallRule -DisplayName "SOS Chamados (HTTP 80)" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow
```

Troque `80` pela porta que você estiver usando.

### Checklist rápido

- [ ] Apache e MySQL estão com status **Running**.
- [ ] O sistema abre em `http://localhost/sos-chamados/` no próprio servidor.
- [ ] Os dois dispositivos estão na mesma rede.
- [ ] O IP é o IPv4 atual do servidor (ele pode mudar ao reconectar).
- [ ] A porta está correta e liberada no firewall.
- [ ] A rede não tem "isolamento de clientes" (comum em Wi-Fi de visitantes). Se tiver, use outra rede ou o *hotspot* do celular.

---

## Contas de demonstração

Criadas automaticamente no primeiro acesso, se a tabela `usuarios` estiver vazia. A tela de login também tem botões de preenchimento rápido.

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Suporte | `suporte@alquimista.edu.br` | `suporte123` |
| Solicitante | `aluno@alquimista.edu.br` | `aluno123` |

Novos solicitantes podem se cadastrar na aba de cadastro (nome com 3+ caracteres, e-mail válido, senha com 6+ caracteres).

## API

Todas as rotas respondem em JSON e usam sessão por cookie.

### `api/auth.php`

| Método | Corpo | Descrição |
| --- | --- | --- |
| `GET` | — | Informa se há usuário autenticado |
| `POST` | `{"acao": "login", "email", "senha"}` | Inicia a sessão |
| `POST` | `{"acao": "cadastro", "nome", "email", "senha"}` | Cria um solicitante e inicia a sessão |
| `POST` | `{"acao": "logout"}` | Encerra a sessão |

### `api/chamados.php`

Exige usuário autenticado.

| Método | Permissão | Descrição |
| --- | --- | --- |
| `GET` | Todos | Lista os chamados com o histórico de cada um |
| `POST` | Todos | Abre um chamado (protocolo `CH-001`, `CH-002`, …) |
| `PATCH` | Suporte | Atualiza `status` e `nota_tecnica` e grava na linha do tempo |
| `DELETE ?id=` | Suporte | Remove o chamado |

**Valores aceitos**
- Categoria: `Hardware`, `Software`, `Rede`, `Periféricos`, `Outros`
- Prioridade: `Baixa`, `Média`, `Alta`, `Crítica`
- Status: `Aberto`, `Em andamento`, `Concluído`

## Solução de problemas

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| "Erro ao conectar ao banco de dados" | MySQL parado ou credenciais erradas | Inicie o MySQL no XAMPP e confira `config/db.php` |
| "Erro ao inicializar tabela de usuários" | Script complementar não executado | Rode o script da seção [Banco de dados](#banco-de-dados) |
| Erro ao carregar ou abrir chamados | Colunas ou tabela de histórico ausentes | Rode o mesmo script complementar |
| Página em branco ou erro 404 | Pasta no lugar errado | Confirme que está em `htdocs/sos-chamados` |
| Abre no servidor, mas não em outro dispositivo | Firewall, rede diferente ou IP errado | Siga o [checklist](#checklist-rápido) |
| Apache não inicia | Porta 80 ocupada | Troque a porta em *Config → httpd.conf* (`Listen 8080`) e use `:8080` na URL |
| Login funciona, mas a sessão cai | Cookies bloqueados | Libere cookies para o endereço do servidor |

## Observações de segurança

Este projeto é **educacional/demonstrativo**. O usuário `root` do MySQL está sem senha e as contas de demonstração têm senhas públicas. Antes de usar fora de um ambiente de testes:

- Defina uma senha para o MySQL ou crie um usuário dedicado ao banco `sos_chamados`.
- Troque ou remova as contas de demonstração.
- Mantenha o acesso restrito à rede interna e não exponha o servidor à internet.
