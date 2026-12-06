/* =========================================================
   VIVA+ Â· app (HTML, CSS e JS puros)
   Fluxo: abertura â†’ inÃ­cio â†’ cadastro (8 passos) â†’ boas-vindas â†’
          descobrir lugares (swipe) â†’ "O santo bateu!" â†’ conversa â†’
          Vamos lÃ¡? â†’ trajeto â†’ avaliaÃ§Ã£o
   Caminho alternativo: "JÃ¡ tenho conta" â†’ login por SMS
   ========================================================= */

/* ---------- Estado do app ---------- */
const E = {
  celular: "",
  deficiencias: new Set(),
  comorbidades: new Set(),
  raca: null,
  contato: null,                 // { nome, celular, email } â€” sÃ³ existe depois do passo 7
  gostos: { idx: 0, hist: [], curtidos: new Set() },
  lugares: { idx: 0, hist: [] },
  conversaIniciada: false,
  uber: "mulher",
  nota: 0,
  login: "meu",
  a11y: { letras: false, contraste: false, daltonismo: "desligado" },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const APP = $("#app");
const NOME = DADOS.usuaria.nome;
const TOTAL_PASSOS = 8;

/* ---------- Temporizadores da tela atual (limpos ao trocar de tela) ---------- */
let timers = [];
const agendar = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const limparTimers = () => { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; };

/* ---------- NavegaÃ§Ã£o ---------- */
const historico = [];
let telaAtual = null;
let baralhoAtual = null;

/**
 * ir("dados")                      â†’ empilha e entra pela direita
 * ir("inicio", { efeito: "fade", substituir: true })
 * ir("descobrir", { raiz: true })  â†’ zera o histÃ³rico (ex.: depois do login)
 */
function ir(nome, opcoes = {}) {
  const { efeito = "direita", substituir = false, raiz = false } = opcoes;
  if (raiz) historico.length = 0;
  if (substituir && historico.length) historico[historico.length - 1] = nome;
  else historico.push(nome);
  renderizar(nome, efeito);
}

function voltar(efeito = "volta") {
  if (historico.length < 2) return;
  historico.pop();
  renderizar(historico[historico.length - 1], efeito);
}

function renderizar(nome, efeito) {
  const def = TELAS[nome];
  if (!def) return console.warn("Tela nÃ£o encontrada:", nome);
  limparTimers();
  baralhoAtual = null;
  window.speechSynthesis?.cancel();

  const t = def();
  const el = document.createElement("section");
  el.className = `screen ${t.classe || ""}`;
  el.dataset.tela = nome;
  el.innerHTML = t.html;

  const entra = { direita: "entra-direita", volta: "entra-esquerda", fade: "entra-fade" }[efeito] || "entra-fade";
  const sai = { direita: "sai-esquerda", volta: "sai-direita", fade: "sai-fade" }[efeito] || "sai-fade";

  el.classList.add(entra);
  APP.appendChild(el);
  if (t.montar) t.montar(el);

  const anterior = telaAtual;
  telaAtual = el;
  el.getBoundingClientRect(); // forÃ§a o navegador a aplicar o estado inicial
  requestAnimationFrame(() => {
    el.classList.remove(entra);
    el.classList.add("ativa");
    if (anterior) {
      anterior.classList.remove("ativa");
      anterior.classList.add(sai);
      setTimeout(() => anterior.remove(), 560);
    }
  });
  // foco no tÃ­tulo para leitores de tela
  const titulo = $("h1", el);
  if (titulo) { titulo.setAttribute("tabindex", "-1"); setTimeout(() => titulo.focus({ preventScroll: true }), 300); }
}

/* ---------- PedaÃ§os de interface reutilizÃ¡veis ---------- */
const botaoAjuda = () => `<button class="btn-ajuda" data-ajuda aria-label="Ajuda: nÃºmeros de emergÃªncia">${icone("telefone", 22)}Ajuda</button>`;

function topo({ voltar = true, passo = null, esquerda = "" } = {}) {
  const prog = passo
    ? `<div class="progresso"><span class="legenda sec">Passo ${passo} de ${TOTAL_PASSOS}</span>
         <div class="barra" role="progressbar" aria-valuemin="1" aria-valuemax="${TOTAL_PASSOS}" aria-valuenow="${passo}">
           <i style="width:${((passo - 1) / TOTAL_PASSOS) * 100}%" data-largura="${(passo / TOTAL_PASSOS) * 100}%"></i>
         </div></div>`
    : `<div class="grow"></div>`;
  const btVoltar = voltar ? `<button class="btn-redondo" data-voltar aria-label="Voltar">${icone("voltar")}</button>` : "";
  return `<div class="topo">${esquerda}${btVoltar}${prog}${botaoAjuda()}</div>`;
}

/* anima a barra de progresso do valor anterior atÃ© o atual */
function animarProgresso(el) {
  const i = $(".barra > i", el);
  if (i) agendar(() => (i.style.width = i.dataset.largura), 250);
}

const mascaraCelular = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
const celularValido = (v) => v.replace(/\D/g, "").length >= 10;

/* ---------- Aviso rÃ¡pido (toast) ---------- */
let toastTimer;
function aviso(texto, ic = "coracao") {
  const t = $("#toast");
  t.innerHTML = `${icone(ic, 24, ic === "coracao" ? 'fill="currentColor"' : "")}<span>${texto}</span>`;
  t.classList.add("visivel");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("visivel"), 2600);
}

/* ---------- PainÃ©is (Ajuda, Acessibilidade, Termos) ---------- */
function abrirPainel(html, montar) {
  const s = $("#sheet");
  $(".sheet__panel", s).innerHTML = html;
  s.classList.add("aberto");
  s.setAttribute("aria-hidden", "false");
  if (montar) montar($(".sheet__panel", s));
  setTimeout(() => $(".sheet__panel button, .sheet__panel a", s)?.focus(), 350);
}
function fecharPainel() {
  const s = $("#sheet");
  s.classList.remove("aberto");
  s.setAttribute("aria-hidden", "true");
}

function abrirAjuda() {
  const c = E.contato;
  const tel = (n) => "tel:" + n.replace(/\D/g, "");
  abrirPainel(`
    <h2 id="sheet-title" class="t-l">Precisa de ajuda?</h2>
    <p class="corpo-m sec">${c
      ? `Toque para ligar. Seu contato de confianÃ§a: ${c.nome} Â· ${c.celular}.`
      : "Toque para ligar. Quando vocÃª indicar um contato de confianÃ§a, ele tambÃ©m aparece aqui."}</p>
    ${c ? `<a class="btn btn--primario" href="${tel(c.celular)}">${icone("telefone")}Ligar para ${c.nome.split(" ")[0]}</a>` : ""}
    ${DADOS.emergencia.map((e) => `<a class="btn btn--emergencia" href="tel:${e.tel}">${e.rotulo}</a>`).join("")}
    <button class="btn btn--secundario" data-close>Fechar</button>`);
}

