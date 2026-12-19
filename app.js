// ISÓTOPO (conceito NG STUDIO) · JS puro, sem build. Motores do molde Melitta com identidade nova.
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const celular = matchMedia("(max-width: 760px)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (k) => 1 - Math.pow(1 - k, 3);
const ZAP = "5511925175306";
const escala = () => document.documentElement.style.setProperty("--k", Math.max(.72, Math.min(1, innerWidth / 1736, innerHeight / 877)).toFixed(3));
addEventListener("resize", escala); // 1ª conta fica no <head> do index.html, antes de pintar (evita pulo de layout)

/* ───── Gaveta do celular ───── */
const botaoMenu = $(".barra-cel button"), gaveta = $("#gaveta");
const abrirMenu = (abrir) => {
  gaveta.hidden = !abrir; botaoMenu.setAttribute("aria-expanded", abrir);
  botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  $("use", botaoMenu).setAttribute("href", abrir ? "#i-x" : "#i-menu");
  document.body.style.overflow = abrir ? "hidden" : "";
  if (abrir) $("a", gaveta).focus();
};
botaoMenu.addEventListener("click", () => abrirMenu(gaveta.hidden));
gaveta.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !gaveta.hidden) { abrirMenu(false); botaoMenu.focus(); } });

/* ───── Palco: o robô de braços cruzados vira vídeo e acorda em 3 capítulos ───── */
const palco = $("#topo"), tela = $(".palco-tela", palco), roboImg = $(".robo-hero img", palco);
const TOTAL = 95, INICIO = 0.04, FADE = 0.05, FIM = 0.96;
const CORTES = [28, 64]; // quadro em que começam os capítulos 2 e 3
const CHAVES = [0, 18, 50, 94]; // movimento reduzido: um quadro parado por capítulo
const Q = celular ? { W: 600, H: 648 } : { W: 960, H: 540 };
const mix = (a, b, k) => a + (b - a) * k;

// A cápsula nasce na caixa do robô do hero e cresce até o lugar final, abaixo da palavra gigante.
class Quadros {
  constructor(canvas, molde) { this.c = canvas; this.ctx = canvas.getContext("2d"); this.molde = molde; this.img = []; this.atual = -1; this.k = 0; }
  carregar(i) {
    if (!this.img[i]) { const im = new Image(); im.decoding = "async"; im.src = this.molde.replace("{n}", String(i + 1).padStart(4, "0")); im.onload = () => { if (i === this.alvo) this.desenhar(i, true); }; this.img[i] = im; }
    return this.img[i];
  }
  pronto(i) { const im = this.img[i]; return !!(im?.complete && im.naturalWidth); }
  ajustar() {
    const r = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio, 1.5);
    this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d); this.d = d; this.vw = r.width; this.vh = r.height;
    const e = roboImg.getBoundingClientRect(), g = $(".giga-cap", palco), topo = g.offsetTop + g.offsetHeight + 14;
    this.S = { x: e.left - r.left, y: e.top - r.top, w: e.width, h: e.height, r: 40 };
    if (celular) { const w = r.width - 24; this.F = { x: 12, y: topo, w, h: Math.min(w * Q.H / Q.W, r.height - topo + 40), r: 30 }; }
    else { const h = r.height - topo + 40, w = Math.min(h * 0.86, r.width * 0.5); this.F = { x: (r.width - w) / 2, y: topo, w, h, r: 40 }; }
  }
  desenhar(i, forcar = false) {
    this.alvo = i; if (i === this.atual && !forcar) return true;
    let im = this.carregar(i);
    if (!this.pronto(i)) { im = null; for (let k = 1; k < 16; k++) if (this.pronto(i - k)) { im = this.img[i - k]; break; } if (!im) return false; }
    const { S, F, d, ctx } = this, k = this.k;
    const R = { x: mix(S.x, F.x, k), y: mix(S.y, F.y, k), w: mix(S.w, F.w, k), h: mix(S.h, F.h, k), r: mix(S.r, F.r, k) };
    const s = Math.max(R.w / Q.W, R.h / Q.H), W = Q.W * s, H = Q.H * s; // cobre a cápsula, centrado e preso no alto (o capacete nunca corta)
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, this.vw, this.vh);
    ctx.save(); ctx.beginPath(); ctx.roundRect(R.x, R.y, R.w, R.h, R.r); ctx.clip();
    ctx.drawImage(im, R.x + (R.w - W) / 2, R.y, W, H); ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(26,7,16,.22)"; ctx.beginPath(); ctx.roundRect(R.x + 1, R.y + 1, R.w - 2, R.h - 2, R.r - 1); ctx.stroke();
    this.atual = i; return true;
  }
}
const q = new Quadros(tela, `assets/quadros/${celular ? "cel" : "pc"}/f_{n}.webp?v=3`);
const gigas = $$(".giga-cap", palco), caps = $$(".cap", palco), trilho = $$(".trilho li", palco);
let cap = -1, baixando = false;
function baixar() { // os quadros descem em ordem, 4 de cada vez, só depois que a pessoa começa a rolar
  if (baixando) return; baixando = true;
  if (reduzido) return CHAVES.forEach((k) => q.carregar(k));
  let k = 0; const proximo = () => { if (k >= TOTAL) return; const im = q.carregar(k++); if (q.pronto(k - 1)) return proximo(); im.addEventListener("load", proximo, { once: true }); im.addEventListener("error", proximo, { once: true }); };
  for (let j = 0; j < 4; j++) proximo();
}
addEventListener("scroll", baixar, { passive: true, once: true });
addEventListener("pointerdown", baixar, { once: true });
if (roboImg.complete) q.ajustar(); else roboImg.addEventListener("load", () => { q.ajustar(); agendar(); }, { once: true });

