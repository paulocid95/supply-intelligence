// Efeitos da página inicial. O Streamlit pode reexecutar este script a cada
// interação, então tudo é idempotente: cada elemento é ligado uma única vez.
(() => {
  if (window.__siEfeitos) { window.__siEfeitos.vincular(); return; }

  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: -999, y: -999 };
  let rede = null;   // { canvas, ctx, pontos }
  let agendado = false;

  // ---------------- Rede de partículas que reage ao mouse ----------------
  function iniciarRede(canvas) {
    const ctx = canvas.getContext("2d");
    rede = { canvas, ctx, pontos: [] };
    redimensionar();
    requestAnimationFrame(quadro);
  }
  function redimensionar() {
    if (!rede) return;
    const W = (rede.canvas.width = innerWidth), H = (rede.canvas.height = innerHeight);
    const n = Math.min(90, Math.floor((W * H) / 16000));
    rede.pontos = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    }));
  }
  function quadro() {
    if (!rede || !rede.canvas.isConnected) { rede = null; return; }   // saiu da página inicial
    const { ctx, pontos } = rede, W = rede.canvas.width, H = rede.canvas.height;
    ctx.clearRect(0, 0, W, H);
    for (const p of pontos) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140 && d > 0) { p.x += (dx / d) * 1.6; p.y += (dy / d) * 1.6; }   // foge do cursor
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = "rgba(140,180,255,.7)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
    }
    for (let i = 0; i < pontos.length; i++) for (let j = i + 1; j < pontos.length; j++) {
      const a = pontos[i], b = pontos[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(110,150,255,${0.22 * (1 - d / 130)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    for (const p of pontos) {
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < 200) {
        ctx.strokeStyle = `rgba(91,224,176,${0.35 * (1 - d / 200)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    requestAnimationFrame(quadro);
  }

  addEventListener("resize", redimensionar);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

  // ---------------- Cursor-alvo ----------------
  // Adaptado do TargetCursor (React Bits) para JavaScript puro: a mira gira enquanto o mouse anda e
  // trava, com cantos em colchete, sobre o que é clicável. Só existe na página inicial e com mouse
  // (em telas de toque o cursor normal continua).
  function iniciarCursor() {
    const fino = matchMedia("(hover: hover) and (pointer: fine)");
    const ALVOS = ".si-btn, .st-key-si_acoes button, .st-key-si_cta button, .si-passo, .si-fonte:not(.fixo), .si-rodape a, .si-vlink, .si-vcapa";
    const GIRO = 2, ENCAIXE = 0.2, TAMANHO = 36, CANTO = 12, ESPESSURA = 3, FOLGA = 6, PONTO = 4;
    const ANGULOS = [0, 90, 180, 270], QUARTO = Math.PI / 2;

    const estilo = document.createElement("style");
    estilo.textContent = `
      .si-cursor { position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; mix-blend-mode: difference; }
      .si-cursor__canto { position: absolute; top: 0; left: 0; box-sizing: border-box; border-style: solid;
        border-color: var(--si-cursor-cor, #fff); transform-origin: 0 0; will-change: transform;
        width: ${CANTO}px; height: ${CANTO}px; border-width: ${ESPESSURA}px 0 0 ${ESPESSURA}px; }
      .si-cursor__ponto { position: absolute; top: 0; left: 0; border-radius: 50%; width: ${PONTO}px; height: ${PONTO}px;
        background: var(--si-cursor-cor, #fff); will-change: transform; }
      .si-cursor__rotulo { position: absolute; top: 0; left: 0; color: var(--si-cursor-cor, #fff); font: 500 12px Inter, sans-serif;
        line-height: 1; white-space: nowrap; opacity: 0; will-change: transform, opacity; }`;
    const esconde = document.createElement("style");   // esconde a seta do sistema enquanto a mira está ativa
    document.head.append(estilo, esconde);

    const raiz = document.createElement("div");
    raiz.className = "si-cursor"; raiz.setAttribute("aria-hidden", "true"); raiz.style.opacity = "0";
    const cantos = ANGULOS.map(() => raiz.appendChild(Object.assign(document.createElement("span"), { className: "si-cursor__canto" })));
    const ponto = raiz.appendChild(Object.assign(document.createElement("span"), { className: "si-cursor__ponto" }));
    const rotulo = raiz.appendChild(Object.assign(document.createElement("span"), { className: "si-cursor__rotulo" }));
    document.body.appendChild(raiz);

    // Molas amortecidas: cada valor persegue o seu alvo
    const mola = (s, alvo, rigidez, amortecimento, dt) => {
      for (let i = 0, h = dt / 2; i < 2; i++) { s.v += (rigidez * (alvo - s.x) - amortecimento * s.v) * h; s.x += s.v * h; }
    };
    const m = () => ({ x: 0, v: 0 });
    const cx = m(), cy = m(), meiaL = m(), meiaA = m(), raio = m(), giro = m(), trava = m(), aperto = m(), presenca = m();
    const ptr = { x: 0, y: 0, dentro: false, visto: false, apertado: false };
    let alvo = null, raioAlvo = 0, quarto = 0, velGiro = 0, raf = 0, ultimo = 0, ultimoRotulo = "";

    const naPagina = () => fino.matches && !!document.getElementById("si-fundo");
    const atualizarSeta = () => {
      const regra = ptr.dentro ? "html, html * { cursor: none !important; }" : "";
      if (esconde.textContent !== regra) esconde.textContent = regra;
    };
    const procurar = (x, y, el) => (el || document.elementFromPoint(x, y))?.closest?.(ALVOS) || null;
    const travar = (prox) => {
      if (prox === alvo) return;
      alvo = prox;
      if (alvo) { quarto = Math.round(giro.x / QUARTO); raioAlvo = parseFloat(getComputedStyle(alvo).borderTopLeftRadius) || 0; velGiro = 0; }
    };
    const sair = () => { ptr.dentro = false; ptr.apertado = false; travar(null); atualizarSeta(); acordar(); };

    function quadroCursor(agora) {
      raf = 0;
      const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 1 / 60;
      ultimo = agora;
      if (ptr.dentro && !naPagina()) { ptr.dentro = false; travar(null); atualizarSeta(); }   // saiu da página inicial
      if (alvo && !alvo.isConnected) travar(null);

      const r = alvo ? alvo.getBoundingClientRect() : null;
      const travado = !!r && ptr.dentro;
      const w0 = 4.6 / ENCAIXE, k = w0 * w0, c = 2 * 0.62 * w0;
      mola(presenca, ptr.dentro ? 1 : 0, 260, 32, dt);
      mola(trava, travado ? 1 : 0, k, 2 * w0, dt);
      mola(aperto, ptr.apertado ? 1 : 0, 900, 40, dt);

      let gx = ptr.x, gy = ptr.y, gw = TAMANHO / 2, gh = TAMANHO / 2, gr = Math.min(2, CANTO / 4);
      if (travado) {
        const mx = r.left + r.width / 2, my = r.top + r.height / 2;
        gx = mx + (ptr.x - mx) * 0.08; gy = my + (ptr.y - my) * 0.08;   // paralaxe: a mira se inclina para o mouse
        const impar = Math.abs(quarto) % 2 === 1, w = r.width / 2 + FOLGA, h = r.height / 2 + FOLGA;
        gw = impar ? h : w; gh = impar ? w : h;
        gr = Math.min(raioAlvo + FOLGA, CANTO);
      }
      if (!ptr.dentro && presenca.x < 0.01) ptr.visto = false;
      if (!ptr.visto) { cx.x = gx; cy.x = gy; meiaL.x = gw; meiaA.x = gh; ptr.visto = ptr.dentro; }

      const seg = travado ? k : 2200, segC = travado ? c : 2 * Math.sqrt(2200);
      mola(cx, gx, seg, segC, dt); mola(cy, gy, seg, segC, dt);
      mola(meiaL, gw, k, c, dt); mola(meiaA, gh, k, c, dt); mola(raio, gr, k, 2 * w0, dt);
      if (travado) mola(giro, quarto * QUARTO, k, c, dt);
      else {
        const vel = GIRO > 0 && !reduz ? (Math.PI * 2) / GIRO : 0;
        velGiro += (vel - velGiro) * (1 - Math.exp(-dt * 3));
        giro.v = velGiro; giro.x += velGiro * dt;
      }

      const aperta = 1 - aperto.x * 0.14, cos = Math.cos(giro.x), sin = Math.sin(giro.x);
      const w = Math.max(0, meiaL.x) * aperta, h = Math.max(0, meiaA.x) * aperta;
      const local = [[-w, -h], [w, -h], [w, h], [-w, h]];
      const rr = Math.max(0, Math.min(raio.x, CANTO)), graus = (giro.x * 180) / Math.PI;
      let esq = Infinity, topo = Infinity;
      cantos.forEach((canto, i) => {
        const [lx, ly] = local[i], x = cx.x + lx * cos - ly * sin, y = cy.x + lx * sin + ly * cos;
        esq = Math.min(esq, x); topo = Math.min(topo, y);
        canto.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(ANGULOS[i] + graus).toFixed(2)}deg)`;
        canto.style.borderTopLeftRadius = `${rr.toFixed(2)}px`;
      });
      ponto.style.transform = `translate3d(${ptr.x}px, ${ptr.y}px, 0) translate(-50%, -50%) scale(${(1 - aperto.x * 0.35).toFixed(3)})`;

      const texto = alvo ? alvo.getAttribute("data-cursor-label") || "" : "";
      if (texto && texto !== ultimoRotulo) rotulo.textContent = texto;
      if (texto) ultimoRotulo = texto;
      const mostra = texto ? Math.max(0, Math.min(1, trava.x)) : 0;
      rotulo.style.transform = `translate3d(${esq.toFixed(2)}px, ${(topo - 8).toFixed(2)}px, 0) translateY(-100%) translateY(${((1 - mostra) * 4).toFixed(2)}px)`;
      rotulo.style.opacity = mostra.toFixed(3);

      raiz.style.opacity = Math.max(0, Math.min(1, presenca.x)).toFixed(3);

      const parado = !ptr.dentro && presenca.x < 0.002 && Math.abs(presenca.v) < 0.002 && Math.abs(trava.x) < 0.002 && Math.abs(aperto.x) < 0.002;
      const girando = ptr.dentro && !travado && velGiro > 0.0001;
      const mexendo = Math.abs(cx.v) + Math.abs(cy.v) + Math.abs(meiaL.v) + Math.abs(meiaA.v) + Math.abs(giro.v) > 0.01
        || Math.abs(gx - cx.x) + Math.abs(gy - cy.x) > 0.05
        || Math.abs(trava.v) + Math.abs(aperto.v) + Math.abs(presenca.v) > 0.001;
      if (!parado && (girando || mexendo || travado)) raf = requestAnimationFrame(quadroCursor);
      else ultimo = 0;
    }
    function acordar() { if (!raf) raf = requestAnimationFrame(quadroCursor); }

    addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      ptr.x = e.clientX; ptr.y = e.clientY;
      const dentro = naPagina();
      if (dentro !== ptr.dentro) { ptr.dentro = dentro; atualizarSeta(); }
      travar(dentro ? procurar(ptr.x, ptr.y, e.target) : null);
      acordar();
    }, { passive: true });
    addEventListener("pointerdown", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      ptr.apertado = true; acordar();
    }, { passive: true });
    addEventListener("pointerup", () => { ptr.apertado = false; acordar(); }, { passive: true });
    addEventListener("scroll", () => { if (ptr.dentro) { travar(procurar(ptr.x, ptr.y)); acordar(); } }, { passive: true, capture: true });
    document.documentElement.addEventListener("pointerleave", sair);
    addEventListener("blur", sair);
    fino.addEventListener("change", sair);
  }
  iniciarCursor();

  // ---------------- Efeito de clique (onda) e volta ao topo ----------------
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".si-btn, .st-key-si_acoes button, .st-key-si_cta button");
    if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), o = document.createElement("span");
    o.className = "si-onda";
    o.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(o); setTimeout(() => o.remove(), 700);
    if (b.closest(".st-key-si_demo, .st-key-si_cta")) {
      // Ao abrir a demonstração, o painel começa do topo
      document.querySelectorAll("[data-testid='stMain'], .stMain, [data-testid='stAppViewContainer']").forEach((el) => el.scrollTo?.(0, 0));
      scrollTo(0, 0);
    }
  }, true);

  // ---------------- Vídeo de apresentação ----------------
  // O selo "Veja o vídeo" do topo rola suavemente até a seção do vídeo
  document.addEventListener("click", (e) => {
    const link = e.target.closest(".si-vlink");
    if (!link) return;
    e.preventDefault();
    document.getElementById("si-video")?.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "start" });
  });

  // Cria o <video> (o filtro do st.html não garante a tag): horizontal no computador, vertical no celular.
  // A capa com o botão de play some quando o vídeo começa e volta quando ele termina.
  function montarVideo(tela) {
    const palco = tela.closest(".si-vpalco"), capa = palco.querySelector(".si-vcapa");
    const vertical = matchMedia("(max-width: 700px)").matches;
    palco.classList.toggle("vert", vertical);
    const v = document.createElement("video");
    v.src = vertical ? tela.dataset.v : tela.dataset.h;
    v.poster = vertical ? tela.dataset.capaV : tela.dataset.capaH;
    v.preload = "metadata";
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    tela.appendChild(v);
    capa.addEventListener("click", () => {
      v.controls = true;
      palco.classList.add("tocando");
      v.play().catch(() => {});
    });
    v.addEventListener("ended", () => {
      v.controls = false;
      palco.classList.remove("tocando");
      capa.querySelector("b").textContent = "Assistir de novo";
    });
  }

  // ---------------- Revelar ao rolar ----------------
  const observador = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("vis"); observador.unobserve(e.target); }
  }), { threshold: 0.12 });

  // ---------------- Passos com detalhe ----------------
  const DETALHES = [
    { t: "📤 Passo 1: Envie seus dados", i: [
      "<b>Formatos:</b> um Excel com abas (Estoque, Cotações, Ocorrências, Vendas) ou arquivos CSV separados.",
      "<b>Do jeito que estiver:</b> colunas com nomes diferentes, cabeçalho fora da primeira linha e linhas de \"TOTAL\" são reconhecidos automaticamente.",
      "<b>Coluna não reconhecida?</b> Você mesmo aponta qual coluna é o quê, numa lista simples.",
      "<b>Seus limites:</b> informe a partir de quantas unidades um item entra em alerta ou excesso. Se não informar, usamos o nosso padrão (alerta até 15 unidades, excesso acima de 100), que fica visível na tela.",
      "<b>Privacidade:</b> os dados ficam só na sua sessão e somem quando você fecha a página. Limite de 5 MB e 10 mil linhas por arquivo." ] },
    { t: "🧹 Passo 2: Higienização automática", i: [
      "<b>Preços:</b> \"R$ 1.234,56\", \"1234.56\" e \"1,234.56\" viram o mesmo número.",
      "<b>Quantidades:</b> \"12 un\", \"12,0\" e células vazias são corrigidas; estoques negativos são sinalizados.",
      "<b>Fornecedores:</b> \"FORNECEDOR A LTDA\" e \"forn. a\" são unificados em um só nome.",
      "<b>Produtos:</b> nomes parecidos em abas diferentes são ligados entre si, e SKUs duplicados são somados.",
      "<b>Casos duvidosos</b> são mostrados para você confirmar. Nada é descartado em silêncio: tudo aparece no relatório de limpeza." ] },
    { t: "📊 Passo 3: Análise inteligente", i: [
      "<b>Estoque:</b> status de cada item, capital imobilizado e produtos em ruptura.",
      "<b>Fornecedores:</b> nota de 0 a 100 combinando preço (30%), prazo (20%), lote mínimo (10%) e confiabilidade (40%).",
      "<b>Risco:</b> processos judiciais e problemas graves sem solução classificam o fornecedor como 🔴 Perigoso.",
      "<b>Compras:</b> a melhor opção de cada produto ao lado da mais barata e da mais rápida, com o motivo de cada uma ter perdido.",
      "<b>Previsão:</b> com o histórico de vendas, quando cada item acaba e quanto comprar." ] },
    { t: "🤖 Passo 4: Pergunte à IA", i: [
      "<b>Em português:</b> \"o que preciso comprar esta semana?\", \"qual fornecedor devo evitar?\".",
      "<b>Contexto completo:</b> a IA lê o estoque, as cotações e o ranking de risco.",
      "<b>Com responsabilidade:</b> nunca recomenda um fornecedor perigoso como opção principal e explica o porquê de cada sugestão.",
      "<b>Uso consciente:</b> limite de perguntas por sessão para manter o serviço gratuito." ] },
  ];
  // Ilustrações animadas dos passos (SVG via JS: o filtro do st.html remove <svg>)
  const ILUSTRACOES = [
    "<svg width=\"140\" height=\"100\" viewBox=\"0 0 140 100\"> <rect x=\"35\" y=\"70\" width=\"70\" height=\"20\" rx=\"6\" fill=\"none\" stroke=\"#3987e5\" stroke-width=\"3\"/> <g class=\"si-doc\"><rect x=\"55\" y=\"18\" width=\"30\" height=\"38\" rx=\"4\" fill=\"#1d2c5a\" stroke=\"#7fb6ff\" stroke-width=\"2\"/> <line x1=\"61\" y1=\"30\" x2=\"79\" y2=\"30\" stroke=\"#7fb6ff\" stroke-width=\"2\"/><line x1=\"61\" y1=\"38\" x2=\"79\" y2=\"38\" stroke=\"#7fb6ff\" stroke-width=\"2\"/> <line x1=\"61\" y1=\"46\" x2=\"72\" y2=\"46\" stroke=\"#7fb6ff\" stroke-width=\"2\"/></g> </svg>",
    "<svg width=\"140\" height=\"100\" viewBox=\"0 0 140 100\"> <g><rect class=\"si-cel\" x=\"20\" y=\"22\" width=\"30\" height=\"20\" rx=\"4\"/><rect class=\"si-cel\" x=\"55\" y=\"22\" width=\"30\" height=\"20\" rx=\"4\"/> <rect class=\"si-cel\" x=\"90\" y=\"22\" width=\"30\" height=\"20\" rx=\"4\"/><rect class=\"si-cel\" x=\"20\" y=\"50\" width=\"30\" height=\"20\" rx=\"4\"/> <rect class=\"si-cel\" x=\"55\" y=\"50\" width=\"30\" height=\"20\" rx=\"4\"/><rect class=\"si-cel\" x=\"90\" y=\"50\" width=\"30\" height=\"20\" rx=\"4\"/></g> <g class=\"si-varre\"><rect x=\"0\" y=\"14\" width=\"6\" height=\"66\" rx=\"3\" fill=\"#a99cff\" opacity=\".8\"/><text x=\"-4\" y=\"12\" font-size=\"12\">✨</text></g> </svg>",
    "<svg width=\"140\" height=\"100\" viewBox=\"0 0 140 100\"> <g><rect class=\"si-bar\" x=\"25\" y=\"40\" width=\"16\" height=\"45\" rx=\"3\" fill=\"#3987e5\"/><rect class=\"si-bar\" x=\"50\" y=\"25\" width=\"16\" height=\"60\" rx=\"3\" fill=\"#9085e9\"/> <rect class=\"si-bar\" x=\"75\" y=\"50\" width=\"16\" height=\"35\" rx=\"3\" fill=\"#199e70\"/><rect class=\"si-bar\" x=\"100\" y=\"15\" width=\"16\" height=\"70\" rx=\"3\" fill=\"#e0a020\"/></g> <line x1=\"18\" y1=\"86\" x2=\"124\" y2=\"86\" stroke=\"#3a4a7a\" stroke-width=\"2\"/> </svg>",
    "<svg width=\"140\" height=\"100\" viewBox=\"0 0 140 100\"> <g class=\"si-bolha\"><rect x=\"14\" y=\"16\" width=\"78\" height=\"26\" rx=\"12\" fill=\"#1d2c5a\" stroke=\"#7fb6ff\"/><text x=\"24\" y=\"33\" font-size=\"10\" fill=\"#cfe0ff\">O que comprar?</text></g> <g class=\"si-bolha b2\"><rect x=\"44\" y=\"52\" width=\"84\" height=\"30\" rx=\"12\" fill=\"#3987e5\"/><text x=\"54\" y=\"71\" font-size=\"10\" fill=\"#fff\">🤖 iPhone 15 com B</text></g> </svg>",
  ];
  function abrirPasso(n) {
    document.querySelectorAll(".si-passo").forEach((p) => p.classList.toggle("ativo", +p.dataset.p === n));
    const det = document.getElementById("si-detalhe");
    if (!det) return;
    det.classList.remove("entra"); void det.offsetWidth;
    det.innerHTML = `<h3>${DETALHES[n].t}</h3><ul>${DETALHES[n].i.map((x) => `<li>${x}</li>`).join("")}</ul>`;
    det.classList.add("entra");
  }

  // ---------------- Antes e depois ----------------
  const LINHAS = [
    [["  iphone 15 128gb ", "iPhone 15 128GB"], ["FORNECEDOR A LTDA", "Fornecedor A"], ["R$ 4.599,00", "4599.00"], ["12 un", "12"], ["", "Smartphones"]],
    [["Galaxy S24", "Galaxy S24"], ["forn. a", "Fornecedor A"], ["3,899.90", "3899.90"], ["-3", "0 ⚠️"], ["celular", "Smartphones"]],
    [["FONE JBL tune", "Fone JBL Tune"], ["Fornecedor_B", "Fornecedor B"], ["R$199", "199.00"], ["doze", "12"], ["Audio", "Fones de Ouvido"]],
    [["Carregador 20W", "Carregador 20W"], ["fornecedor b ", "Fornecedor B"], ["89,9", "89.90"], ["", "0"], ["carregadores", "Carregadores"]],
  ];
  const RELATORIO = ["✓ 4 preços padronizados", "✓ 4 fornecedores unificados em 2", "✓ 3 categorias deduzidas", "✓ 3 quantidades corrigidas", "⚠️ 1 estoque negativo sinalizado"];
  function sujar(caixa) {
    caixa.querySelector("tbody").innerHTML = LINHAS.map((l) => `<tr>${l.map((c) =>
      `<td class="${c[0] !== c[1] ? "sujo" : ""}">${c[0] === "" ? '<i style="opacity:.5">(vazio)</i>' : c[0]}</td>`).join("")}</tr>`).join("");
    caixa.querySelector(".si-rel").innerHTML = RELATORIO.map((r) => `<span>${r}</span>`).join("");
    caixa.querySelector(".si-ad-titulo").textContent = "❌ Antes: dados brutos";
    caixa.querySelector(".si-btn").textContent = "✨ Higienizar";
    caixa.dataset.limpo = "";
  }
  function limpar(caixa) {
    const tds = [...caixa.querySelectorAll("tbody td")]; let k = 0;
    LINHAS.flat().forEach((c, i) => {
      if (c[0] !== c[1]) setTimeout(() => { tds[i].textContent = c[1]; tds[i].className = "limpo"; }, 140 * k++);
    });
    [...caixa.querySelector(".si-rel").children].forEach((s, i) => setTimeout(() => s.classList.add("vis"), 140 * k + 200 * i));
    caixa.querySelector(".si-ad-titulo").textContent = "✅ Depois: dados higienizados";
    caixa.querySelector(".si-btn").textContent = "↺ Bagunçar de novo";
    caixa.dataset.limpo = "1";
  }

  // ---------------- O que a planilha precisa ter ----------------
  const FONTES = [
    { n: "📦 Estoque", d: '<span class="si-obrig">Obrigatório.</span> <code>produto</code> <code>quantidade</code> <code>preço</code> · opcional: <code>sku</code> <code>categoria</code> <code>fornecedor</code> <code>estoque_minimo</code>', on: true, fixo: true },
    { n: "💰 Cotações", d: "<code>produto</code> <code>fornecedor</code> <code>preço</code> · opcional: <code>prazo_dias</code> <code>lote_minimo</code>", on: false },
    { n: "⚠️ Ocorrências", d: "<code>fornecedor</code> <code>tipo</code> <code>data</code> · opcional: <code>gravidade</code> <code>status</code> <code>data_resolucao</code>", on: false },
    { n: "📈 Vendas", d: "<code>produto</code> <code>data</code> <code>quantidade_vendida</code>", on: false },
  ];
  const LIBERA = [
    { n: "📊 Visão Geral", r: [0] }, { n: "📋 Tabela completa", r: [0] }, { n: "🚨 Alertas de ruptura", r: [0] },
    { n: "🤖 Assistente de IA", r: [0] }, { n: "🏭 Fornecedores", r: [1] }, { n: "🛒 Simulador de compras", r: [1] },
    { n: "🛡️ Ranking & Risco", r: [1, 2] }, { n: "📈 Previsão de demanda", r: [3] },
  ];
  function desenharFontes(fEl, lEl) {
    fEl.innerHTML = FONTES.map((f, i) => `<div class="si-fonte ${f.on ? "on" : ""} ${f.fixo ? "fixo" : ""}" data-i="${i}"
      data-cursor-label="${f.on ? "Desligar" : "Ligar"}">
      <div class="si-chk">${f.on ? "✓" : ""}</div><div><h4>${f.n}</h4><p>${f.d}</p></div></div>`).join("");
    const ok = (l) => l.r.every((r) => FONTES[r].on);
    const ativos = LIBERA.filter(ok).length;
    lEl.innerHTML = LIBERA.map((l) => `<div class="si-lib ${ok(l) ? "on" : ""}">${l.n}<span class="si-cad">${ok(l) ? "🔓" : "🔒"}</span></div>`).join("")
      + `<div class="si-barra-prog"><div style="width:${(ativos / LIBERA.length) * 100}%"></div></div>`
      + `<div class="si-prog-txt">${ativos} de ${LIBERA.length} análises liberadas${ativos === LIBERA.length ? " 🎉 potencial máximo!" : ""}</div>`;
    fEl.querySelectorAll(".si-fonte").forEach((el) => el.addEventListener("click", () => {
      const f = FONTES[+el.dataset.i];
      if (f.fixo) return;
      f.on = !f.on; desenharFontes(fEl, lEl);
    }));
  }

  // ---------------- Contadores ----------------
  function contar(el) {
    const fim = +el.dataset.conta, t0 = performance.now();
    (function passo(t) {
      const k = Math.min(1, (t - t0) / 1600);
      el.textContent = Math.round(fim * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(passo);
    })(t0);
  }

  // ---------------- Liga cada elemento novo uma única vez ----------------
  // Cada efeito tem a sua própria marca: um elemento pode receber vários efeitos
  function novos(seletor) {
    const marca = "si" + seletor.replace(/[^a-z]/gi, "");
    return [...document.querySelectorAll(seletor)].filter((el) => !el.dataset[marca] && (el.dataset[marca] = "1"));
  }
  function vincular() {
    const canvas = document.getElementById("si-rede");
    if (canvas && !reduz && (!rede || rede.canvas !== canvas)) iniciarRede(canvas);

    novos(".si-tilt").forEach((el) => {
      const forca = el.classList.contains("si-painel") ? 12 : 7;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
        if (!reduz) el.style.transform = `perspective(900px) rotateY(${(x - 0.5) * forca}deg) rotateX(${(0.5 - y) * forca}deg)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });

    novos(".si-rev").forEach((el, i) => {
      if (reduz) { el.classList.add("vis"); return; }
      el.style.transitionDelay = (i % 4) * 90 + "ms"; observador.observe(el);
    });
    novos("[data-conta]").forEach(contar);
    novos(".si-vtela").forEach(montarVideo);

    const passos = novos(".si-passo");
    passos.forEach((p) => {
      const ilus = p.querySelector(".si-ilus");
      if (ilus) ilus.innerHTML = ILUSTRACOES[+p.dataset.p] || "";
      p.addEventListener("click", () => abrirPasso(+p.dataset.p));
    });
    if (passos.length) abrirPasso(0);

    novos(".si-ad").forEach((caixa) => {
      sujar(caixa);
      caixa.querySelector(".si-btn").addEventListener("click", () => (caixa.dataset.limpo ? sujar(caixa) : limpar(caixa)));
    });

    const fEl = novos("#si-fontes")[0];
    if (fEl) desenharFontes(fEl, document.getElementById("si-libera"));
  }
  function agendar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(() => { agendado = false; vincular(); });
  }

  window.__siEfeitos = { vincular };
  new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true });
  vincular();
})();
