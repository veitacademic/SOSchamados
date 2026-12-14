const API_AUTH = "./api/auth.php";
const API_CHAMADOS = "./api/chamados.php";
const CHAVE_TEMA = "sos_chamados_tema";

let usuarioAtual = null;
let chamados = [];
let modoSuporte = "lista"; // "lista" | "kanban"
let chamadoModalAtual = null;
let ultimoElementoFocado = null;
let intervaloAuto = null;
let timerToast = null;

// =========================================================
// ELEMENTOS DE AUTENTICAÇÃO E APP SHELL
// =========================================================
const telaAuth = document.getElementById("tela-auth");
const appShell = document.getElementById("app-shell");

const tabLogin = document.getElementById("tab-login");
const tabCadastro = document.getElementById("tab-cadastro");
const formLogin = document.getElementById("form-login");
const loginEmail = document.getElementById("login-email");
const loginSenha = document.getElementById("login-senha");
const btnLogin = document.getElementById("btn-login");

const formCadastro = document.getElementById("form-cadastro");
const cadNome = document.getElementById("cad-nome");
const cadEmail = document.getElementById("cad-email");
const cadSenha = document.getElementById("cad-senha");
const btnCadastro = document.getElementById("btn-cadastro");
const feedbackAuth = document.getElementById("feedback-auth");

const userNome = document.getElementById("user-nome");
const userPerfilBadge = document.getElementById("user-perfil-badge");
const btnLogout = document.getElementById("btn-logout");
const btnTema = document.getElementById("btn-tema");
const btnTemaAuth = document.getElementById("btn-tema-auth");
const iconesTema = document.querySelectorAll(".icone-tema");

const visaoSolicitante = document.getElementById("visao-solicitante");
const visaoSuporte = document.getElementById("visao-suporte");

// =========================================================
// ELEMENTOS — PORTAL DO SOLICITANTE
// =========================================================
const syncStatusSolicitante = document.getElementById("sync-status-solicitante");
const formChamado = document.getElementById("form-chamado");
const inputLaboratorio = document.getElementById("laboratorio");
const inputComputador = document.getElementById("computador");
const selectCategoria = document.getElementById("categoria");
const selectPrioridade = document.getElementById("prioridade");
const textareaDescricao = document.getElementById("descricao");
const alertaDuplicado = document.getElementById("alerta-duplicado");
const btnEnviar = document.getElementById("btn-enviar");
const feedbackEnvio = document.getElementById("feedback-envio");

const btnAtualizarPortal = document.getElementById("btn-atualizar-portal");
const buscaPortal = document.getElementById("busca-portal");
const filtroStatusPortal = document.getElementById("filtro-status-portal");
const estadoPortal = document.getElementById("estado-portal");
const listaPortal = document.getElementById("lista-portal");

// =========================================================
// ELEMENTOS — PAINEL DO SUPORTE
// =========================================================
const ultimaAtualizacao = document.getElementById("ultima-atualizacao");
const btnModoLista = document.getElementById("btn-modo-lista");
const btnModoKanban = document.getElementById("btn-modo-kanban");
const checkboxAuto = document.getElementById("auto-atualizar");
const btnExportar = document.getElementById("btn-exportar");
const btnAtualizarSuporte = document.getElementById("btn-atualizar-suporte");

const statTotal = document.getElementById("stat-total");
const statAbertos = document.getElementById("stat-abertos");
const statAndamento = document.getElementById("stat-andamento");
const statConcluidos = document.getElementById("stat-concluidos");

const taxaResolucao = document.getElementById("taxa-resolucao");
const barraConcluidos = document.getElementById("barra-concluidos");
const barraAndamento = document.getElementById("barra-andamento");
const barraAbertos = document.getElementById("barra-abertos");
const resumoLabs = document.getElementById("resumo-labs");

const buscaSuporte = document.getElementById("busca-suporte");
const filtroLabSuporte = document.getElementById("filtro-lab-suporte");
const filtroStatusSuporte = document.getElementById("filtro-status-suporte");
const filtroPrioridadeSuporte = document.getElementById("filtro-prioridade-suporte");
const estadoSuporte = document.getElementById("estado-suporte");
const listaSuporte = document.getElementById("lista-suporte");
const kanbanSuporte = document.getElementById("kanban-suporte");

const countColAberto = document.getElementById("count-col-aberto");
const countColAndamento = document.getElementById("count-col-andamento");
const countColConcluido = document.getElementById("count-col-concluido");
const colAberto = document.getElementById("col-aberto");
const colAndamento = document.getElementById("col-andamento");
const colConcluido = document.getElementById("col-concluido");

// =========================================================
// ELEMENTOS — MODAL, IMPRESSÃO E TOAST
// =========================================================
const modal = document.getElementById("modal-chamado");
const modalTitulo = document.getElementById("modal-titulo");
const modalInfo = document.getElementById("modal-info");
const modalTimeline = document.getElementById("modal-timeline");
const formAtendimento = document.getElementById("form-atendimento");
const modalId = document.getElementById("modal-id");
const modalStatus = document.getElementById("modal-status");
const modalNota = document.getElementById("modal-nota");
const btnImprimirOs = document.getElementById("btn-imprimir-os");
const btnFecharModal = document.getElementById("btn-fechar-modal");
const btnCancelarModal = document.getElementById("btn-cancelar-modal");
const btnExcluirChamado = document.getElementById("btn-excluir-chamado");
const btnSalvarAtendimento = document.getElementById("btn-salvar-atendimento");
const areaImpressao = document.getElementById("area-impressao");
const toast = document.getElementById("toast");