palco.atualizar = () => {
  const r = palco.getBoundingClientRect(), curso = r.height - innerHeight;
  if (r.bottom < 0) return;
  const p = lim(-r.top / curso);
  let c = 0, f = -1;
  if (p >= INICIO) {
    if (reduzido) { c = p < 0.36 ? 1 : p < 0.68 ? 2 : 3; f = CHAVES[c]; }
    else { f = Math.round(lim((p - INICIO) / (FIM - INICIO)) * (TOTAL - 1)); c = f < CORTES[0] ? 1 : f < CORTES[1] ? 2 : 3; }
  }
  const op = f < 0 ? 0 : reduzido ? 1 : ease(lim((p - INICIO) / FADE));
  q.k = reduzido ? 1 : ease(lim((p - INICIO - FADE * 0.4) / 0.08));
  const desenhou = f >= 0 && q.desenhar(f, true);
  tela.style.opacity = desenhou ? op : 0;
  palco.classList.toggle("passou", desenhou && op >= 0.999); // o recorte só some quando a cápsula já cobriu ele
  if (c !== cap) {
    cap = c; palco.dataset.cap = c;
    gigas.forEach((w) => w.classList.toggle("ativa", +w.dataset.c === c));
    caps.forEach((w) => w.classList.toggle("ativo", +w.dataset.c === c));
    trilho.forEach((w, k) => w.classList.toggle("cheio", k < c));
    ligarIsotopos();
  }
};