function abrirTermos() {
  abrirPainel(`
    <h2 id="sheet-title" class="t-l">Termos em linguagem simples</h2>
    <ul class="corpo-m" style="padding-left:20px;display:grid;gap:8px">
      <li>Usamos seu celular sÃ³ para vocÃª entrar no app, sem senha.</li>
      <li>Suas respostas servem para achar companhias e lugares que combinam com vocÃª.</li>
      <li>NinguÃ©m vÃª seu endereÃ§o, nÃºmero ou informaÃ§Ãµes de saÃºde.</li>
      <li>Nunca vendemos seus dados. Seguimos a LGPD.</li>
      <li>VocÃª pode apagar sua conta quando quiser.</li>
    </ul>
    <button class="btn btn--primario" data-close>Entendi</button>`);
}

/* ---------- Acessibilidade ---------- */
function aplicarA11y() {
  const r = document.documentElement;
  r.style.setProperty("--scale", E.a11y.letras ? 1.18 : 1);
  r.classList.toggle("alto-contraste", E.a11y.contraste);
  r.classList.remove("cb-protanopia", "cb-deuteranopia", "cb-tritanopia");
  if (E.a11y.daltonismo !== "desligado") r.classList.add("cb-" + E.a11y.daltonismo);
  try { localStorage.setItem("viva-a11y", JSON.stringify(E.a11y)); } catch (e) { /* sem armazenamento */ }
}
function carregarA11y() {
  try { Object.assign(E.a11y, JSON.parse(localStorage.getItem("viva-a11y")) || {}); } catch (e) { /* ok */ }
  aplicarA11y();
}

function abrirA11y() {
  const modos = [
    ["desligado", "Desligado", "Cores padrÃ£o do app"],
    ["protanopia", "Protanopia", "Dificuldade com o vermelho"],
    ["deuteranopia", "Deuteranopia", "Dificuldade com o verde"],
    ["tritanopia", "Tritanopia", "Dificuldade com o azul"],
  ];
  const linha = (id, t, d) => `
    <div class="linha-ajuste">
      <div class="col" style="flex:1"><span class="t-m" style="font-size:1.25rem">${t}</span><span class="legenda sec">${d}</span></div>
      <button class="interruptor" role="switch" aria-checked="${E.a11y[id]}" aria-label="${t}" data-sw="${id}"><i>${icone("check", 16)}</i></button>
    </div>`;
  abrirPainel(`
    <div class="row"><span class="roxo">${icone("a11y", 32)}</span><h2 id="sheet-title" class="t-l">Acessibilidade</h2></div>
    ${linha("letras", "Letras maiores", "Aumenta o tamanho de todos os textos")}
    ${linha("contraste", "Alto contraste", "Cores mais fortes e bordas marcadas")}
    <span class="t-m" style="font-size:1.25rem">Daltonismo</span>
    <div role="radiogroup" aria-label="Modo para daltonismo" style="display:grid;gap:6px">
      ${modos.map(([id, n, d]) => `
        <button class="opcao" style="padding:10px 12px;border-width:2px" role="radio" aria-checked="${E.a11y.daltonismo === id}" data-modo="${id}">
          <span class="radio"></span><span class="col"><span class="rotulo">${n}</span><span class="legenda sec">${d}</span></span>
        </button>`).join("")}
    </div>
    <button class="btn btn--primario" data-close>Pronto</button>`,
    (p) => {
      $$("[data-sw]", p).forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.sw; E.a11y[k] = !E.a11y[k];
        b.setAttribute("aria-checked", E.a11y[k]); aplicarA11y();
      }));
      $$("[data-modo]", p).forEach((b) => b.addEventListener("click", () => {
        E.a11y.daltonismo = b.dataset.modo;
        $$("[data-modo]", p).forEach((x) => x.setAttribute("aria-checked", x === b));
        aplicarA11y();
      }));
    });
}

/* Ouvir a tela: lÃª o conteÃºdo principal da tela atual em voz alta */
function ouvirTela() {
  const s = window.speechSynthesis;
  if (!s) return aviso("Seu celular nÃ£o tem leitura em voz alta.", "som");
  if (s.speaking) { s.cancel(); return; }
  const partes = $$("h1, h2, p, .btn", telaAtual).map((n) => n.innerText.trim()).filter(Boolean);
  const fala = new SpeechSynthesisUtterance(partes.join(". "));
  fala.lang = "pt-BR"; fala.rate = 0.9;
  s.speak(fala);
  aviso("Lendo a tela em voz alta. Toque de novo para parar.", "som");
}

/* ---------- Componentes de formulÃ¡rio ---------- */
const itemMarcavel = (rotulo, marcado) => `
  <button class="item" role="checkbox" aria-checked="${marcado}" data-item="${rotulo}">
    <span class="check">${icone("check", 18)}</span><span>${rotulo}</span>
  </button>`;

function ligarItens(el, conjunto) {
  $$("[data-item]", el).forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.item;
    conjunto.has(v) ? conjunto.delete(v) : conjunto.add(v);
    b.setAttribute("aria-checked", conjunto.has(v));
  }));
}

/* =========================================================
   TELAS
   ========================================================= */