// =========================================================
// 1. TEMA CLARO / ESCURO
// =========================================================
function aplicarTema(tema) {
  document.documentElement.setAttribute("data-theme", tema);
  localStorage.setItem(CHAVE_TEMA, tema);

  const svgInterno =
    tema === "light"
      ? `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`
      : `
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      `;

  iconesTema.forEach((icone) => {
    icone.innerHTML = svgInterno;
  });
}

function alternarTema() {
  const atual = document.documentElement.getAttribute("data-theme") || "dark";
  aplicarTema(atual === "dark" ? "light" : "dark");
}

btnTema.addEventListener("click", alternarTema);
btnTemaAuth.addEventListener("click", alternarTema);

// =========================================================
// 2. AUTENTICAÇÃO (VERIFICAR SESSÃO, LOGIN, CADASTRO, LOGOUT)
// =========================================================
function alternarAbaAuth(aba) {
  const ehLogin = aba === "login";
  tabLogin.classList.toggle("active", ehLogin);
  tabLogin.setAttribute("aria-selected", String(ehLogin));
  tabCadastro.classList.toggle("active", !ehLogin);
  tabCadastro.setAttribute("aria-selected", String(!ehLogin));

  formLogin.hidden = !ehLogin;
  formCadastro.hidden = ehLogin;
  feedbackAuth.hidden = true;
}

tabLogin.addEventListener("click", () => alternarAbaAuth("login"));
tabCadastro.addEventListener("click", () => alternarAbaAuth("cadastro"));

// Botões rápidos de contas de teste
document.querySelectorAll(".btn-demo").forEach((btn) => {
  btn.addEventListener("click", () => {
    alternarAbaAuth("login");
    loginEmail.value = btn.dataset.email;
    loginSenha.value = btn.dataset.senha;
    loginSenha.focus();
  });
});

function exibirFeedbackAuth(tipo, mensagem) {
  feedbackAuth.hidden = false;
  feedbackAuth.className = `feedback-box ${tipo}`;
  feedbackAuth.textContent = mensagem;
}

function entrarNaAplicacao(usuario) {
  usuarioAtual = usuario;
  telaAuth.hidden = true;
  appShell.hidden = false;

  userNome.textContent = usuario.nome;
  const ehSuporte = usuario.perfil === "suporte";
  userPerfilBadge.textContent = ehSuporte ? "Suporte Técnico" : "Solicitante";
  userPerfilBadge.className = `badge ${ehSuporte ? "badge-andamento" : "badge-concluido"}`;

  visaoSolicitante.hidden = ehSuporte;
  visaoSuporte.hidden = !ehSuporte;

  carregarChamados();
}

function voltarParaLogin(mensagem = "") {
  usuarioAtual = null;
  chamados = [];
  if (intervaloAuto) {
    clearInterval(intervaloAuto);
    intervaloAuto = null;
  }
  checkboxAuto.checked = false;
  if (modal.open) modal.close();

  appShell.hidden = true;
  telaAuth.hidden = false;
  formLogin.reset();
  formCadastro.reset();

  if (mensagem) {
    exibirFeedbackAuth("error", mensagem);
  } else {
    feedbackAuth.hidden = true;
  }
}

async function verificarSessao() {
  try {
    const resposta = await fetch(API_AUTH, { method: "GET" });
    const dados = await resposta.json();

    if (resposta.ok && dados.autenticado && dados.usuario) {
      entrarNaAplicacao(dados.usuario);
    } else {
      voltarParaLogin();
    }
  } catch (erro) {
    voltarParaLogin("Não foi possível conectar ao servidor. Verifique se o Apache e o MySQL estão ligados no XAMPP.");
  }
}

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = loginEmail.value.trim();
  const senha = loginSenha.value;

  if (!email || !senha) {
    exibirFeedbackAuth("error", "Informe seu e-mail e sua senha.");
    return;
  }

  btnLogin.disabled = true;
  btnLogin.textContent = "Entrando...";
  feedbackAuth.hidden = true;

  try {
    const resposta = await fetch(API_AUTH, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ acao: "login", email, senha })
    });

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Falha ao fazer login.");
    }

    entrarNaAplicacao(dados.usuario);
    mostrarToast(dados.mensagem || "Login realizado!");
  } catch (erro) {
    exibirFeedbackAuth("error", erro.message);
  } finally {
    btnLogin.disabled = false;
    btnLogin.textContent = "Entrar no sistema";
  }
});