/* Isótopos flutuando o tempo todo (só transform; param fora da tela, com a aba oculta e com movimento reduzido) */
const isos = $$(".iso", palco).map((el, i) => {
  const d = parseFloat(el.style.getPropertyValue("--d"));
  return { el, d, fase: i * 1.91, vel: 0.5 + (i % 5) * 0.12, amp: 8 + d * 18, giro: (i % 2 ? 1 : -1) * (6 + d * 10) };
});
let mx = 0, my = 0, laco = 0, palcoNaTela = true;
const rodando = () => !reduzido && palcoNaTela && !document.hidden && cap <= 1;
function flutuar(t) {
  laco = 0;
  const s = t / 1000, y = Math.max(0, scrollY - palco.offsetTop);
  for (const g of isos) {
    const dx = Math.sin(s * g.vel + g.fase) * g.amp + mx * g.d * 30;
    const dy = Math.cos(s * g.vel * 0.8 + g.fase) * g.amp * 1.3 + my * g.d * 18 - y * g.d * 0.12;
    g.el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${(s * g.giro).toFixed(1)}deg)`;
  }
  if (rodando()) laco = requestAnimationFrame(flutuar);
}
function ligarIsotopos() { if (!laco && rodando()) laco = requestAnimationFrame(flutuar); }
new IntersectionObserver((e) => { palcoNaTela = e[0].isIntersecting; ligarIsotopos(); }).observe(palco);
document.addEventListener("visibilitychange", ligarIsotopos);
if (mouse && !reduzido) palco.addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

/* Partículas no resto do site: só nas laterais (não cobrem texto), animadas por CSS */
{
  let sem = 7; const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
  const tipos = ["verde", "chip", "verde", "tref", "verde", "chip"];
  for (const s of $$("main > section:not(.palco), .rodape")) {
    const n = celular ? 4 : Math.min(10, Math.max(6, Math.round(s.offsetHeight / 160)));
    const caixa = document.createElement("div");
    caixa.className = "isotopos isotopos--secao"; caixa.setAttribute("aria-hidden", "true");
    for (let i = 0; i < n; i++) {
      const lado = (i % 2 ? 100 : 0) + (i % 2 ? -1 : 1) * (celular ? -2 + rnd() * 5 : 0.5 + rnd() * 6); // nas margens, para ficar fora do texto
      const t = Math.round((celular ? 10 : 14) + rnd() * (celular ? 18 : 34)), el = document.createElement("i");
      el.className = "iso iso--" + tipos[(i + s.className.length) % tipos.length];
      el.style.cssText = `--x:${lado.toFixed(1)}%;--y:${(4 + ((i + rnd()) / n) * 88).toFixed(1)}%;--t:${t}px;--dur:${(4 + rnd() * 4).toFixed(1)}s;--atr:-${(rnd() * 6).toFixed(1)}s;--ax:${Math.round(rnd() * 40 - 20)}px;--ay:${Math.round(rnd() * 50 - 25)}px;--rot:${Math.round(rnd() * 140 - 70)}deg`;
      caixa.append(el);
    }
    s.prepend(caixa);
  }
}

/* Cartão "Sobre nós": troca de foto a cada 3,2 s, só com o hero na tela e sem movimento reduzido */
const fotos = $$(".sobre-fotos figure"), contaSobre = $(".sobre-conta b");
let fotoAtual = 0;
if (!reduzido) setInterval(() => {
  if (document.hidden || cap > 0 || scrollY > innerHeight) return;
  fotos[fotoAtual].classList.remove("ativo"); fotoAtual = (fotoAtual + 1) % fotos.length;
  fotos[fotoAtual].classList.add("ativo"); contaSobre.textContent = String(fotoAtual + 1).padStart(2, "0");
}, 3200);

/* ───── Cases: fita 3D curva (computador) ou carrossel de arrastar (celular e movimento reduzido) ───── */
const cases = $("#cases"), fita3d = $(".fita3d", cases), cards = $$(".case", cases), conta = $(".cases-conta b", cases);
const lista = celular || reduzido, N = cards.length;
let atualCase = -1;
const marcar = (i) => { if (i !== atualCase) { atualCase = i; conta.textContent = String(i + 1).padStart(2, "0"); } };
function casesRolar() {
  const r = cases.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const pos = lim(-r.top / (r.height - innerHeight)) * (N - 1), R = Math.min(980, innerWidth * 0.72);
  cards.forEach((el, i) => {
    const d = i - pos, a = d * 30 * Math.PI / 180, op = lim((1.75 - Math.abs(d)) / 0.5); // só o case do meio e os vizinhos aparecem, sem um cobrir o outro
    el.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(1)}px, 0, ${((Math.cos(a) - 1) * R).toFixed(1)}px) rotateY(${(d * 30).toFixed(2)}deg)`;
    el.style.opacity = op.toFixed(3);
    el.style.visibility = op > 0 ? "visible" : "hidden";
    el.style.zIndex = 10 - Math.round(Math.abs(d));
    el.inert = Math.abs(d) > 0.5;
  });
  marcar(Math.round(pos));
}
function irCase(i) {
  i = lim(i, 0, N - 1);
  if (lista) { cards[i].scrollIntoView({ behavior: reduzido ? "auto" : "smooth", inline: "center", block: "nearest" }); return marcar(i); }
  const topo = cases.offsetTop + (i / (N - 1)) * (cases.offsetHeight - innerHeight);
  scrollTo({ top: topo + 2, behavior: "smooth" });
}
$$("[data-passo]", cases).forEach((b) => b.addEventListener("click", () => irCase(atualCase + +b.dataset.passo)));
fita3d.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); irCase(atualCase + d); } });
if (lista) fita3d.addEventListener("scroll", () => marcar(Math.round(fita3d.scrollLeft / (cards[1].offsetLeft - cards[0].offsetLeft))), { passive: true });
marcar(0);