const TELAS = {
  /* ---------- 00 Â· Abertura ---------- */
  abertura: () => ({
    classe: "splash",
    html: `<img src="assets/images/logo.svg" alt="VIVA+" />`,
    montar: () => agendar(() => ir("inicio", { efeito: "fade", substituir: true }), 1700),
  }),

  /* ---------- 01 Â· InÃ­cio ---------- */
  inicio: () => ({
    html: `
      <div class="topo" style="justify-content:space-between">
        <button class="btn-a11y" data-a11y>${icone("a11y")}Acessibilidade</button>
        ${botaoAjuda()}
      </div>
      <div class="grow"></div>
      <div class="marca-inicio">
        <h1 class="sr-only">VIVA+</h1>
        <img src="assets/images/logo.svg" alt="VIVA+" />
        <p class="corpo-l sec center aparece-2">Quando o santo bate,<br />a vida acontece!</p>
      </div>
      <div class="grow"></div>
      <button class="btn btn--primario aparece-2" data-ir="dados">Primeiro acesso</button>
      <button class="btn btn--secundario aparece-3" data-ir="login">JÃ¡ tenho conta â€“ Entrar</button>
      <button class="btn-ouvir aparece-3" data-ouvir>${icone("som")}Ouvir a tela</button>`,
  }),

  /* ---------- 01b Â· Celular + termos (passo 1) ---------- */
  dados: () => ({
    html: `
      ${topo({ passo: 1 })}
      <h1 class="t-l">Vamos comeÃ§ar pelo seu celular</h1>
      <p class="corpo-l sec">VocÃª entra no app com seu nÃºmero, sem senha difÃ­cil.</p>
      <label class="campo"><span class="rotulo">Seu celular</span>
        <span class="input">${icone("celular")}<input id="cel" type="tel" inputmode="numeric" autocomplete="tel" placeholder="(61) 99999-9999" value="${E.celular}" /></span>
      </label>
      <div class="card" style="align-items:flex-start;padding:14px 16px">
        <button class="check-btn" id="termos" role="checkbox" aria-checked="false" aria-labelledby="txt-termos"><span class="check">${icone("check", 20)}</span></button>
        <div class="col" style="flex:1">
          <p id="txt-termos" class="corpo-m" style="cursor:pointer">Li e aceito os Termos de uso e a PolÃ­tica de privacidade.</p>
          <button class="link" style="align-self:flex-start" data-termos>Ler em linguagem simples</button>
        </div>
      </div>
      <ul class="garantias">
        <li>${icone("escudo", 22)}NÃ£o vendemos seus dados.</li>
        <li>${icone("escudo", 22)}Seu endereÃ§o nÃ£o aparece para ninguÃ©m.</li>
        <li>${icone("escudo", 22)}VocÃª pode apagar sua conta quando quiser.</li>
      </ul>
      <div class="grow"></div>
      <p class="dica" id="dica">Digite seu celular e marque a caixa dos termos.</p>
      <button class="btn btn--primario" id="continuar" disabled>Continuar</button>`,
    montar: (el) => {
      animarProgresso(el);
      const cel = $("#cel", el), termos = $("#termos", el), bt = $("#continuar", el), dica = $("#dica", el);
      const validar = () => {
        const ok = celularValido(cel.value) && termos.getAttribute("aria-checked") === "true";
        bt.disabled = !ok; dica.classList.toggle("oculta", ok);
      };
      cel.addEventListener("input", () => { cel.value = mascaraCelular(cel.value); validar(); });
      const alternar = () => { termos.setAttribute("aria-checked", termos.getAttribute("aria-checked") !== "true"); validar(); };
      termos.addEventListener("click", alternar);
      $("#txt-termos", el).addEventListener("click", alternar);
      bt.addEventListener("click", () => { E.celular = cel.value; ir("rg"); });
      validar();
    },
  }),

  /* ---------- 02 Â· RG (passo 2) ---------- */
  rg: () => ({
    html: `
      ${topo({ passo: 2 })}
      <h1 class="t-l">Vamos confirmar que Ã© vocÃª</h1>
      <p class="corpo-l sec">Ã‰ rÃ¡pido e protege vocÃª e as outras usuÃ¡rias.</p>
      <div class="card"><span class="selo-num">1</span><div class="col"><h2 class="t-m" style="font-size:1.375rem">Foto do seu RG</h2><p class="corpo-m sec">Frente e verso, num lugar com boa luz.</p></div></div>
      <div class="card"><span class="selo-num">2</span><div class="col"><h2 class="t-m" style="font-size:1.375rem">Foto do seu rosto</h2><p class="corpo-m sec">Para ter certeza de que Ã© vocÃª mesma.</p></div></div>
      <div class="card card--sucesso"><span style="color:var(--sucesso)">${icone("escudo", 32)}</span><p class="corpo-m">O VIVA+ nunca pede senha de banco nem cÃ³digo por mensagem.</p></div>
      <div class="grow"></div>
      <!-- Para usar a cÃ¢mera de verdade: <input type="file" accept="image/*" capture="environment"> -->
      <button class="btn btn--primario" id="foto">${icone("camera")}Tirar foto do RG</button>`,
    montar: (el) => {
      animarProgresso(el);
      $("#foto", el).addEventListener("click", () => {
        aviso("Foto do RG recebida!", "check");
        agendar(() => ir("rosto"), 700);
      });
    },
  }),

  /* ---------- 02b Â· Reconhecimento facial (passo 2) ---------- */
  rosto: () => ({
    html: `
      ${topo({ passo: 2 })}
      <h1 class="t-l" id="titulo">Agora, uma foto do seu rosto</h1>
      <div class="camera" id="camera" aria-hidden="true">
        <div class="oval"></div><div class="scan"></div><div class="ok">${icone("check", 48)}</div>
      </div>
      <p class="corpo-l center" id="instrucao">Encaixe o rosto no cÃ­rculo, tire os Ã³culos escuros e olhe para a tela.</p>
      <div class="grow"></div>
      <button class="btn btn--primario" id="foto">${icone("camera")}Tirar foto</button>`,
    montar: (el) => {
      animarProgresso(el);
      $("#foto", el).addEventListener("click", (e) => {
        e.currentTarget.style.opacity = 0; e.currentTarget.disabled = true;
        $("#camera", el).classList.add("confirmado");
        $("#titulo", el).textContent = "Pronto! Ã‰ vocÃª mesma ðŸ˜Š";
        $("#instrucao", el).textContent = "Foto confirmada com seguranÃ§a.";
        navigator.vibrate?.(60);
        agendar(() => ir("deficiencia"), 1500);
      });
    },
  }),

  /* ---------- 03 Â· DeficiÃªncia (passo 3) ---------- */
  deficiencia: () => ({
    html: `
      ${topo({ passo: 3 })}
      <p class="t-xl roxo">Oi, ${NOME}! ðŸ‘‹</p>
      <h1 class="t-l">VocÃª tem alguma deficiÃªncia ou neurodivergÃªncia?</h1>
      <p class="corpo-l sec">Assim mostramos lugares com a acessibilidade certa para vocÃª.</p>
      <div class="grow"></div>
      <button class="btn btn--secundario" data-ir="deficiencias">Sim</button>
      <button class="btn btn--secundario" data-ir="comorbidade">NÃ£o</button>`,
    montar: animarProgresso,
  }),

  /* ---------- 03b Â· Quais deficiÃªncias / neurodivergÃªncias ---------- */
  deficiencias: () => ({
    html: `
      ${topo({ passo: 3 })}
      <h1 class="t-l">O que vocÃª tem?</h1>
      <p class="corpo-m sec">Pode marcar mais de uma. Assim mostramos lugares com a acessibilidade certa.</p>
      <div class="lista">
        <h2 class="grupo-titulo">DeficiÃªncias</h2>
        ${DADOS.deficiencias.map((d) => itemMarcavel(d, E.deficiencias.has(d))).join("")}
        <h2 class="grupo-titulo">NeurodivergÃªncias</h2>
        ${DADOS.neurodivergencias.map((d) => itemMarcavel(d, E.deficiencias.has(d))).join("")}
        <label class="campo"><span class="rotulo">Outras:</span>
          <span class="input"><textarea placeholder="Escreva aquiâ€¦" id="outras"></textarea></span></label>
      </div>
      <button class="btn btn--primario" data-ir="comorbidade">Continuar</button>`,
    montar: (el) => { animarProgresso(el); ligarItens(el, E.deficiencias); },
  }),

  /* ---------- 04 Â· Comorbidade (passo 4) ---------- */
  comorbidade: () => ({
    html: `
      ${topo({ passo: 4 })}
      <h1 class="t-l">VocÃª tem alguma comorbidade?</h1>
      <div class="card card--roxo"><p class="corpo-m">Comorbidade Ã© um problema de saÃºde que acompanha vocÃª no dia a dia, como pressÃ£o alta ou diabetes.</p></div>
      <div class="grow"></div>
      <button class="btn btn--secundario" data-ir="comorbidades">Sim</button>
      <button class="btn btn--secundario" data-ir="raca">NÃ£o</button>`,
    montar: animarProgresso,
  }),

  /* ---------- 04b Â· Quais comorbidades ---------- */
  comorbidades: () => ({
    html: `
      ${topo({ passo: 4 })}
      <h1 class="t-l">Quais comorbidades?</h1>
      <p class="corpo-m sec">Pode marcar mais de uma. Essa informaÃ§Ã£o fica protegida.</p>
      <div class="lista">
        ${DADOS.comorbidades.map((d) => itemMarcavel(d, E.comorbidades.has(d))).join("")}
        <label class="campo"><span class="rotulo">Outra:</span>
          <span class="input"><textarea placeholder="Escreva aquiâ€¦"></textarea></span></label>
      </div>
      <button class="btn btn--primario" data-ir="raca">Continuar</button>`,
    montar: (el) => { animarProgresso(el); ligarItens(el, E.comorbidades); },
  }),

  /* ---------- 05 Â· Cor ou raÃ§a (passo 5, obrigatÃ³ria) ---------- */
  raca: () => ({
    html: `
      ${topo({ passo: 5 })}
      <h1 class="t-l">Qual Ã© a sua cor ou raÃ§a?</h1>
      <p class="corpo-l sec">Toque na opÃ§Ã£o com que vocÃª se identifica.</p>
      <div class="circulos" role="radiogroup" aria-label="Cor ou raÃ§a">
        ${DADOS.racas.map((r) => `<button class="circulo" role="radio" aria-checked="${E.raca === r}" data-raca="${r}">${r}<span class="marca">${icone("check", 16)}</span></button>`).join("")}
      </div>
      <div class="grow"></div>
      <p class="dica ${E.raca ? "oculta" : ""}" id="dica">Escolha uma opÃ§Ã£o para continuar.</p>
      <button class="btn btn--primario" id="continuar" ${E.raca ? "" : "disabled"} data-ir="mora">Continuar</button>`,
    montar: (el) => {
      animarProgresso(el);
      $$("[data-raca]", el).forEach((b) => b.addEventListener("click", () => {
        E.raca = b.dataset.raca;
        $$("[data-raca]", el).forEach((x) => x.setAttribute("aria-checked", x === b));
        $("#continuar", el).disabled = false; $("#dica", el).classList.add("oculta");
      }));
    },
  }),

  /* ---------- 06 Â· Onde vocÃª mora (passo 6) ---------- */
  mora: () => ({
    html: `
      ${topo({ passo: 6 })}
      <h1 class="t-l">Onde vocÃª mora?</h1>
      <p class="corpo-l sec">Vamos mostrar lugares e companhias perto de vocÃª.</p>
      <div style="display:grid;place-items:center;padding-top:12px">
        <span class="pin">${icone("local", 72)}</span>
      </div>
      <p class="corpo-m sec center">Seu endereÃ§o nunca aparece para outras pessoas.</p>
      <label class="campo" id="campo-cep" hidden><span class="rotulo">Seu CEP</span>
        <span class="input">${icone("local")}<input id="cep" inputmode="numeric" placeholder="00000-000" /></span></label>
      <div class="grow"></div>
      <button class="btn btn--primario" id="loc">${icone("local")}Usar minha localizaÃ§Ã£o</button>
      <button class="btn btn--secundario" id="digitar">Digitar meu CEP</button>`,
    montar: (el) => {
      animarProgresso(el);
      const seguir = () => ir("contato");
      $("#loc", el).addEventListener("click", () => {
        if (!navigator.geolocation) return seguir();
        aviso("Procurando sua localizaÃ§Ã£oâ€¦", "local");
        navigator.geolocation.getCurrentPosition(
          () => { aviso("LocalizaÃ§Ã£o encontrada!", "check"); agendar(seguir, 600); },
          () => { aviso("NÃ£o deu para achar. Tudo bem, digite seu CEP.", "local"); $("#digitar", el).click(); },
          { timeout: 6000 });
      });
      $("#digitar", el).addEventListener("click", (e) => {
        const campo = $("#campo-cep", el); campo.hidden = false; campo.classList.add("aparece");
        $("#loc", el).remove(); const bt = e.currentTarget;
        bt.textContent = "Continuar"; bt.className = "btn btn--primario"; bt.disabled = true; bt.id = "continuar";
        const cep = $("#cep", el); cep.focus();
        cep.addEventListener("input", () => {
          const d = cep.value.replace(/\D/g, "").slice(0, 8);
          cep.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
          bt.disabled = d.length < 8;
        });
        bt.onclick = seguir;
      }, { once: true });
    },
  }),

  /* ---------- 07 Â· Contato de confianÃ§a (passo 7) ---------- */
  contato: () => ({
    html: `
      ${topo({ passo: 7 })}
      <h1 class="t-l">Indique um contato de confianÃ§a</h1>
      <p class="corpo-m sec">Ela vira seu contato de emergÃªncia e recebe sua localizaÃ§Ã£o quando vocÃª sair.</p>
      <label class="campo"><span class="rotulo">Nome</span><span class="input">${icone("pessoa")}<input id="nome" autocomplete="name" placeholder="Ex.: ClÃ¡udia (filha)" /></span></label>
      <label class="campo"><span class="rotulo">Celular</span><span class="input">${icone("celular")}<input id="celc" type="tel" inputmode="numeric" placeholder="(61) 99999-9999" /></span></label>
      <label class="campo"><span class="rotulo">E-mail (opcional)</span><span class="input">${icone("email")}<input id="email" type="email" inputmode="email" placeholder="Ex.: claudia@email.com" /></span></label>
      <div class="grow"></div>
      <button class="btn btn--primario" id="continuar" disabled>Continuar</button>`,
    montar: (el) => {
      animarProgresso(el);
      const nome = $("#nome", el), cel = $("#celc", el), bt = $("#continuar", el);
      const validar = () => (bt.disabled = !(nome.value.trim().length >= 2 && celularValido(cel.value)));
      nome.addEventListener("input", validar);
      cel.addEventListener("input", () => { cel.value = mascaraCelular(cel.value); validar(); });
      bt.addEventListener("click", () => {
        E.contato = { nome: nome.value.trim(), celular: cel.value, email: $("#email", el).value.trim() };
        aviso(`${E.contato.nome.split(" ")[0]} agora Ã© seu contato de confianÃ§a.`, "escudo");
        ir("gostos");
      });
    },
  }),

  /* ---------- 08 Â· Do que vocÃª gosta? (swipe, passo 8) ---------- */
  gostos: () => ({
    html: `
      ${topo({ passo: 8 })}
      <h1 class="t-l">Do que vocÃª gosta?</h1>
      <p class="rotulo roxo" id="contador"></p>
      <div class="deck" id="deck">
        <div class="deck__fim" id="fim"></div>
      </div>
      <div class="acoes" id="acoes">
        <button class="acao acao--p" id="desfazer" aria-label="Voltar o Ãºltimo cartÃ£o"><span class="bola">${icone("desfazer", 22)}</span>Voltar</button>
        <button class="acao acao--g acao--nao" id="nao"><span class="bola">${icone("fechar", 32)}</span>NÃ£o gosto</button>
        <button class="acao acao--g acao--sim" id="sim"><span class="bola">${icone("coracao", 32, 'fill="currentColor"')}</span>Gosto</button>
      </div>`,
    montar: (el) => {
      animarProgresso(el);
      const G = E.gostos, total = DADOS.gostos.length;
      const contador = () => {
        $("#contador", el).textContent = G.idx < total
          ? `${G.idx + 1} de ${total} Â· arraste ou toque no â™¡ se vocÃª gosta`
          : G.curtidos.size ? "Tudo pronto!" : "Nenhuma atividade curtida ainda";
      };
      const mostrarFim = () => {
        const nomes = DADOS.gostos.filter((g) => G.curtidos.has(g.id)).map((g) => g.nome);
        $("#fim", el).innerHTML = nomes.length
          ? `<h2 class="t-l">Pronto, ${NOME}! ðŸŽ‰</h2><p class="corpo-m sec">VocÃª curtiu: ${nomes.join(", ")}. Vamos mostrar lugares e companhias com esses interesses.</p>
             <button class="btn btn--primario" data-ir="boasvindas">Continuar</button>`
          : `<h2 class="t-l">Curta pelo menos uma ðŸ’œ</h2><p class="corpo-m sec">Assim conseguimos encontrar companhias e lugares que combinam com vocÃª.</p>
             <button class="btn btn--secundario" id="denovo">Ver de novo</button>`;
        $("#denovo", el)?.addEventListener("click", () => { G.idx = 0; G.hist = []; G.curtidos.clear(); ir("gostos", { efeito: "fade", substituir: true }); });
        // "Gosto" e "NÃ£o gosto" ficam apagados; o "Voltar" continua disponÃ­vel
        $("#sim", el).disabled = $("#nao", el).disabled = true;
        $("#sim", el).style.opacity = $("#nao", el).style.opacity = .35;
      };
      const b = new Baralho($("#deck", el), {
        itens: DADOS.gostos, inicio: G.idx, historico: G.hist,
        rotulos: { sim: "GOSTO", nao: "NÃƒO GOSTO" },
        render: (g) => `<div class="gosto" style="position:absolute;inset:0"><img src="${g.foto}" alt="" />
            <div class="gosto__legenda"><h2 class="t-xl">${g.nome}</h2><p class="corpo-l">${g.desc}</p></div></div>`,
        aoDecidir: (g, gostou, idx) => { G.idx = idx; if (gostou) G.curtidos.add(g.id); contador(); },
        aoDesfazer: (g) => {
          G.idx = b.idx; G.curtidos.delete(g.id); contador();
          $("#sim", el).disabled = $("#nao", el).disabled = false;
          $("#sim", el).style.opacity = $("#nao", el).style.opacity = "";
        },
        aoAcabar: mostrarFim,
      });
      baralhoAtual = b;
      $("#sim", el).addEventListener("click", (e) => { pulsar(e.currentTarget); b.decidir(true); });
      $("#nao", el).addEventListener("click", (e) => { pulsar(e.currentTarget); b.decidir(false); });
      $("#desfazer", el).addEventListener("click", () => b.desfazer());
      contador();
      if (b.acabou) mostrarFim();
    },
  }),

  /* ---------- 09 Â· Boas-vindas ---------- */
  boasvindas: () => ({
    html: `
      <div class="topo" style="justify-content:flex-end">${botaoAjuda()}</div>
      <div class="col" style="align-items:center;gap:20px;text-align:center">
        <span class="coracao-grande aparece">${icone("coracao", 64, 'fill="currentColor"')}</span>
        <h1 class="t-xl aparece-2">Prazer em te receber, ${NOME}!</h1>
        <p class="corpo-l sec aparece-3">Escolha os lugares que vocÃª quer conhecer. Quando outra mulher da sua regiÃ£o quiser ir ao mesmo lugar, a gente avisa.</p>
      </div>
      <div class="card card--roxo aparece-3" style="flex-direction:column;align-items:flex-start;gap:12px">
        <p class="corpo-l row"><span style="color:var(--rosa-forte)">${icone("coracao", 28)}</span>Arraste para a direita: quero ir</p>
        <p class="corpo-l row">${icone("fechar", 28)}Arraste para a esquerda: agora nÃ£o</p>
      </div>
      <div class="grow"></div>
      <button class="btn btn--primario" id="comecar">ComeÃ§ar</button>`,
    montar: (el) => $("#comecar", el).addEventListener("click", () => ir("descobrir", { efeito: "fade", raiz: true })),
  }),

  /* ---------- 10 Â· Descobrir lugares (swipe) ---------- */
  descobrir: () => ({
    html: `
      <div class="topo" style="justify-content:space-between">
        <img src="assets/images/logo.svg" alt="VIVA+" class="logo-mini" />
        ${botaoAjuda()}
      </div>
      <h1 class="t-m">Quer ir a este lugar?</h1>
      <div class="deck" id="deck">
        <div class="deck__fim">
          <span class="pin" style="width:96px;height:96px;background:#fff">${icone("calendario", 44)}</span>
          <h2 class="t-l">Por hoje Ã© sÃ³!</h2>
          <p class="corpo-m sec">VocÃª viu todos os lugares perto de vocÃª. AmanhÃ£ tem novidades!</p>
          <button class="btn btn--secundario" id="denovo">Ver de novo</button>
        </div>
      </div>
      <div class="acoes" id="acoes">
        <button class="acao acao--p" id="desfazer" aria-label="Voltar o Ãºltimo lugar"><span class="bola">${icone("desfazer", 22)}</span>Voltar</button>
        <button class="acao acao--g acao--nao" id="nao"><span class="bola">${icone("fechar", 32)}</span>Agora nÃ£o</button>
        <button class="acao acao--g acao--sim" id="sim"><span class="bola">${icone("coracao", 32, 'fill="currentColor"')}</span>Quero ir</button>
        <button class="acao acao--p" id="salvar" aria-label="Salvar nos favoritos"><span class="bola">${icone("estrela", 22)}</span>Salvar</button>
      </div>`,
    montar: (el) => {
      const L = E.lugares;
      const acoes = $("#acoes", el);
      const b = new Baralho($("#deck", el), {
        itens: DADOS.lugares, inicio: L.idx, historico: L.hist,
        rotulos: { sim: "QUERO IR", nao: "AGORA NÃƒO" },
        render: (l) => `
          <div class="lugar__foto"><img src="${l.foto}" alt="Foto: ${l.nome}" />
            <div class="selos">
              ${l.acessivel ? `<span class="selo selo--ok">${icone("acessivel", 18)}AcessÃ­vel</span>` : ""}
              ${l.pet ? `<span class="selo selo--pet">${icone("pata", 18)}Pet friendly</span>` : ""}
            </div></div>
          <div class="lugar__info">
            <span class="lugar__cat">${l.categoria}</span>
            <h2 class="lugar__nome">${l.nome}</h2>
            <p class="legenda sec row" style="gap:8px">${icone("local", 20)}${l.distancia}</p>
            <p class="rotulo roxo row" style="gap:8px;font-size:1rem">${icone("pessoa", 20)}${l.interessadas} mulheres querem ir</p>
          </div>`,
        aoDecidir: (l, gostou, idx) => {
          L.idx = idx;
          if (gostou && l.match) { navigator.vibrate?.([80, 60, 120]); agendar(() => ir("match", { efeito: "fade" }), 120); }
          else if (gostou) aviso("Salvo! A gente avisa quando outra mulher quiser ir tambÃ©m.");
        },
        aoDesfazer: () => { L.idx = b.idx; acoes.classList.remove("desativado"); },
        aoAcabar: () => acoes.classList.add("desativado"),
      });
      baralhoAtual = b;
      if (b.acabou) acoes.classList.add("desativado");
      $("#sim", el).addEventListener("click", (e) => { pulsar(e.currentTarget); b.decidir(true); });
      $("#nao", el).addEventListener("click", (e) => { pulsar(e.currentTarget); b.decidir(false); });
      $("#desfazer", el).addEventListener("click", () => b.desfazer());
      $("#salvar", el).addEventListener("click", (e) => { pulsar(e.currentTarget); aviso("Guardado nos seus favoritos!", "estrela"); });
      $("#denovo", el).addEventListener("click", () => { L.idx = 0; L.hist = []; ir("descobrir", { efeito: "fade", substituir: true }); });
    },
  }),

  /* ---------- 11 Â· O santo bateu! ---------- */
  match: () => {
    const l = DADOS.lugares.find((x) => x.match);
    return {
      classe: "screen--roxa match",
      html: `
        <div class="confete" id="confete" aria-hidden="true"></div>
        <div class="topo" style="justify-content:flex-end;width:100%">${botaoAjuda()}</div>
        <div class="grow"></div>
        <div class="match__fotos">
          <img class="match__foto match__foto--a" src="assets/images/suely.jpg" alt="${NOME}" />
          <img class="match__foto match__foto--b" src="${l.match.foto}" alt="${l.match.nome}" />
          <img class="florzinha" src="assets/images/florzinha.png" alt="Florzinha, a mascote do VIVA+" />
        </div>
        <h1 class="t-xl match__titulo">O santo bateu!</h1>
        <p class="corpo-l aparece-3">A ${l.match.nome}, ${l.match.idade} anos, tambÃ©m quer ir ao ${l.nome}.</p>
        <div class="card card--roxo aparece-3" style="width:100%;color:var(--texto)">
          <span class="roxo">${icone("musica", 28)}</span>
          <div class="col" style="text-align:left"><h2 class="t-m" style="font-size:1.375rem">${l.nome}</h2><p class="legenda sec">${l.distancia.split(" Â· ")[0]} Â· ${l.match.quando}</p></div>
        </div>
        <div class="grow"></div>
        <button class="btn btn--destaque" data-ir="chat">Quero ir com a ${l.match.nome}</button>
        <button class="btn btn--secundario" id="agora-nao">Agora nÃ£o</button>
        <p class="legenda center" style="opacity:.9">Dica: marque o primeiro encontro em um lugar pÃºblico.</p>`,
      montar: (el) => {
        soltarConfete($("#confete", el));
        $("#agora-nao", el).addEventListener("click", () => voltar("fade"));
      },
    };
  },

  /* ---------- 12 Â· Conversa dentro do app ---------- */
  chat: () => {
    const l = DADOS.lugares.find((x) => x.match);
    return {
      classe: "screen--sem-padding",
      html: `
        <header class="chat__topo">
          <button class="btn-redondo" style="width:44px;height:44px" data-voltar aria-label="Voltar">${icone("voltar")}</button>
          <img class="avatar" src="${l.match.foto}" alt="" />
          <div class="col" style="flex:1;gap:0"><h1 class="t-m" style="font-size:1.375rem">${l.match.nome}, ${l.match.idade}</h1><span class="legenda sec">${l.nome}</span></div>
          ${botaoAjuda()}
        </header>
        <div class="aviso-priv"><span style="color:var(--sucesso)">${icone("cadeado", 20)}</span>Conversa protegida: seu nÃºmero nÃ£o aparece para a ${l.match.nome}.</div>
        <div class="mensagens" id="msgs" aria-live="polite">
          <div class="msg msg--sistema">VocÃªs duas querem ir ao ${l.nome} ðŸ’ƒ</div>
          <div class="msg msg--dela">Oi, ${NOME}! Que bom que vocÃª tambÃ©m gosta de forrÃ³ ðŸ˜Š<small>${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small></div>
        </div>
        <div class="respostas" id="respostas">
          ${["Vamos juntas?", "Que dia fica bom?", `Oi, ${l.match.nome}! ðŸ˜Š`].map((r, i) => `<button class="chip" style="animation-delay:${0.2 + i * 0.1}s" data-resp="${r}">${r}</button>`).join("")}
        </div>
        <form class="compositor" id="form">
          <label class="input"><span class="sr-only">Mensagem</span><input id="texto" autocomplete="off" placeholder="Escreva ou grave um Ã¡udioâ€¦" /></label>
          <button class="btn-mic" id="mic" type="button" aria-label="Gravar Ã¡udio">${icone("microfone", 26)}</button>
        </form>`,
      montar: (el) => {
        const msgs = $("#msgs", el), texto = $("#texto", el), mic = $("#mic", el);
        const hora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        const rolar = () => msgs.scrollTo({ top: msgs.scrollHeight, behavior: "smooth" });
        const add = (html) => { msgs.insertAdjacentHTML("beforeend", html); rolar(); return msgs.lastElementChild; };
        const responderAna = () => {
          if (E.conversaIniciada) return;
          E.conversaIniciada = true;
          agendar(() => {
            const dig = add(`<div class="msg msg--dela digitando" aria-label="${l.match.nome} estÃ¡ digitando"><i></i><i></i><i></i></div>`);
            agendar(() => {
              dig.remove();
              add(`<div class="msg msg--dela">SÃ¡bado Ã s 16h! A roda de forrÃ³ comeÃ§a nessa hora ðŸ’ƒ<small>${hora()}</small></div>`);
              agendar(() => {
                add(`<div class="encontro">
                  <span class="rotulo roxo row" style="gap:8px">${icone("calendario", 20)}Encontro sugerido</span>
                  <strong class="t-m" style="font-size:1.375rem">${l.nome} Â· ${l.match.quando}</strong>
                  <button class="btn btn--primario" data-ir="vamosla">Confirmar encontro</button></div>`);
              }, 600);
            }, 1700);
          }, 600);
        };
        const enviar = (t) => {
          if (!t.trim()) return;
          add(`<div class="msg msg--minha">${t.replace(/</g, "&lt;")}<small>${hora()}</small></div>`);
          $("#respostas", el).style.display = "none";
          texto.value = ""; atualizarBotao();
          responderAna();
        };
        let gravando = false;
        const atualizarBotao = () => {
          const temTexto = texto.value.trim().length > 0;
          mic.innerHTML = temTexto ? icone("enviar", 24) : icone("microfone", 26);
          mic.setAttribute("aria-label", temTexto ? "Enviar mensagem" : "Gravar Ã¡udio");
        };
        texto.addEventListener("input", atualizarBotao);
        $("#form", el).addEventListener("submit", (e) => { e.preventDefault(); enviar(texto.value); });
        mic.addEventListener("click", () => {
          if (texto.value.trim()) return enviar(texto.value);
          gravando = !gravando;
          mic.classList.toggle("gravando", gravando);
          if (gravando) aviso("Gravandoâ€¦ toque de novo para enviar.", "microfone");
          else enviar("ðŸŽ¤ Mensagem de voz Â· 0:05");
        });
        $$("[data-resp]", el).forEach((b) => b.addEventListener("click", () => enviar(b.dataset.resp === "Vamos juntas?" ? "Vamos juntas? Que dia fica bom pra vocÃª?" : b.dataset.resp)));
      },
    };
  },

  /* ---------- 13 Â· Vamos lÃ¡? ---------- */
  vamosla: () => {
    const l = DADOS.lugares.find((x) => x.match);
    const contato = E.contato?.nome?.split(" ")[0];
    const opcao = (id, t, d) => `
      <button class="opcao" role="radio" aria-checked="${E.uber === id}" data-uber="${id}">
        <span class="roxo">${icone("carro", 32)}</span>
        <span class="col" style="flex:1"><span class="t-m" style="font-size:1.375rem">${t}</span><span class="legenda sec">${d}</span></span>
        <span class="radio"></span>
      </button>`;
    return {
      html: `
        ${topo({})}
        <h1 class="t-l">Vamos lÃ¡, ${NOME}?</h1>
        <div class="card"><span class="pin" style="width:52px;height:52px">${icone("local", 26)}</span>
          <div class="col"><strong class="t-m" style="font-size:1.375rem">${l.nome}, com a ${l.match.nome}</strong><span class="legenda sec">${l.match.quando} Â· ${l.distancia.split(" Â· ")[0]}</span></div></div>
        <h2 class="t-m">Como vocÃª quer ir?</h2>
        <div role="radiogroup" aria-label="Transporte" style="display:grid;gap:12px">
          ${opcao("mulher", "Uber Mulher", "Com motorista mulher")}
          ${opcao("pcd", "Uber Mulher PcD", "Motorista mulher e carro adaptado")}
        </div>
        <div class="card card--sucesso"><span style="color:var(--sucesso)">${icone("escudo", 28)}</span>
          <p class="corpo-m">${contato ? `Sua localizaÃ§Ã£o vai para a ${contato} durante todo o trajeto.` : "Sua localizaÃ§Ã£o vai para o seu contato de confianÃ§a durante o trajeto."}</p></div>
        <div class="grow"></div>
        <!-- No app real: abrir o Uber com origem/destino jÃ¡ preenchidos (deep link) -->
        <button class="btn btn--primario" data-ir="trajeto">${icone("carro")}Chamar o carro</button>`,
      montar: (el) => $$("[data-uber]", el).forEach((b) => b.addEventListener("click", () => {
        E.uber = b.dataset.uber;
        $$("[data-uber]", el).forEach((x) => x.setAttribute("aria-checked", x === b));
      })),
    };
  },

  /* ---------- 14 Â· Trajeto + localizaÃ§Ã£o enviada ---------- */
  trajeto: () => {
    const contato = E.contato?.nome?.split(" ")[0] || "seu contato";
    return {
      html: `
        <div class="topo" style="justify-content:flex-end">${botaoAjuda()}</div>
        <div class="mapa" role="img" aria-label="Mapa com o carro a caminho">
          <svg viewBox="0 0 354 270" fill="none" aria-hidden="true">
            <path d="M60 230 C60 160 110 190 110 120 S250 110 250 50 300 20 300 20" stroke="#6A3FD1" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/>
            <circle cx="60" cy="230" r="12" fill="#6A3FD1" stroke="#fff" stroke-width="4"/>
            <circle cx="300" cy="20" r="14" fill="#C2255C" stroke="#fff" stroke-width="4"/>
          </svg>
          <span class="carro">${icone("carro", 22)}</span>
        </div>
        <div class="card card--sucesso surge" style="animation-delay:.7s">
          <span class="ok-redondo">${icone("check", 26)}</span>
          <div class="col"><h1 class="t-m" style="font-size:1.375rem">LocalizaÃ§Ã£o enviada para ${contato === "seu contato" ? contato : "a " + contato}</h1>
          <p class="legenda sec">Ela acompanha seu trajeto atÃ© vocÃª chegar.</p></div>
        </div>
        <div class="card surge" style="animation-delay:1.1s">
          <span class="roxo">${icone("carro", 32)}</span>
          <div class="col"><strong class="t-m" style="font-size:1.375rem">Mariana chega em 4 min</strong><span class="legenda sec">Onix prata Â· placa ABC1D23</span></div>
        </div>
        <div class="grow"></div>
        <button class="btn btn--primario" data-ir="avaliacao">Cheguei bem!</button>`,
    };
  },

  /* ---------- 15 Â· AvaliaÃ§Ã£o ---------- */
  avaliacao: () => {
    const l = DADOS.lugares.find((x) => x.match);
    const pergunta = (id, t) => `
      <div class="col" style="gap:10px"><p class="corpo-l">${t}</p>
        <div class="segmento" role="radiogroup" aria-label="${t}">
          <button role="radio" aria-checked="false" data-q="${id}">Sim</button>
          <button role="radio" aria-checked="false" data-q="${id}">NÃ£o</button>
        </div></div>`;
    return {
      html: `
        <div class="topo" style="justify-content:flex-end">${botaoAjuda()}</div>
        <h1 class="t-l">Como foi o encontro com a ${l.match.nome}?</h1>
        <div class="estrelas" role="radiogroup" aria-label="Nota de 1 a 5">
          ${[1, 2, 3, 4, 5].map((n) => `<button role="radio" aria-checked="false" aria-label="${n} estrela${n > 1 ? "s" : ""}" data-nota="${n}">${icone("estrela", 46)}</button>`).join("")}
        </div>
        <p class="legenda sec center">Toque nas estrelas para dar sua nota.</p>
        <h2 class="t-m">E o ${l.nome}?</h2>
        ${pergunta("acessivel", "O lugar era acessÃ­vel?")}
        ${pergunta("segura", "VocÃª se sentiu segura?")}
        <div class="grow"></div>
        <button class="btn btn--primario" id="enviar" disabled>Enviar avaliaÃ§Ã£o</button>`,
      montar: (el) => {
        const estrelas = $$("[data-nota]", el);
        estrelas.forEach((b) => b.addEventListener("click", () => {
          E.nota = +b.dataset.nota;
          estrelas.forEach((x, i) => {
            const on = i < E.nota;
            x.setAttribute("aria-checked", on);
            if (on) { x.classList.remove("pop"); setTimeout(() => x.classList.add("pop"), i * 60); setTimeout(() => x.classList.remove("pop"), i * 60 + 260); }
          });
          $("#enviar", el).disabled = false;
        }));
        $$(".segmento", el).forEach((g) => $$("button", g).forEach((b) => b.addEventListener("click", () => {
          $$("button", g).forEach((x) => x.setAttribute("aria-checked", x === b));
        })));
        $("#enviar", el).addEventListener("click", () => {
          aviso("Obrigada pela avaliaÃ§Ã£o! ðŸ’œ", "estrela");
          agendar(() => ir("descobrir", { efeito: "fade", raiz: true }), 900);
        });
      },
    };
  },

  /* ---------- Login: escolher qual celular recebe o cÃ³digo ---------- */
  login: () => {
    const meu = E.login === "meu";
    const opcao = (id, ic, t, d) => `
      <button class="opcao" role="radio" aria-checked="${E.login === id}" data-login="${id}">
        <span class="roxo">${icone(ic, 28)}</span>
        <span class="col" style="flex:1"><span class="t-m" style="font-size:1.375rem">${t}</span><span class="legenda sec">${d}</span></span>
        <span class="radio"></span>
      </button>`;
    return {
      html: `
        ${topo({})}
        <h1 class="t-l">Que bom te ver de novo!</h1>
        <p class="corpo-l sec">VocÃª entra com um cÃ³digo por SMS. Qual celular vai receber o cÃ³digo?</p>
        <div role="radiogroup" aria-label="Celular que recebe o cÃ³digo" style="display:grid;gap:12px">
          ${opcao("meu", "celular", "Meu celular", "O cÃ³digo chega no seu nÃºmero.")}
          ${opcao("contato", "pessoa", "Celular do meu contato", "Se vocÃª trocou de nÃºmero ou estÃ¡ sem celular.")}
        </div>
        <label class="campo"><span class="rotulo" id="rot-cel">${meu ? "Seu celular" : "Celular do contato de emergÃªncia"}</span>
          <span class="input">${icone("celular")}<input id="cel" type="tel" inputmode="numeric" placeholder="(61) 99999-9999" /></span></label>
        <div class="grow"></div>
        <button class="btn btn--primario" id="enviar" disabled>Enviar cÃ³digo por SMS</button>`,
      montar: (el) => {
        const cel = $("#cel", el), bt = $("#enviar", el);
        $$("[data-login]", el).forEach((b) => b.addEventListener("click", () => {
          E.login = b.dataset.login;
          $$("[data-login]", el).forEach((x) => x.setAttribute("aria-checked", x === b));
          $("#rot-cel", el).textContent = E.login === "meu" ? "Seu celular" : "Celular do contato de emergÃªncia";
          cel.focus();
        }));
        cel.addEventListener("input", () => { cel.value = mascaraCelular(cel.value); bt.disabled = !celularValido(cel.value); });
        bt.addEventListener("click", () => ir("codigo"));
      },
    };
  },

  /* ---------- Login: cÃ³digo por SMS (preenche sozinho como no celular) ---------- */
  codigo: () => ({
    html: `
      ${topo({})}
      <h1 class="t-l">Digite o cÃ³digo</h1>
      <p class="corpo-l sec">Enviamos 4 nÃºmeros por SMS para o celular que vocÃª escolheu.</p>
      <div class="codigo" id="codigo">
        ${[0, 1, 2, 3].map((i) => `<input inputmode="numeric" maxlength="1" aria-label="NÃºmero ${i + 1} do cÃ³digo" ${i === 0 ? 'autocomplete="one-time-code"' : ""} />`).join("")}
      </div>
      <p class="corpo-m center row" style="justify-content:center" id="status"><span id="ok" style="color:var(--sucesso);opacity:0;transition:opacity .3s">${icone("check", 22)}</span><span id="status-txt" class="sec">Esperando o SMS chegarâ€¦</span></p>
      <p class="rotulo roxo center" id="reenviar">Reenviar cÃ³digo em 0:30</p>
      <div class="grow"></div>
      <button class="btn btn--primario" id="entrar" disabled>Entrar</button>`,
    montar: (el) => {
      const ins = $$("#codigo input", el);
      const entrar = () => {
        // conta jÃ¡ existente: usa o contato de confianÃ§a cadastrado
        E.contato = E.contato || { nome: "ClÃ¡udia (filha)", celular: "(61) 99123-4567" };
        ir("descobrir", { efeito: "fade", raiz: true });
      };
      const confirmar = () => {
        $("#codigo", el).classList.add("ok");
        $("#ok", el).style.opacity = 1;
        const st = $("#status-txt", el); st.textContent = "CÃ³digo confirmado!"; st.className = ""; st.style.color = "var(--sucesso)";
        $("#reenviar", el).style.visibility = "hidden";
        $("#entrar", el).disabled = false;
        agendar(entrar, 1200);
      };
      const verificar = () => { if (ins.every((i) => i.value)) confirmar(); };
      ins.forEach((inp, i) => {
        inp.addEventListener("input", () => {
          inp.value = inp.value.replace(/\D/g, "").slice(-1);
          if (inp.value) { inp.classList.add("preenchido"); ins[i + 1]?.focus(); }
          verificar();
        });
        inp.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !inp.value) ins[i - 1]?.focus(); });
      });
      $("#entrar", el).addEventListener("click", entrar);
      // simulaÃ§Ã£o do SMS chegando e preenchendo sozinho
      agendar(() => "4729".split("").forEach((d, i) => agendar(() => {
        if (ins[i].value) return;
        ins[i].value = d; ins[i].classList.add("preenchido");
        if (i === 3) verificar();
      }, i * 180)), 1800);
      // contagem para reenviar
      let s = 30;
      const t = setInterval(() => { s--; $("#reenviar", el).textContent = s > 0 ? `Reenviar cÃ³digo em 0:${String(s).padStart(2, "0")}` : "Reenviar cÃ³digo"; if (s <= 0) clearInterval(t); }, 1000);
      timers.push(t);
    },
  }),
};