formCadastro.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = cadNome.value.trim();
  const email = cadEmail.value.trim();
  const senha = cadSenha.value;

  if (nome.length < 3 || !email || senha.length < 6) {
    exibirFeedbackAuth("error", "Preencha nome (mín. 3 letras), e-mail válido e senha (mín. 6 caracteres).");
    return;
  }

  btnCadastro.disabled = true;
  btnCadastro.textContent = "Criando conta...";
  feedbackAuth.hidden = true;

  try {
    const resposta = await fetch(API_AUTH, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ acao: "cadastro", nome, email, senha })
    });

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Não foi possível criar a conta.");
    }

    entrarNaAplicacao(dados.usuario);
    mostrarToast("Conta criada! Bem-vindo(a) ao SOS Chamados.");
  } catch (erro) {
    exibirFeedbackAuth("error", erro.message);
  } finally {
    btnCadastro.disabled = false;
    btnCadastro.textContent = "Criar conta de Solicitante";
  }
});

btnLogout.addEventListener("click", async () => {
  try {
    await fetch(API_AUTH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao: "logout" })
    });
  } finally {
    voltarParaLogin();
    mostrarToast("Você saiu do sistema.");
  }
});

// =========================================================
// 3. CONSULTA DE CHAMADOS (GET /api/chamados.php)
// =========================================================
async function carregarChamados(silencioso = false) {
  if (!usuarioAtual) return;

  btnAtualizarPortal.disabled = true;
  btnAtualizarSuporte.disabled = true;

  if (!silencioso) {
    const loadingHtml = `<div class="feedback-box loading">Carregando chamados do servidor...</div>`;
    estadoPortal.innerHTML = loadingHtml;
    estadoSuporte.innerHTML = loadingHtml;
    listaPortal.innerHTML = "";
    listaSuporte.innerHTML = "";
  }

  try {
    const resposta = await fetch(API_CHAMADOS, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (resposta.status === 401) {
      voltarParaLogin("Sua sessão expirou. Faça login novamente.");
      return;
    }

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || `Erro HTTP ${resposta.status}`);
    }

    chamados = Array.isArray(dados.chamados) ? dados.chamados : [];

    const agora = new Date().toLocaleTimeString("pt-BR");
    if (usuarioAtual.perfil === "suporte") {
      atualizarMetricasEInsights();
      atualizarFiltroLaboratorios();
      renderizarSuporte();
      ultimaAtualizacao.textContent = `Sincronizado às ${agora}`;
    } else {
      renderizarPortal();
      verificarDuplicidade();
      syncStatusSolicitante.textContent = `Sincronizado às ${agora}`;
    }
  } catch (erro) {
    const erroHtml = `
      <div class="feedback-box error" role="alert">
        Não foi possível carregar os chamados: ${escaparHTML(erro.message)}.
      </div>
    `;
    estadoPortal.innerHTML = erroHtml;
    estadoSuporte.innerHTML = erroHtml;
  } finally {
    btnAtualizarPortal.disabled = false;
    btnAtualizarSuporte.disabled = false;
  }
}

// =========================================================
// 4. PORTAL DO SOLICITANTE
// =========================================================
function renderizarPortal() {
  const termo = buscaPortal.value.trim().toLowerCase();
  const statusSel = filtroStatusPortal.value;

  const filtrados = chamados.filter((item) => {
    const bateTexto =
      item.protocolo.toLowerCase().includes(termo) ||
      item.laboratorio.toLowerCase().includes(termo) ||
      item.computador.toLowerCase().includes(termo) ||
      item.descricao.toLowerCase().includes(termo);

    const bateStatus = statusSel === "Todos" || item.status === statusSel;
    return bateTexto && bateStatus;
  });

  listaPortal.innerHTML = "";

  if (chamados.length === 0) {
    estadoPortal.innerHTML = `<div class="feedback-box">Nenhum chamado registrado ainda.</div>`;
    return;
  }

  if (filtrados.length === 0) {
    estadoPortal.innerHTML = `
      <div class="feedback-box">
        Nenhum chamado encontrado para esta busca.
        <div style="margin-top: 0.7rem;">
          <button type="button" id="btn-limpar-portal" class="btn-secondary">Limpar filtros</button>
        </div>
      </div>
    `;
    document.getElementById("btn-limpar-portal").addEventListener("click", () => {
      buscaPortal.value = "";
      filtroStatusPortal.value = "Todos";
      renderizarPortal();
      buscaPortal.focus();
    });
    return;
  }

  estadoPortal.innerHTML = "";

  filtrados.forEach((item) => {
    const li = document.createElement("li");
    li.className = "portal-item";

    const step1 = item.status === "Aberto" ? "current" : "done";
    const step2 =
      item.status === "Em andamento"
        ? "current"
        : item.status === "Concluído"
          ? "done"
          : "";
    const step3 = item.status === "Concluído" ? "done" : "";

    const blocoNota = item.nota_tecnica
      ? `<p class="item-nota"><strong>Resposta do suporte:</strong> ${escaparHTML(item.nota_tecnica)}</p>`
      : "";

    li.innerHTML = `
      <div class="item-topo">
        <span class="protocolo">${escaparHTML(item.protocolo)}</span>
        <div class="badges-group">
          <span class="badge ${obterClassePrioridade(item.prioridade)}">${escaparHTML(item.prioridade)}</span>
          <span class="badge ${obterClasseStatus(item.status)}">${escaparHTML(item.status)}</span>
        </div>
      </div>

      <h4 class="item-titulo">${escaparHTML(item.laboratorio)} — ${escaparHTML(item.computador)} (${escaparHTML(item.categoria)})</h4>
      <p class="item-desc">${escaparHTML(item.descricao)}</p>
      ${blocoNota}

      <div class="stepper" aria-label="Progresso: ${escaparHTML(item.status)}">
        <span class="step ${step1}">1. Aberto</span>
        <span class="step ${step2}">2. Em andamento</span>
        <span class="step ${step3}">3. Concluído</span>
      </div>

      <div class="item-rodape">
        <p class="item-meta">Aberto em ${formatarData(item.criado_em)}${item.solicitante ? ` • ${escaparHTML(item.solicitante)}` : ""}</p>
        <button type="button" class="btn-secondary btn-ver-timeline" data-id="${item.id}">
          Ver linha do tempo
        </button>
      </div>
    `;

    listaPortal.appendChild(li);
  });

  document.querySelectorAll(".btn-ver-timeline").forEach((btn) => {
    btn.addEventListener("click", () => abrirModal(Number(btn.dataset.id), btn));
  });
}