/* ───── Rolagem: um único rAF para palco, fita, cases e cor da barra ───── */
const fita = $(".fita-texto"), escuros = [$(".servicos"), $(".bastidores"), $(".final"), $(".rodape")];
// Manifesto: cada palavra vira um span que acende conforme a frase cruza a tela
const frase = $(".manifesto-frase");
frase.innerHTML = frase.textContent.trim().split(/\s+/).map((p) => `<span class="p">${p}</span>`).join(" ");
const palavras = $$(".p", frase), etapas = $(".etapas"), etapasLi = $$("li", etapas);
function acender() {
  const r = frase.getBoundingClientRect();
  if (r.bottom > 0 && r.top < innerHeight) { const n = reduzido ? palavras.length : Math.round(lim((innerHeight * 0.85 - r.top) / (innerHeight * 0.55)) * palavras.length); palavras.forEach((w, i) => w.classList.toggle("on", i < n)); }
  const e = etapas.getBoundingClientRect();
  if (e.bottom > 0 && e.top < innerHeight) { const p = lim((innerHeight * 0.6 - e.top) / e.height); etapas.style.setProperty("--p", p.toFixed(3)); etapasLi.forEach((li) => li.classList.toggle("on", li.offsetTop + 30 <= p * e.height)); }
}
let pedido = 0;
function rolar() {
  pedido = 0;
  if (fita && !reduzido) {
    const r = fita.parentElement.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) fita.style.transform = `translate3d(${(-((innerHeight - r.top) / (innerHeight + r.height)) * 30).toFixed(2)}%, 0, 0)`;
  }
  palco.atualizar();
  acender();
  if (!lista) casesRolar();
  const pr = palco.getBoundingClientRect();
  const escuro = (pr.top <= 0 && pr.bottom > 60 && cap === 2) || escuros.some((s) => { const b = s.getBoundingClientRect(); return b.top < 50 && b.bottom > 50; });
  document.body.dataset.tema = escuro ? "escuro" : "claro";
  document.body.classList.toggle("com-fundo", pr.bottom < 70); // fora do palco a barra ganha fundo, para o texto não passar por baixo da marca
}
const agendar = () => { if (!pedido) pedido = requestAnimationFrame(rolar); };
addEventListener("scroll", agendar, { passive: true });
addEventListener("resize", () => { q.ajustar(); q.atual = -1; agendar(); });
rolar();

/* ───── Arquivo: filtros em chips ───── */
const chips = $$("[data-filtro]");
chips.forEach((b) => b.addEventListener("click", () => {
  chips.forEach((c) => c.setAttribute("aria-pressed", c === b));
  $$(".peca").forEach((p) => (p.hidden = b.dataset.filtro !== "todos" && p.dataset.tipo !== b.dataset.filtro));
}));

