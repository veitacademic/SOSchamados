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
11. [Segurança implementada](#segurança-implementada)
12. [Roteiro de testes](#roteiro-de-testes)
13. [Solução de problemas](#solução-de-problemas)
14. [Observações de segurança](#observações-de-segurança)

---

## Funcionalidades

**Autenticação e perfis**
- Login, cadastro de novos solicitantes e logout, com sessão no servidor.
- Senhas armazenadas com `password_hash()` e conferidas com `password_verify()`.
- Dois perfis: `solicitante` (alunos e professores) e `suporte` (equipe técnica). A separação é validada no servidor, não só na interface.

**Portal do solicitante**
- Formulário de abertura com sugestões de laboratórios, categoria e prioridade, e validação com foco automático no primeiro campo inválido.
- Alerta de duplicidade: ao informar laboratório e computador, avisa se já existe chamado ativo para o mesmo equipamento.
- Acompanhamento com busca e filtro por status, barra de progresso em 3 etapas (Aberto → Em andamento → Concluído), resposta técnica do suporte e linha do tempo completa.
- Emissão de comprovante/Ordem de Serviço pela impressão do navegador (permite salvar em PDF).

**Painel do suporte**
- Indicadores: total de chamados, contagem por status, taxa de resolução e chamados ativos por laboratório.
- Fila em **modo lista** ou **modo Kanban** (3 colunas) com *drag & drop*: arrastar um card para outra coluna atualiza o status e registra o evento na linha do tempo.
- Ações rápidas **Assumir** e **Concluir** direto nos cards.
- Filtros combinados por busca textual, laboratório, status e prioridade.
- Registro de nota técnica/parecer no modal de detalhes e exclusão de chamados.
- Exportação da fila filtrada para **CSV** (UTF-8 com BOM, abre direto no Excel).
- Geração de **Ordem de Serviço** pela impressão do navegador (`@media print`).
- *Auto-sync* opcional: quando ativado, recarrega os chamados a cada 15 segundos.

**Interface e acessibilidade**
- Layout responsivo, sem dependências externas.
- Tema claro/escuro, salvo no `localStorage` do navegador (o padrão é o escuro).
- *Skip link*, foco visível (`:focus-visible`), regiões `aria-live` e `role="alert"`, e modal nativo `<dialog>`.

**Auditoria**
- Cada mudança de status gera um registro na linha do tempo do chamado, com o nome de quem fez a alteração.
- Operações compostas (criar chamado + evento inicial, atualizar status + auditoria) usam transações (`beginTransaction`, `commit`, `rollBack`).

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
├── style.css           # Estilos (responsivo, temas claro/escuro e @media print)
├── app.js              # Front-end: chamadas à API, Kanban, filtros, CSV e impressão
├── database.sql        # Criação do banco e da tabela base de chamados
├── config/
│   └── db.php          # Conexão com o MySQL (PDO)
└── api/
    ├── auth.php        # Login, cadastro, logout e verificação de sessão
    └── chamados.php    # API protegida: listar, criar, atualizar e excluir chamados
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

Veja a seção [Banco de dados](#banco-de-dados) logo abaixo.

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

Crie o banco importando o arquivo `database.sql`:

- **phpMyAdmin:** `http://localhost/phpmyadmin` → aba **Importar** → selecione `database.sql`.
- **Terminal:** `mysql -u root < database.sql`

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

| Método | Corpo | Descrição | Códigos HTTP |
| --- | --- | --- | --- |
| `GET` | — | Informa se há usuário autenticado (sem expor `senha_hash`) | 200 |
| `POST` | `{"acao": "login", "email", "senha"}` | Valida as credenciais e inicia a sessão | 200, 400, 401 |
| `POST` | `{"acao": "cadastro", "nome", "email", "senha"}` | Cria um solicitante e inicia a sessão | 201, 400, 409 |
| `POST` | `{"acao": "logout"}` | Limpa a sessão e expira o cookie | 200 |

### `api/chamados.php`

Exige usuário autenticado.

Sem sessão ativa, qualquer rota responde **401**. Ações exclusivas do suporte, quando feitas por um solicitante, respondem **403**.

| Método | Permissão | Descrição | Códigos HTTP |
| --- | --- | --- | --- |
| `GET` | Autenticado | Lista os chamados (ID decrescente) com o array `historico` de cada um | 200, 401, 500 |
| `POST` | Autenticado | Valida os campos, gera o protocolo sequencial (`CH-001`, `CH-002`, …), vincula ao usuário logado e grava o evento inicial | 201, 400, 401 |
| `PATCH` | Suporte | Atualiza `status` e/ou `nota_tecnica` e registra a entrada no histórico com o nome do técnico | 200, 400, 403, 404 |
| `DELETE ?id=` | Suporte | Remove o chamado pelo parâmetro `id` | 200, 400, 403, 404 |

**Valores aceitos**
- Categoria: `Hardware`, `Software`, `Rede`, `Periféricos`, `Outros`
- Prioridade: `Baixa`, `Média`, `Alta`, `Crítica`
- Status: `Aberto`, `Em andamento`, `Concluído`

## Segurança implementada

- **Autorização no servidor:** o perfil em `$_SESSION['usuario']['perfil']` é validado antes de qualquer `PATCH` ou `DELETE`.
- **Senhas:** nunca ficam em texto puro (`password_hash` no cadastro, `password_verify` no login).
- **SQL Injection:** todas as consultas com entrada do usuário usam *prepared statements* do PDO.
- **XSS:** o conteúdo dinâmico passa por `escaparHTML()` antes de entrar no DOM.
- **Sessão:** login e cadastro usam `session_regenerate_id(true)` contra fixação de sessão.

## Roteiro de testes

1. **Inicialização:** abra `http://localhost/sos-chamados/`. Sem sessão ativa, aparece a tela de login/cadastro.
2. **Como solicitante:** entre com `aluno@alquimista.edu.br` / `aluno123` (ou crie uma conta). Digite `PC-12` para ver o alerta de duplicidade, abra um chamado, consulte a linha do tempo e emita a Ordem de Serviço.
3. **Segurança:** confirme que o solicitante não vê o painel do suporte e que chamadas manuais de `PATCH`/`DELETE` são rejeitadas com **403**.
4. **Como suporte:** saia e entre com `suporte@alquimista.edu.br` / `suporte123`. Alterne para o Kanban, arraste um card para **Em andamento**, registre um parecer técnico no modal, exporte o CSV e confira a atualização na linha do tempo.

## Solução de problemas

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| "Erro ao conectar ao banco de dados" | MySQL parado ou credenciais erradas | Inicie o MySQL no XAMPP e confira `config/db.php` |
| Página em branco ou erro 404 | Pasta no lugar errado | Confirme que está em `htdocs/sos-chamados` |
| Abre no servidor, mas não em outro dispositivo | Firewall, rede diferente ou IP errado | Siga o [checklist](#checklist-rápido) |
| Apache não inicia | Porta 80 ocupada | Troque a porta em *Config → httpd.conf* (`Listen 8080`) e use `:8080` na URL |
| Login funciona, mas a sessão cai | Cookies bloqueados | Libere cookies para o endereço do servidor |

## Observações de segurança

Este projeto é **educacional/demonstrativo**. O usuário `root` do MySQL está sem senha e as contas de demonstração têm senhas públicas. Antes de usar fora de um ambiente de testes:

- Defina uma senha para o MySQL ou crie um usuário dedicado ao banco `sos_chamados`.
- Troque ou remova as contas de demonstração.
- Mantenha o acesso restrito à rede interna e não exponha o servidor à internet.