function verificarDuplicidade() {
  const pc = inputComputador.value.trim().toUpperCase();
  const lab = inputLaboratorio.value.trim().toLowerCase();

  if (!pc) {
    alertaDuplicado.hidden = true;
    alertaDuplicado.textContent = "";
    return;
  }

  const ativo = chamados.find((c) => {
    const mesmoPc = c.computador.toUpperCase() === pc;
    const mesmoLab = !lab || c.laboratorio.toLowerCase().includes(lab);
    return mesmoPc && mesmoLab && c.status !== "Concluído";
  });

  if (ativo) {
    alertaDuplicado.hidden = false;
    alertaDuplicado.textContent = `Atenção: já existe um chamado ativo (${ativo.protocolo} — ${ativo.status}) para ${ativo.computador} em ${ativo.laboratorio}.`;
  } else {
    alertaDuplicado.hidden = true;
    alertaDuplicado.textContent = "";
  }
}

function validarFormularioChamado() {
  const campos = [
    { el: inputLaboratorio, erroEl: document.getElementById("erro-laboratorio"), msg: "Informe o laboratório." },
    { el: inputComputador, erroEl: document.getElementById("erro-computador"), msg: "Informe a identificação do computador (ex.: PC-12)." },
    { el: textareaDescricao, erroEl: document.getElementById("erro-descricao"), msg: "Descreva brevemente o problema encontrado." }
  ];

  let primeiroInvalido = null;

  campos.forEach(({ el, erroEl, msg }) => {
    if (!el.value.trim()) {
      el.setAttribute("aria-invalid", "true");
      erroEl.textContent = msg;
      if (!primeiroInvalido) primeiroInvalido = el;
    } else {
      el.removeAttribute("aria-invalid");
      erroEl.textContent = "";
    }
  });

  if (primeiroInvalido) {
    primeiroInvalido.focus();
    return false;
  }
  return true;
}

[inputLaboratorio, inputComputador, textareaDescricao].forEach((campo) => {
  campo.addEventListener("input", () => {
    if (campo.value.trim()) {
      campo.removeAttribute("aria-invalid");
      const erroEl = document.getElementById(`erro-${campo.id}`);
      if (erroEl) erroEl.textContent = "";
    }
    if (campo === inputLaboratorio || campo === inputComputador) {
      verificarDuplicidade();
    }
  });
});

formChamado.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  if (!validarFormularioChamado()) {
    exibirFeedbackEnvio("error", "Preencha os campos obrigatórios destacados antes de enviar.");
    return;
  }

  btnEnviar.disabled = true;
  btnEnviar.textContent = "Enviando...";
  exibirFeedbackEnvio("loading", "Registrando chamado no servidor...");

  try {
    const resposta = await fetch(API_CHAMADOS, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        laboratorio: inputLaboratorio.value.trim(),
        computador: inputComputador.value.trim(),
        categoria: selectCategoria.value,
        prioridade: selectPrioridade.value,
        descricao: textareaDescricao.value.trim()
      })
    });

    if (resposta.status === 401) {
      voltarParaLogin("Sessão expirada. Faça login novamente.");
      return;
    }

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || `Erro HTTP ${resposta.status}`);
    }

    formChamado.reset();
    selectPrioridade.value = "Média";
    alertaDuplicado.hidden = true;
    exibirFeedbackEnvio("success", dados.mensagem || "Chamado registrado com sucesso!");
    mostrarToast(dados.mensagem || "Chamado registrado!");
    await carregarChamados(true);
  } catch (erro) {
    exibirFeedbackEnvio("error", `Falha ao enviar chamado: ${erro.message}.`);
  } finally {
    btnEnviar.disabled = false;
    btnEnviar.textContent = "Enviar chamado ao suporte";
  }
});