/* ---------- MicrointeraÃ§Ãµes auxiliares ---------- */
function pulsar(botao) {
  botao.classList.remove("pulsa");
  void botao.offsetWidth;
  botao.classList.add("pulsa");
}

function soltarConfete(caixa) {
  const cores = ["#FCEBA4", "#F3A1B8", "#CDB1FF", "#FFFFFF", "#C2255C", "#B09AFF"];
  let html = "";
  for (let i = 0; i < 46; i++) {
    const bola = i % 3 === 0;
    html += `<i class="${bola ? "bola" : ""}" style="
      left:${Math.random() * 100}%;
      background:${cores[i % cores.length]};
      --dx:${(Math.random() * 120 - 60).toFixed(0)}px;
      --rot:${(Math.random() * 720 + 240).toFixed(0)}deg;
      animation-duration:${(2.8 + Math.random() * 2.4).toFixed(2)}s;
      animation-delay:${(Math.random() * 2.2).toFixed(2)}s;
      animation-iteration-count:2"></i>`;
  }
  caixa.innerHTML = html;
}

/* ---------- Eventos globais ---------- */
document.addEventListener("click", (e) => {
  const alvo = e.target.closest("[data-ir],[data-voltar],[data-ajuda],[data-a11y],[data-ouvir],[data-close],[data-termos]");
  if (!alvo) return;
  if (alvo.matches("[data-close]")) return fecharPainel();
  if (alvo.matches("[data-ajuda]")) return abrirAjuda();
  if (alvo.matches("[data-a11y]")) return abrirA11y();
  if (alvo.matches("[data-termos]")) return abrirTermos();
  if (alvo.matches("[data-ouvir]")) return ouvirTela();
  if (alvo.matches("[data-voltar]")) return voltar();
  if (alvo.matches("[data-ir]") && !alvo.disabled) ir(alvo.dataset.ir, { efeito: alvo.dataset.efeito || "direita" });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharPainel();
  if (!baralhoAtual || $("#sheet").classList.contains("aberto")) return;
  if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  if (e.key === "ArrowRight") baralhoAtual.decidir(true);
  if (e.key === "ArrowLeft") baralhoAtual.decidir(false);
});

/* ---------- InÃ­cio ---------- */
carregarA11y();
// Atalho para testar uma tela especÃ­fica: index.html#descobrir
const inicial = location.hash.slice(1);
ir(TELAS[inicial] ? inicial : "abertura", { efeito: "fade" });