/* ───── Laboratório: cada serviço escolhido vira uma órbita do átomo; o pedido sai pronto para o WhatsApp ───── */
const lab = $("#laboratorio"), form = $(".lab-form", lab), orbitas = $(".orbitas", lab), num = $(".lab-num", lab), erro = $(".lab-erro", lab);
const NS = "http://www.w3.org/2000/svg";
const ANG = [0, 60, 120, 30, 150], VEL = [2.6, 3.4, 4.2, 3, 3.8];
function desenharAtomo() {
  const sel = $$("input[name=servico]:checked", form);
  num.textContent = sel.length;
  const n = Math.max(1, sel.length); // sempre há pelo menos uma órbita, para o átomo não ficar só no núcleo
  orbitas.replaceChildren();
  for (let i = 0; i < n; i++) {
    const g = document.createElementNS(NS, "g"); g.setAttribute("transform", `rotate(${ANG[i]})`);
    const el = document.createElementNS(NS, "ellipse"); el.setAttribute("rx", 52); el.setAttribute("ry", 18);
    if (!sel.length) el.style.opacity = 0.35;
    g.append(el);
    if (sel.length) { // o elétron corre pela própria elipse (animateMotion), pausado fora da tela
      const c = document.createElementNS(NS, "circle"); c.setAttribute("r", 5.5);
      const m = document.createElementNS(NS, "animateMotion");
      m.setAttribute("dur", `${VEL[i]}s`); m.setAttribute("repeatCount", "indefinite"); m.setAttribute("path", "M52 0A52 18 0 1 1 -52 0A52 18 0 1 1 52 0");
      c.append(m); g.append(c);
    }
    orbitas.append(g);
  }
}
form.addEventListener("change", (e) => { if (e.target.name === "servico") desenharAtomo(); });
desenharAtomo();
const atomo = $(".atomo", lab);
atomo.pauseAnimations();
if (!reduzido) new IntersectionObserver((e) => (e[0].isIntersecting && !document.hidden ? atomo.unpauseAnimations() : atomo.pauseAnimations())).observe(lab);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const dados = new FormData(form), servicos = dados.getAll("servico"), nome = String(dados.get("nome") || "").trim();
  const falta = !servicos.length ? "Escolha pelo menos um elemento no passo 1." : !nome ? "Escreva o seu nome no passo 3." : "";
  erro.hidden = !falta; erro.textContent = falta;
  if (falta) { (!servicos.length ? $("input[name=servico]", form) : form.elements.nome).focus(); return; }
  const ideia = String(dados.get("ideia") || "").trim();
  const msg = [`Olá, NG STUDIO! Vi o conceito ISÓTOPO e montei um projeto no laboratório.`, `Nome: ${nome}`, `Preciso de: ${servicos.join(", ")}`, `Prazo: ${dados.get("prazo")}`, ideia && `Ideia: ${ideia}`].filter(Boolean).join("\n");
  window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

/* ───── Estudo de caso: abre num dialog com desafio, ideia e entregas ───── */
const ESTUDOS = [
  { d: "Um selo com artistas de estilos opostos precisava de uma marca que não favorecesse nenhum deles.", i: "Um símbolo líquido que muda de forma a cada lançamento, enquanto cor e tipografia ficam fixas e seguram o reconhecimento.", e: ["Logo mutável", "Sistema de capas", "Guia de marca", "Kit para redes"] },
  { d: "Os eventos se perdiam em posts soltos e ninguém achava a data da próxima corrida.", i: "Um site em que a linha do batimento cardíaco guia a rolagem e leva direto ao calendário.", e: ["Site responsivo", "Calendário de corridas", "Inscrição pelo WhatsApp", "Animação por rolagem"] },
  { d: "Pães de fermentação natural pareciam todos iguais na prateleira.", i: "Rótulos com bolhas que crescem conforme o tempo de fermentação de cada pão: dá para ver a diferença de longe.", e: ["Sistema de rótulos", "Paleta por sabor", "Embalagem para delivery", "Fotos de produto com IA"] },
  { d: "Os clientes queriam ver a bicicleta montada antes de encomendar.", i: "Um configurador 3D em que a pessoa escolhe cor, aro e acessórios e vê a bike girar na tela.", e: ["Configurador 3D", "Página de produto", "Pedido pelo WhatsApp", "Vídeo de lançamento"] },
  { d: "Um festival noturno com identidade que sumia nos stories.", i: "Letras que acendem como letreiro de neon, pensadas primeiro para o vídeo vertical.", e: ["Identidade animada", "Vinhetas", "Cartazes", "Pacote de stories"] },
  { d: "Um site frio demais para uma clínica de bem-estar.", i: "Formas orgânicas, ritmo lento e agendamento direto pelo WhatsApp, sem formulário longo.", e: ["Site institucional", "Agenda pelo WhatsApp", "Guia de fotos", "Textos das páginas"] },
];
const estudo = $(".estudo");
let quemAbriu = null;
$$(".case-ver").forEach((b) => b.addEventListener("click", () => {
  const card = b.closest(".case"), x = ESTUDOS[+card.dataset.i];
  quemAbriu = b;
  const capa = $(".capa", card).cloneNode(true); capa.removeAttribute("aria-hidden");
  $(".estudo-capa", estudo).replaceChildren(capa); $(".estudo-capa", estudo).setAttribute("style", card.getAttribute("style"));
  $(".estudo-tipo", estudo).textContent = $(".etiqueta", card).textContent;
  $("#estudo-titulo").textContent = $("h3", card).textContent;
  $(".estudo-desafio", estudo).textContent = x.d; $(".estudo-ideia", estudo).textContent = x.i;
  $(".estudo-entregas", estudo).replaceChildren(...x.e.map((s) => Object.assign(document.createElement("li"), { textContent: s })));
  estudo.showModal();
}));
$(".estudo-fechar").addEventListener("click", () => estudo.close());
estudo.addEventListener("click", (e) => { if (e.target === estudo) estudo.close(); });
estudo.addEventListener("close", () => quemAbriu?.focus());