// =========================================================
// 5. PAINEL DO SUPORTE (MÉTRICAS, LISTA, KANBAN E AÇÕES RÁPIDAS)
// =========================================================
function alternarModoSuporte(modo) {
  modoSuporte = modo;
  const ehLista = modo === "lista";

  btnModoLista.classList.toggle("active", ehLista);
  btnModoLista.setAttribute("aria-pressed", String(ehLista));
  btnModoKanban.classList.toggle("active", !ehLista);
  btnModoKanban.setAttribute("aria-pressed", String(!ehLista));

  renderizarSuporte();
}

btnModoLista.addEventListener("click", () => alternarModoSuporte("lista"));
btnModoKanban.addEventListener("click", () => alternarModoSuporte("kanban"));

function atualizarMetricasEInsights() {
  const total = chamados.length;
  const abertos = chamados.filter((c) => c.status === "Aberto").length;
  const andamento = chamados.filter((c) => c.status === "Em andamento").length;
  const concluidos = chamados.filter((c) => c.status === "Concluído").length;

  statTotal.textContent = total;
  statAbertos.textContent = abertos;
  statAndamento.textContent = andamento;
  statConcluidos.textContent = concluidos;

  const pctConcluido = total ? Math.round((concluidos / total) * 100) : 0;
  const pctAndamento = total ? Math.round((andamento / total) * 100) : 0;
  const pctAberto = total ? Math.max(0, 100 - pctConcluido - pctAndamento) : 0;

  taxaResolucao.textContent = `${pctConcluido}%`;
  barraConcluidos.style.width = `${pctConcluido}%`;
  barraAndamento.style.width = `${pctAndamento}%`;
  barraAbertos.style.width = `${pctAberto}%`;

  const contagemLabs = {};
  chamados
    .filter((c) => c.status !== "Concluído")
    .forEach((c) => {
      contagemLabs[c.laboratorio] = (contagemLabs[c.laboratorio] || 0) + 1;
    });

  const labsOrdenados = Object.entries(contagemLabs).sort((a, b) => b[1] - a[1]);

  if (labsOrdenados.length === 0) {
    resumoLabs.innerHTML = `<span class="panel-desc">Nenhum pendente.</span>`;
  } else {
    resumoLabs.innerHTML = labsOrdenados
      .map(
        ([lab, qtd]) =>
          `<span class="lab-chip">${escaparHTML(lab)}<span>${qtd}</span></span>`
      )
      .join("");
  }
}

function atualizarFiltroLaboratorios() {
  const valorAtual = filtroLabSuporte.value;
  const labsUnicos = [...new Set(chamados.map((c) => c.laboratorio))].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );

  filtroLabSuporte.innerHTML = `<option value="Todos">Todos</option>`;
  labsUnicos.forEach((lab) => {
    const opt = document.createElement("option");
    opt.value = lab;
    opt.textContent = lab;
    filtroLabSuporte.appendChild(opt);
  });

  if (labsUnicos.includes(valorAtual)) {
    filtroLabSuporte.value = valorAtual;
  }
}

function obterChamadosSuporte() {
  const termo = buscaSuporte.value.trim().toLowerCase();
  const labSel = filtroLabSuporte.value;
  const statusSel = filtroStatusSuporte.value;
  const prioSel = filtroPrioridadeSuporte.value;

  return chamados.filter((item) => {
    const bateTexto =
      item.protocolo.toLowerCase().includes(termo) ||
      item.laboratorio.toLowerCase().includes(termo) ||
      item.computador.toLowerCase().includes(termo) ||
      item.categoria.toLowerCase().includes(termo) ||
      item.descricao.toLowerCase().includes(termo) ||
      (item.solicitante && item.solicitante.toLowerCase().includes(termo));

    const bateLab = labSel === "Todos" || item.laboratorio === labSel;
    const bateStatus = statusSel === "Todos" || item.status === statusSel;
    const batePrio = prioSel === "Todas" || item.prioridade === prioSel;

    return bateTexto && bateLab && bateStatus && batePrio;
  });
}

function criarBotaoAcaoRapida(item) {
  if (item.status === "Aberto") {
    return `<button type="button" class="btn-quick" data-id="${item.id}" data-next="Em andamento">Assumir</button>`;
  }
  if (item.status === "Em andamento") {
    return `<button type="button" class="btn-quick btn-quick-done" data-id="${item.id}" data-next="Concluído">Concluir</button>`;
  }
  return "";
}

