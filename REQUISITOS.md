# SOS Chamados — Regras de Negócio e Requisitos

Documento de especificação do sistema **SOS Chamados** (Central de Suporte aos Laboratórios do Instituto Alquimista de Aço). Descreve o que o sistema faz hoje: as regras de negócio aplicadas, os requisitos funcionais e os requisitos não funcionais.

## Sumário

1. [Visão geral e perfis](#1-visão-geral-e-perfis)
2. [Regras de negócio](#2-regras-de-negócio)
3. [Requisitos funcionais](#3-requisitos-funcionais)
4. [Requisitos não funcionais](#4-requisitos-não-funcionais)
5. [Fora do escopo atual](#5-fora-do-escopo-atual)

---

## 1. Visão geral e perfis

O sistema permite registrar, acompanhar e resolver incidentes técnicos nos computadores dos laboratórios. Há dois perfis de usuário:

| Perfil | Quem é | O que faz |
| --- | --- | --- |
| **Solicitante** | Alunos e professores | Abre chamados, acompanha o andamento, consulta a linha do tempo e emite o comprovante |
| **Suporte** | Equipe técnica | Gerencia a fila, altera status, registra parecer técnico, exclui chamados, exporta relatórios |

**Ciclo de vida de um chamado:** `Aberto` → `Em andamento` → `Concluído`.

---

## 2. Regras de negócio

### 2.1 Usuários e acesso

| ID | Regra |
| --- | --- |
| RN01 | Existem apenas dois perfis: `solicitante` e `suporte`. |
| RN02 | O cadastro público cria sempre um usuário com perfil `solicitante`. Não há cadastro público de suporte. |
| RN03 | No cadastro, o nome deve ter no mínimo 3 caracteres, o e-mail deve ser válido e a senha deve ter no mínimo 6 caracteres. |
| RN04 | O e-mail é único no sistema e é normalizado para minúsculas. Um e-mail já cadastrado é recusado. |
| RN05 | Senhas nunca são guardadas em texto puro. Elas são armazenadas como *hash* e conferidas na autenticação. |
| RN06 | Em falha de login, a mensagem é genérica ("E-mail ou senha inválidos"), sem indicar se o erro foi no e-mail ou na senha. |
| RN07 | Se a tabela de usuários estiver vazia, o sistema cria automaticamente duas contas de demonstração: uma de suporte e uma de solicitante. |
| RN08 | Ao fazer login ou cadastro, o identificador da sessão é regenerado. O logout destrói a sessão e expira o cookie. |
| RN09 | Todas as operações sobre chamados exigem usuário autenticado. Sem sessão ativa, o servidor responde 401 e o usuário volta à tela de login. |
| RN10 | A interface exibe a visão correspondente ao perfil: o suporte vê o painel operacional e o solicitante vê o portal. |

### 2.2 Abertura de chamados

| ID | Regra |
| --- | --- |
| RN11 | Laboratório, computador e descrição são obrigatórios. |
| RN12 | A categoria deve ser `Hardware`, `Software`, `Rede`, `Periféricos` ou `Outros` (padrão: `Hardware`). |
| RN13 | A prioridade deve ser `Baixa`, `Média`, `Alta` ou `Crítica` (padrão: `Média`). |
| RN14 | Os textos são gravados sem espaços nas pontas, e a identificação do computador é gravada em **maiúsculas** (ex.: `pc-12` vira `PC-12`). |
| RN15 | Todo chamado nasce com status `Aberto` e fica vinculado ao usuário que o abriu. |
| RN16 | O solicitante registrado é o nome do usuário logado, a menos que outro nome seja informado na requisição. |
| RN17 | O protocolo tem o formato `CH-NNN` (3 dígitos, ex.: `CH-001`), é único e sequencial, calculado como o maior ID existente mais 1. Se o chamado de maior ID for excluído, o seu número de protocolo pode ser reaproveitado pelo próximo. |
| RN18 | Ao abrir um chamado, o sistema grava automaticamente o evento inicial na linha do tempo: "Chamado registrado pelo Portal do Solicitante.". |
| RN19 | Criar o chamado e gravar o evento inicial formam uma operação única: se uma das etapas falhar, nada é salvo. |

### 2.3 Duplicidade

| ID | Regra |
| --- | --- |
| RN20 | Ao digitar o computador, o sistema avisa se já existe um chamado **ativo** (status diferente de `Concluído`) para o mesmo computador. A comparação ignora maiúsculas e minúsculas. |
| RN21 | Se o laboratório estiver preenchido, ele também entra na comparação: o nome de um chamado existente deve conter o texto digitado. Com o campo vazio, só o computador é comparado. |
| RN22 | O alerta de duplicidade é **apenas informativo**: o chamado ainda pode ser enviado. O aviso mostra o protocolo e o status do chamado existente. |

### 2.4 Atendimento e status

| ID | Regra |
| --- | --- |
| RN23 | Apenas o perfil `suporte` pode alterar status, registrar nota técnica ou excluir chamados. Essa regra é validada no servidor (resposta 403 para solicitantes), e não só na interface. |
| RN24 | Os status válidos são `Aberto`, `Em andamento` e `Concluído`. Não há restrição de sequência: o suporte pode mover o chamado para qualquer status, inclusive reabri-lo. |
| RN25 | Cada atualização exige um status válido e um chamado existente. Caso contrário, o servidor responde 400 (dados inválidos) ou 404 (não encontrado). |
| RN26 | Se a atualização enviar uma nota técnica, ela substitui a anterior. Se a enviar vazia, a nota é removida. Se não enviar o campo, a nota atual é mantida. |
| RN27 | Cada atualização gera um registro na linha do tempo com o novo status, o autor (nome do técnico logado) e a observação. A observação é a nota técnica, quando informada, ou o texto "Status alterado para …". |
| RN28 | Atualizar o chamado e registrar o histórico formam uma operação única (transação). |
| RN29 | Na lista e no Kanban, um chamado `Aberto` oferece a ação rápida **Assumir** (passa para `Em andamento`) e um chamado `Em andamento` oferece **Concluir** (passa para `Concluído`). |
| RN30 | Arrastar um card para outra coluna do Kanban aplica o status da coluna de destino e registra o evento na linha do tempo. |

### 2.5 Exclusão

| ID | Regra |
| --- | --- |
| RN31 | A exclusão de chamado é permanente e exclusiva do suporte. A interface pede confirmação antes de enviar o pedido. |
| RN32 | Excluir um chamado remove automaticamente todo o seu histórico (exclusão em cascata). |

### 2.6 Visibilidade e consulta

| ID | Regra |
| --- | --- |
| RN33 | Qualquer usuário autenticado enxerga todos os chamados. O que diferencia os perfis é a permissão de alterar, e não a de visualizar. |
| RN34 | Os chamados são listados do mais recente para o mais antigo (ID decrescente), cada um acompanhado do seu histórico. |
| RN35 | A taxa de resolução é o percentual de chamados `Concluído` sobre o total, arredondado para inteiro (0% quando não há chamados). |
| RN36 | O resumo por laboratório conta apenas chamados ativos (diferentes de `Concluído`), em ordem decrescente de quantidade. |
| RN37 | A exportação CSV contém apenas os chamados que atendem aos filtros aplicados no painel. Se o resultado for vazio, a exportação não é gerada. |

---

## 3. Requisitos funcionais

### 3.1 Autenticação e sessão

| ID | Requisito | Perfil |
| --- | --- | --- |
| RF01 | O sistema deve permitir que um novo usuário se cadastre informando nome, e-mail e senha. | Público |
| RF02 | O sistema deve permitir login com e-mail e senha. | Público |
| RF03 | O sistema deve permitir encerrar a sessão (logout). | Autenticado |
| RF04 | Ao abrir o sistema, ele deve verificar se há sessão ativa e, se houver, entrar direto na visão do perfil. | Autenticado |
| RF05 | A tela de login deve oferecer botões de preenchimento rápido para as contas de demonstração. | Público |

### 3.2 Portal do solicitante

| ID | Requisito | Perfil |
| --- | --- | --- |
| RF06 | O sistema deve permitir abrir um chamado informando laboratório (com sugestões), computador, categoria, prioridade e descrição. | Solicitante |
| RF07 | O formulário deve validar os campos obrigatórios, exibir a mensagem de erro de cada campo e focar o primeiro campo inválido. | Solicitante |
| RF08 | O sistema deve alertar, em tempo real, sobre possível chamado duplicado enquanto o usuário digita laboratório e computador. | Solicitante |
| RF09 | O sistema deve exibir a lista de chamados com protocolo, prioridade, status, laboratório, computador, categoria, descrição, solicitante e data de abertura. | Solicitante |
| RF10 | O sistema deve permitir buscar por protocolo, laboratório, computador ou descrição e filtrar por status. | Solicitante |
| RF11 | Cada chamado deve exibir uma barra de progresso em 3 etapas (Aberto, Em andamento, Concluído). | Solicitante |
| RF12 | Cada chamado deve exibir a resposta técnica do suporte, quando existir. | Solicitante |
| RF13 | O sistema deve permitir consultar a linha do tempo completa de um chamado. | Todos |
| RF14 | O sistema deve permitir emitir o comprovante/Ordem de Serviço de um chamado pela impressão do navegador. | Todos |

### 3.3 Painel do suporte

| ID | Requisito | Perfil |
| --- | --- | --- |
| RF15 | O painel deve exibir indicadores: total de chamados, quantidade por status e taxa de resolução. | Suporte |
| RF16 | O painel deve exibir os chamados ativos agrupados por laboratório. | Suporte |
| RF17 | O sistema deve permitir alternar a fila entre modo **lista** e modo **Kanban** de 3 colunas. | Suporte |
| RF18 | No Kanban, o suporte deve poder arrastar um card entre colunas para alterar o status. | Suporte |
| RF19 | O sistema deve oferecer ações rápidas **Assumir** e **Concluir** nos cards. | Suporte |
| RF20 | O sistema deve permitir filtros combinados por busca textual (protocolo, laboratório, computador, categoria, descrição ou solicitante), laboratório, status e prioridade. | Suporte |
| RF21 | O suporte deve poder abrir o chamado, alterar o status e registrar a nota técnica em um modal de atendimento. | Suporte |
| RF22 | O suporte deve poder excluir um chamado com confirmação prévia. | Suporte |
| RF23 | O sistema deve exportar a fila filtrada para CSV (separador `;`, UTF-8 com BOM, arquivo `sos-chamados-AAAA-MM-DD.csv`) com protocolo, laboratório, computador, categoria, prioridade, status, solicitante, descrição, parecer técnico e data de criação. | Suporte |
| RF24 | O sistema deve permitir ativar e desativar a atualização automática (*auto-sync*) a cada 15 segundos. | Suporte |

### 3.4 Funções gerais

| ID | Requisito | Perfil |
| --- | --- | --- |
| RF25 | O sistema deve permitir alternar entre tema claro e escuro e lembrar a escolha no navegador. | Todos |
| RF26 | O sistema deve informar o resultado das ações por mensagens na tela (sucesso, erro, carregando e avisos curtos). | Todos |
| RF27 | O sistema deve manter a linha do tempo de cada chamado com status, autor, observação e data/hora de cada evento. | Todos |
| RF28 | O sistema deve expor uma API em JSON para autenticação (`api/auth.php`) e para chamados (`api/chamados.php`), conforme os métodos descritos no README. | Sistema |

---

## 4. Requisitos não funcionais

### 4.1 Segurança

| ID | Requisito |
| --- | --- |
| RNF01 | As senhas devem ser armazenadas com `password_hash()` (`PASSWORD_DEFAULT`) e verificadas com `password_verify()`. |
| RNF02 | Toda consulta SQL com dados do usuário deve usar *prepared statements* (PDO) com parâmetros nomeados, para evitar SQL Injection. |
| RNF03 | Todo conteúdo dinâmico inserido na página deve passar por escape de HTML (`escaparHTML()`), para evitar XSS. |
| RNF04 | O identificador de sessão deve ser regenerado no login e no cadastro, para mitigar fixação de sessão. |
| RNF05 | A autorização por perfil deve ser aplicada no servidor, independentemente do que a interface mostra. |
| RNF06 | O `senha_hash` nunca deve ser enviado ao cliente. |

### 4.2 Usabilidade e acessibilidade

| ID | Requisito |
| --- | --- |
| RNF07 | A interface deve ser responsiva, com layout adaptado a celular, tablet e computador. |
| RNF08 | Deve haver *skip link* para pular ao conteúdo principal e indicador de foco visível (`:focus-visible`) em elementos interativos. |
| RNF09 | Mensagens dinâmicas devem usar regiões `aria-live` e `role="alert"` para leitores de tela. |
| RNF10 | O modal de detalhes deve usar o elemento nativo `<dialog>` e devolver o foco ao elemento de origem ao fechar. |
| RNF11 | Campos inválidos devem ser marcados com `aria-invalid` e acompanhados de mensagem de erro. |
| RNF12 | O sistema deve oferecer tema claro e escuro. |

### 4.3 Desempenho e atualização de dados

| ID | Requisito |
| --- | --- |
| RNF13 | A comunicação entre cliente e servidor deve ser assíncrona (`fetch`), sem recarregar a página. |
| RNF14 | Buscas e filtros devem ser aplicados no navegador sobre os dados já carregados, com resposta imediata. |
| RNF15 | A atualização automática opcional deve ocorrer em segundo plano, a cada 15 segundos, sem interromper o uso. |
| RNF16 | O front-end não deve depender de bibliotecas ou serviços externos (HTML, CSS e JavaScript puros). |

### 4.4 Confiabilidade e integridade dos dados

| ID | Requisito |
| --- | --- |
| RNF17 | Operações compostas devem ser atômicas (`beginTransaction`, `commit` e `rollBack`). |
| RNF18 | A integridade referencial deve ser garantida por chaves estrangeiras: histórico removido em cascata com o chamado, e vínculo de usuário anulado se o usuário for removido. |
| RNF19 | O protocolo e o e-mail devem ser únicos no banco. |
| RNF20 | O sistema deve registrar auditoria de cada mudança de status (autor, data e observação). |
| RNF21 | Falhas de banco devem retornar mensagens JSON claras com o código HTTP adequado (400, 401, 403, 404, 409, 500). |
| RNF22 | O banco deve usar o conjunto de caracteres `utf8mb4` com *collation* `utf8mb4_unicode_ci`, para suportar acentuação. |

### 4.5 Portabilidade e ambiente

| ID | Requisito |
| --- | --- |
| RNF23 | O back-end deve rodar em PHP 8.0 ou superior, com MySQL/MariaDB, em ambiente XAMPP (Apache + MySQL) ou equivalente. |
| RNF24 | O sistema deve funcionar em navegadores modernos, com suporte a `fetch` e ao elemento `<dialog>`. |
| RNF25 | O sistema deve poder ser acessado por outros dispositivos da mesma rede local, usando o IP do servidor, sem alterar o código. |
| RNF26 | A conexão com o banco deve ficar centralizada em um único arquivo de configuração (`config/db.php`). |

### 4.6 Manutenibilidade

| ID | Requisito |
| --- | --- |
| RNF27 | A arquitetura deve separar o front-end (`index.html`, `style.css`, `app.js`) do back-end (API PHP), comunicando-se por JSON. |
| RNF28 | O código deve ser organizado por responsabilidade: autenticação, chamados e configuração em arquivos distintos. |

### 4.7 Impressão e exportação

| ID | Requisito |
| --- | --- |
| RNF29 | A Ordem de Serviço deve ter layout próprio de impressão (`@media print`), ocultando os elementos de navegação. |
| RNF30 | O CSV exportado deve abrir corretamente no Excel, com acentuação preservada (UTF-8 com BOM). |

---

## 5. Fora do escopo atual

Itens que não fazem parte da versão atual, mas que a arquitetura permite acrescentar:

- Notificações por e-mail sobre mudanças de status.
- Integração com inventário de patrimônio.