/* ───── Reator de marca: nome, clima e eixos da fonte montam uma prévia de identidade ao vivo ───── */
const CLIMAS = {
  radioativo: ["#FDC4DA", "#7B1534", "#18D40D", "#1A0710"],
  calmo: ["#EEF2EA", "#2F5D50", "#A8C69F", "#1C2B26"],
  brutal: ["#F2F2F2", "#111111", "#FF3B00", "#2E2A26"],
  doce: ["#FFF4E8", "#B83A5E", "#FFB648", "#4A2340"],
};
const reator = $(".reator-controles"), quadro = $(".quadro");
// luminância WCAG: acima de 0,179 o texto escuro contrasta mais que o claro (o verde #18D40D caía no claro com 1,8:1)
const claro = (hex) => { const n = parseInt(hex.slice(1), 16), c = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * c(n >> 16) + .7152 * c((n >> 8) & 255) + .0722 * c(n & 255) > .179; };
function reagir() {
  const f = reator.elements, nome = f.nome.value.trim() || "Sua marca", cores = CLIMAS[f.clima.value];
  ["--q-fundo", "--q-cor", "--q-acento", "--q-tinta"].forEach((v, i) => quadro.style.setProperty(v, cores[i]));
  quadro.style.setProperty("--q-peso", f.peso.value); quadro.style.setProperty("--q-largura", f.largura.value + "%"); quadro.style.setProperty("--q-raio", f.cantos.value + "px");
  f["o-peso"].value = f.peso.value; f["o-largura"].value = f.largura.value; f["o-cantos"].value = f.cantos.value;
  $$(".q-nome", quadro).forEach((el) => (el.textContent = nome));
  $$(".q-monograma", quadro).forEach((el) => (el.textContent = nome[0].toUpperCase()));
  $(".q-dominio", quadro).textContent = nome.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "") || "suamarca";
  $(".q-pesos", quadro).textContent = `${f.peso.value} · ${f.largura.value}%`;
  $$(".q-paleta span", quadro).forEach((s, i) => { s.style.background = cores[i]; s.style.color = claro(cores[i]) ? "#1A0710" : "#FFF0F5"; $("small", s).textContent = cores[i]; });
}
reator.addEventListener("input", reagir);
reator.addEventListener("submit", (e) => e.preventDefault());
reagir();
$(".reator-enviar").addEventListener("click", () => {
  const f = reator.elements;
  const msg = `Olá, NG STUDIO! Brinquei no reator de marca do ISÓTOPO e quero algo assim:\nNome: ${f.nome.value.trim() || "(ainda sem nome)"}\nClima: ${f.clima.value}\nPeso ${f.peso.value}, largura ${f.largura.value}%, cantos ${f.cantos.value}px`;
  window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});