function renderizarSuporte() {
  const filtrados = obterChamadosSuporte();

  listaSuporte.innerHTML = "";
  colAberto.innerHTML = "";
  colAndamento.innerHTML = "";
  colConcluido.innerHTML = "";

  if (chamados.length === 0) {
    listaSuporte.hidden = true;
    kanbanSuporte.hidden = true;
    estadoSuporte.innerHTML = `<div class="feedback-box">Nenhum chamado registrado no sistema.</div>`;
    return;
  }

  if (filtrados.length === 0) {
    listaSuporte.hidden = true;
    kanbanSuporte.hidden = true;
    estadoSuporte.innerHTML = `
      <div class="feedback-box">
        Nenhum chamado corresponde aos filtros aplicados.
        <div style="margin-top: 0.7rem;">
          <button type="button" id="btn-limpar-suporte" class="btn-secondary">Limpar filtros</button>
        </div>
      </div>
    `;
    document.getElementById("btn-limpar-suporte").addEventListener("click", () => {
      buscaSuporte.value = "";
      filtroLabSuporte.value = "Todos";
      filtroStatusSuporte.value = "Todos";
      filtroPrioridadeSuporte.value = "Todas";
      renderizarSuporte();
      buscaSuporte.focus();
    });
    return;
  }

  estadoSuporte.innerHTML = "";

  if (modoSuporte === "lista") {
    listaSuporte.hidden = false;
    kanbanSuporte.hidden = true;

    filtrados.forEach((item) => {
      const li = document.createElement("li");
      li.className = "suporte-item";

      const blocoNota = item.nota_tecnica
        ? `<p class="item-nota"><strong>Parecer técnico:</strong> ${escaparHTML(item.nota_tecnica)}</p>`
        : "";

      li.innerHTML = `
        <div class="item-topo">
          <span class="protocolo">${escaparHTML(item.protocolo)}</span>
          <div class="badges-group">
            <span class="badge ${obterClassePrioridade(item.prioridade)}">${escaparHTML(item.prioridade)}</span>
            <span class="badge ${obterClasseStatus(item.status)}">${escaparHTML(item.status)}</span>
          </div>
        </div>

        <h4 class="item-titulo">${escaparHTML(item.laboratorio)} — ${escaparHTML(item.computador)} (${escaparHTML(item.categoria)})</h4>
        <p class="item-desc">${escaparHTML(item.descricao)}</p>
        ${blocoNota}

        <div class="item-rodape">
          <p class="item-meta">Aberto em ${formatarData(item.criado_em)}${item.solicitante ? ` • ${escaparHTML(item.solicitante)}` : ""}</p>
          <div class="card-actions">
            ${criarBotaoAcaoRapida(item)}
            <button type="button" class="btn-secondary btn-gerenciar" data-id="${item.id}">Atender / Timeline</button>
          </div>
        </div>
      `;

      listaSuporte.appendChild(li);
    });
  } else {
    listaSuporte.hidden = true;
    kanbanSuporte.hidden = false;

    const grupos = {
      Aberto: filtrados.filter((c) => c.status === "Aberto"),
      "Em andamento": filtrados.filter((c) => c.status === "Em andamento"),
      Concluído: filtrados.filter((c) => c.status === "Concluído")
    };

    countColAberto.textContent = grupos["Aberto"].length;
    countColAndamento.textContent = grupos["Em andamento"].length;
    countColConcluido.textContent = grupos["Concluído"].length;

    preencherColunaKanban(colAberto, grupos["Aberto"]);
    preencherColunaKanban(colAndamento, grupos["Em andamento"]);
    preencherColunaKanban(colConcluido, grupos["Concluído"]);
  }

  document.querySelectorAll(".btn-gerenciar").forEach((btn) => {
    btn.addEventListener("click", () => abrirModal(Number(btn.dataset.id), btn));
  });

  document.querySelectorAll(".btn-quick").forEach((btn) => {
    btn.addEventListener("click", () => {
      atualizarStatusRapido(Number(btn.dataset.id), btn.dataset.next);
    });
  });
}

function preencherColunaKanban(container, itens) {
  if (itens.length === 0) {
    container.innerHTML = `<li class="kanban-empty">Arraste um chamado para cá.</li>`;
    return;
  }

  itens.forEach((item) => {
    const li = document.createElement("li");
    li.className = "kanban-card";
    li.draggable = true;
    li.dataset.id = item.id;

    li.innerHTML = `
      <div class="item-topo">
        <span class="protocolo">${escaparHTML(item.protocolo)}</span>
        <span class="badge ${obterClassePrioridade(item.prioridade)}">${escaparHTML(item.prioridade)}</span>
      </div>
      <h5 class="item-titulo">${escaparHTML(item.laboratorio)} • ${escaparHTML(item.computador)}</h5>
      <p class="item-desc">${escaparHTML(item.descricao)}</p>
      <div class="item-rodape">
        <span class="item-meta">${escaparHTML(item.categoria)}</span>
        <div class="card-actions">
          ${criarBotaoAcaoRapida(item)}
          <button type="button" class="btn-secondary btn-gerenciar" data-id="${item.id}">Detalhes</button>
        </div>
      </div>
    `;

    li.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", String(item.id));
      li.classList.add("dragging");
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    container.appendChild(li);
  });
}

document.querySelectorAll(".kanban-col").forEach((coluna) => {
  coluna.addEventListener("dragover", (e) => {
    e.preventDefault();
    coluna.classList.add("drag-over");
  });

  coluna.addEventListener("dragleave", () => {
    coluna.classList.remove("drag-over");
  });

  coluna.addEventListener("drop", (e) => {
    e.preventDefault();
    coluna.classList.remove("drag-over");
    const id = Number(e.dataTransfer.getData("text/plain"));
    const novoStatus = coluna.dataset.status;
    if (id && novoStatus) {
      atualizarStatusRapido(id, novoStatus);
    }
  });
});

async function atualizarStatusRapido(id, novoStatus) {
  const item = chamados.find((c) => Number(c.id) === id);
  if (!item || item.status === novoStatus) return;

  try {
    const resposta = await fetch(API_CHAMADOS, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ id, status: novoStatus })
    });

    if (resposta.status === 401) {
      voltarParaLogin("Sessão expirada. Faça login novamente.");
      return;
    }

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || `Erro HTTP ${resposta.status}`);
    }

    mostrarToast(`${item.protocolo} movido para "${novoStatus}".`);
    await carregarChamados(true);
  } catch (erro) {
    mostrarToast(`Erro: ${erro.message}`);
  }
}

// =========================================================
// 6. MODAL UNIFICADO (TIMELINE, IMPRESSÃO OS E ATENDIMENTO)
// =========================================================
function abrirModal(id, botaoAcionador) {
  const item = chamados.find((c) => Number(c.id) === id);
  if (!item) return;

  const ehSuporte = usuarioAtual && usuarioAtual.perfil === "suporte";
  chamadoModalAtual = item;
  ultimoElementoFocado = botaoAcionador;
  modalId.value = item.id;
  modalTitulo.textContent = `${item.protocolo} — ${item.laboratorio} (${item.computador})`;
  modalStatus.value = item.status;
  modalNota.value = "";

  modalInfo.innerHTML = `
    <p><strong>Status atual:</strong> ${escaparHTML(item.status)} • <strong>Prioridade:</strong> ${escaparHTML(item.prioridade)}</p>
    <p><strong>Categoria:</strong> ${escaparHTML(item.categoria)} • <strong>Solicitante:</strong> ${escaparHTML(item.solicitante || "Não informado")}</p>
    <p><strong>Aberto em:</strong> ${formatarData(item.criado_em)}</p>
    <p><strong>Descrição:</strong> ${escaparHTML(item.descricao)}</p>
  `;

  const historico = Array.isArray(item.historico) ? item.historico : [];
  if (historico.length === 0) {
    modalTimeline.innerHTML = `<li class="timeline-item"><p class="timeline-obs">Sem eventos registrados.</p></li>`;
  } else {
    modalTimeline.innerHTML = historico
      .map(
        (h) => `
        <li class="timeline-item">
          <div class="timeline-head">
            <strong>${escaparHTML(h.status_novo)} — ${escaparHTML(h.autor)}</strong>
            <span class="timeline-date">${formatarData(h.criado_em)}</span>
          </div>
          ${h.observacao ? `<p class="timeline-obs">${escaparHTML(h.observacao)}</p>` : ""}
        </li>
      `
      )
      .join("");
  }

  formAtendimento.hidden = !ehSuporte;

  modal.showModal();
  if (ehSuporte) {
    modalStatus.focus();
  } else {
    btnFecharModal.focus();
  }
}

function fecharModal() {
  if (modal.open) modal.close();
}

modal.addEventListener("close", () => {
  if (ultimoElementoFocado) {
    ultimoElementoFocado.focus();
    ultimoElementoFocado = null;
  }
});

btnFecharModal.addEventListener("click", fecharModal);
btnCancelarModal.addEventListener("click", fecharModal);

btnImprimirOs.addEventListener("click", () => {
  if (!chamadoModalAtual) return;
  const c = chamadoModalAtual;
  const hist = Array.isArray(c.historico) ? c.historico : [];

  areaImpressao.innerHTML = `
    <div class="os-box">
      <div class="os-header">
        <div>
          <h1 style="margin:0; font-size:20px;">SOS Chamados — Ordem de Serviço</h1>
          <p style="margin:4px 0 0; font-size:13px;">Instituto Alquimista de Aço • Suporte aos Laboratórios</p>
        </div>
        <strong style="font-size:18px;">${escaparHTML(c.protocolo)}</strong>
      </div>

      <div class="os-grid">
        <div><strong>Laboratório:</strong> ${escaparHTML(c.laboratorio)}</div>
        <div><strong>Computador:</strong> ${escaparHTML(c.computador)}</div>
        <div><strong>Categoria:</strong> ${escaparHTML(c.categoria)}</div>
        <div><strong>Prioridade:</strong> ${escaparHTML(c.prioridade)}</div>
        <div><strong>Status atual:</strong> ${escaparHTML(c.status)}</div>
        <div><strong>Solicitante:</strong> ${escaparHTML(c.solicitante || "Não informado")}</div>
        <div><strong>Aberto em:</strong> ${formatarData(c.criado_em)}</div>
        <div><strong>Emitido em:</strong> ${new Date().toLocaleString("pt-BR")}</div>
      </div>

      <p><strong>Descrição do problema:</strong><br>${escaparHTML(c.descricao)}</p>
      ${c.nota_tecnica ? `<p><strong>Último parecer técnico:</strong><br>${escaparHTML(c.nota_tecnica)}</p>` : ""}

      <h3 style="margin-top:16px; border-bottom:1px solid #ccc; padding-bottom:4px;">Histórico de Atendimento</h3>
      <ol class="os-timeline">
        ${hist
          .map(
            (h) =>
              `<li><strong>${escaparHTML(h.status_novo)}</strong> (${formatarData(h.criado_em)} — ${escaparHTML(h.autor)}): ${escaparHTML(h.observacao || "")}</li>`
          )
          .join("")}
      </ol>
    </div>
  `;

  window.print();
});

formAtendimento.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  btnSalvarAtendimento.disabled = true;
  btnSalvarAtendimento.textContent = "Salvando...";

  try {
    const resposta = await fetch(API_CHAMADOS, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        id: Number(modalId.value),
        status: modalStatus.value,
        nota_tecnica: modalNota.value.trim()
      })
    });

    if (resposta.status === 401) {
      voltarParaLogin("Sessão expirada. Faça login novamente.");
      return;
    }

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || `Erro HTTP ${resposta.status}`);
    }

    fecharModal();
    mostrarToast(dados.mensagem || "Atendimento salvo!");
    await carregarChamados(true);
  } catch (erro) {
    mostrarToast(`Erro ao salvar: ${erro.message}`);
  } finally {
    btnSalvarAtendimento.disabled = false;
    btnSalvarAtendimento.textContent = "Salvar atendimento";
  }
});

btnExcluirChamado.addEventListener("click", async () => {
  const id = Number(modalId.value);
  if (!confirm("Deseja realmente excluir este chamado e todo o seu histórico?")) return;

  btnExcluirChamado.disabled = true;

  try {
    const resposta = await fetch(`${API_CHAMADOS}?id=${id}`, {
      method: "DELETE",
      headers: { Accept: "application/json" }
    });

    if (resposta.status === 401) {
      voltarParaLogin("Sessão expirada. Faça login novamente.");
      return;
    }

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.mensagem || `Erro HTTP ${resposta.status}`);
    }

    fecharModal();
    mostrarToast("Chamado excluído com sucesso.");
    await carregarChamados(true);
  } catch (erro) {
    mostrarToast(`Erro ao excluir: ${erro.message}`);
  } finally {
    btnExcluirChamado.disabled = false;
  }
});

// =========================================================
// 7. EXPORTAÇÃO CSV, AUTO-SYNC E EVENTOS DE FILTRO
// =========================================================
btnExportar.addEventListener("click", () => {
  const dados = obterChamadosSuporte();
  if (dados.length === 0) {
    mostrarToast("Não há chamados filtrados para exportar.");
    return;
  }

  const cabecalho = [
    "Protocolo", "Laboratório", "Computador", "Categoria", "Prioridade",
    "Status", "Solicitante", "Descrição", "Parecer Técnico", "Criado em"
  ];

  const linhas = dados.map((c) => [
    c.protocolo, c.laboratorio, c.computador, c.categoria, c.prioridade,
    c.status, c.solicitante || "", c.descricao, c.nota_tecnica || "", c.criado_em
  ]);

  const csv =
    "\uFEFF" +
    [cabecalho, ...linhas]
      .map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"))
      .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sos-chamados-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);

  mostrarToast("Relatório CSV exportado!");
});

checkboxAuto.addEventListener("change", () => {
  if (checkboxAuto.checked) {
    intervaloAuto = setInterval(() => carregarChamados(true), 15000);
    mostrarToast("Auto-sync ativado (15s).");
  } else {
    clearInterval(intervaloAuto);
    intervaloAuto = null;
    mostrarToast("Auto-sync desativado.");
  }
});

buscaPortal.addEventListener("input", renderizarPortal);
filtroStatusPortal.addEventListener("change", renderizarPortal);
btnAtualizarPortal.addEventListener("click", () => carregarChamados(false));

buscaSuporte.addEventListener("input", renderizarSuporte);
filtroLabSuporte.addEventListener("change", renderizarSuporte);
filtroStatusSuporte.addEventListener("change", renderizarSuporte);
filtroPrioridadeSuporte.addEventListener("change", renderizarSuporte);
btnAtualizarSuporte.addEventListener("click", () => carregarChamados(false));

// =========================================================
// UTILITÁRIOS
// =========================================================
function exibirFeedbackEnvio(tipo, mensagem) {
  feedbackEnvio.hidden = false;
  feedbackEnvio.className = `feedback-box ${tipo}`;
  feedbackEnvio.textContent = mensagem;
}

function mostrarToast(mensagem) {
  clearTimeout(timerToast);
  toast.textContent = mensagem;
  toast.hidden = false;
  timerToast = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

function obterClasseStatus(status) {
  if (status === "Concluído") return "badge-concluido";
  if (status === "Em andamento") return "badge-andamento";
  return "badge-aberto";
}

function obterClassePrioridade(prioridade) {
  if (prioridade === "Crítica") return "prio-critica";
  if (prioridade === "Alta") return "prio-alta";
  if (prioridade === "Baixa") return "prio-baixa";
  return "prio-media";
}

function formatarData(dataSql) {
  const data = new Date(dataSql.replace(" ", "T"));
  if (Number.isNaN(data.getTime())) return dataSql;
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// =========================================================
// INICIALIZAÇÃO
// =========================================================
aplicarTema(localStorage.getItem(CHAVE_TEMA) || "dark");
verificarSessao();