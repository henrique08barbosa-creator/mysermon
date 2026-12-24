/* Organiza o material do pregador sem internet e sem IA: só separa e posiciona, nunca reescreve. */
(() => {
const B = typeof module !== "undefined" ? require("./biblia.js") : window.BIBLIA;
const { fold, palavras, toks } = B;
const nw = s => (String(s).match(/\S+/g) || []).length;
const norm = s => fold(String(s || "")).replace(/[^a-z0-9]+/g, " ").trim();
const up1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const LIG = "e|o|a|os|as|de|do|da|dos|das|em|no|na|nos|nas|com|sem|por|para|pra|que|se|um|uma|mas|ou|ao|aos|pelo|pela|como|sua|seu|nossa|nosso|quando|porque|entre|sobre|ate";
const PARA = new Set((LIG + "|nao|sao|foi|era|ser|ter|tem|esta|este|isso|essa|esse|aquele|ele|ela|eles|elas|voce|voces|nos|eu|meu|minha|mais|muito|ja|tambem|so|la|aqui|ai|entao|vai|vamos|todo|toda|todos|cada|quem|qual|onde|porem|ainda|assim|sempre|nunca|hoje|dia|coisa|gente|pessoa|pessoas|fazer|faz|diz|disse|pode|estar|estao|havia|tinha|estava|nossas|nossos|suas|seus|depois|antes|agora|mesmo|mesma|ha|pequeno|pequena|pequenos|pequenas|grande|grandes|outro|outra|outros|outras|primeiro|primeira|segundo|segunda|proprio|propria|vida toda|vez|vezes").split("|"));
const FORTE = new Set("deus jesus cristo senhor espirito fe graca amor cruz reino igreja oracao perdao salvacao proposito esperanca vida coracao santidade obediencia vitoria promessa promessas tempestade medo paz fidelidade confianca".split(" "));

const EMO = /[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu;
const limpa = s => s.replace(/\*\*|__/g, "").replace(/(^|\s)[*_](\S(?:.*?\S)?)[*_](?=[\s.,;:!?)]|$)/g, "$1$2").replace(/(?![\d#*])[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, "").replace(/\s+/g, " ").trim();
const pontas = s => s.replace(/^[\s–—:;,.•·-]+|[\s–—:;,-]+$/g, "").trim();
const caixaAlta = s => { const z = s.replace(/[^A-Za-zÀ-ú]/g, ""); return z.length > 3 && z === z.toUpperCase(); };

let NOMES = new Set();
const desalta = t => desalta0(t).replace(/[A-Za-zÀ-ú]+/g, w => NOMES.has(w) ? up1(w) : w);
const desalta0 = t => up1(t.toLowerCase()).replace(/(^|[^A-Za-zÀ-ú])(deus|jesus|cristo|senhor|espírito santo|bíblia|pai|davi|moisés|abraão|paulo|pedro|elias|josé|jó|israel|jerusalém)(?![A-Za-zÀ-ú])/g, (a, p, w) => p + w.replace(/(^|\s)\S/g, c => c.toUpperCase()));

// Rótulos que o pregador escreve: "Introdução:", "Texto base:", "Aplicação:" …
const ROT = [
  ["titulo", /^(?:t[ií]tulo|tema|assunto)(?: (?:da|do) \S+)?$/i],
  ["passagem", /^(?:textos?(?: (?:base|b[ií]blicos?|principal|chave|[aá]ureo))*|leitura(?: b[ií]blica)?|passagem(?: \S+)?|vers[ií]culos?[- ](?:base|chave|principal)|refer[eê]ncia(?: b[ií]blica)?|base b[ií]blica)$/i],
  ["intro", /^(?:introdu[cç][aã]o|abertura)$/i],
  ["fim", /^(?:conclus[aã]o(?: (?:e|\/) (?:apelo|ora[cç][aã]o|aplica[cç][aã]o))?|considera[cç][oõ]es finais|encerramento|fechamento|ora[cç][aã]o final|para (?:concluir|encerrar|terminar))$/i],
  ["apelo", /^(?:apelo(?: final)?|convite|chamado)$/i],
  ["ponte", /^(?:transi[cç][aã]o|ponte|gancho)$/i],
  ["perg", /^(?:perguntas?(?: .{0,30})?|para refletir|reflex[aã]o|quebra[- ]gelo)$/i],
  ["lembr", /^(?:lembrar|lembrete|enfatizar|[eê]nfase|pausar?|convidar|obs(?:erva[cç][aã]o)?|nota|dica|din[aâ]mica|perguntar)$/i],
  ["cit", /^(?:cita[cç][aã]o|frase)$/i],
  ["dado", /^(?:data|pregador(?:a)?|pastor(?:a)?|igreja|local|dura[cç][aã]o|s[eé]rie|hor[aá]rio)$/i],
  ["grupo", /^(?:desenvolvimento|esbo[cç]o|t[oó]picos?|pontos?(?: principais)?|mensagem|estudo|serm[aã]o|prega[cç][aã]o|vers[ií]culos?|roteiro)$/i],
];
const rotulo = s => { const x = pontas(s.replace(/[.:]+$/, "")); for (const [k, r] of ROT) if (r.test(x)) return k; return ""; };

const ORD = "primeir|segund|terceir|quart|quint|sext|setim|oitav";
const RX_ORD = new RegExp(`^(?:(?:e|entao|agora|bom|irmaos)[, ]+)*(?:(?:em|o|a|nosso|nossa|meu|minha)\\s+)?(?:${ORD})[oa]\\s+(?:lugar|ponto|topico|coisa|licao|verdade|motivo|razao|passo|principio|ensinamento|aspecto|atitude|chave|segredo|lembranca|area|tipo)\\b`);
const RX_ORD2 = new RegExp(`^(?:${ORD})[oa]\\s*[,:–—-]`);
const RX_TIRA = new RegExp(`^.{0,25}?\\b(?:primeir|segund|terceir|quart|quint|sext|s[eé]tim|oitav)[oa]\\s*(?:lugar|ponto|t[oó]pico|coisa|li[cç][aã]o|verdade|motivo|raz[aã]o|passo|princ[ií]pio|ensinamento|aspecto|atitude|chave|segredo|lembran[cç]a|[aá]rea|tipo)?[\\s,:–—-]*(?:(?:que|para)\\s+[^,.]{0,40}?\\s(?=[eé]\\s))?(?:[eé]\\s+(?:a\\s+de\\s+)?(?:que\\s+)?)?[\\s,:–—-]*`, "i");
const RX_FIM = /^(?:(?:e|entao|agora|bom|irmaos)[, ]+)*(?:concluindo|para (?:concluir|terminar|encerrar|finalizar)|pra (?:concluir|terminar|encerrar|finalizar)|em conclusao|finalizando|encerrando|quero (?:concluir|terminar|encerrar)|vou (?:concluir|terminar|encerrar))\b/;

const ABR = /\b(Pr|Pra|Dr|Dra|Sr|Sra|Ev|Pb|Rev|Prof|St|Sto|Sta|cap|caps|v|vv|ver|vers|pág|p|ex|etc|séc|[A-ZÀ-Ú])\.(?=\s)/g;
function frases(t) {
  return String(t).replace(ABR, "$1\u0002").split(/\n+/)
    .flatMap(x => x.split(/(?<=[.!?…]["”'’)\]]*)\s+(?=["“'‘(\[]?[A-ZÀ-Ú0-9])/))
    .map(x => x.replace(/\u0002/g, ".").trim()).filter(Boolean).flatMap(folego);
}
// Ditado sem pontuação: corta antes de "então", "mas", "porque"… quando a frase não acaba nunca.
function folego(f) {
  if (nw(f) <= 45) return [f];
  const w = f.split(" "), o = []; let c = [];
  w.forEach((x, i) => {
    const F = fold(x), forte = /^(?:entao|mas|porque|agora|quando|ai|porem|quero|vamos|hoje|irmaos)$/.test(F), fraca = /^(?:e|que|se|ele|ela|eu|nos|voce|deus|jesus)$/.test(F);
    if (c.length >= 10 && w.length - i > 5 && !/\d/.test(x + c[c.length - 1]) && (forte || c.length >= 18 && fraca && !new RegExp(`^(?:${LIG})$`).test(fold(c[c.length - 1])) || c.length >= 28)) { o.push(c.join(" ")); c = []; }
    c.push(x);
  });
  if (c.length) o.push(c.join(" ")); return o;
}
// Frase longa vira linhas menores, quebrando onde a pessoa respiraria.
function linhas(f) {
  if (nw(f) <= 20) return f;
  const p = f.split(/(?<=[;:])\s+|(?<=,)\s+(?=(?:mas|por[eé]m|porque|pois|para que|para|ent[aã]o|por isso|quando|enquanto|embora|e n[aã]o|e que|e sim|como)\s)|(?<=\S)\s+(?=[–—]\s)/);
  const o = [];
  p.forEach(x => { const u = o[o.length - 1]; if (u && (nw(u) < 7 || nw(x) < 5 || nw(u) + nw(x) <= 14)) o[o.length - 1] = u + " " + x; else o.push(x); });
  return o.join("\n");
}

/* ---------- linhas do material ---------- */
function lerLinhas(texto) {
  const L0 = String(texto).normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\u00a0\u2007\u202f]/g, " ").replace(/[\u200B\uFEFF]/g, "").split("\n").map(s => s.trim());
  // texto copiado de PDF: junta a linha cortada no meio da frase
  const L = [];
  L0.forEach(l => { const a = L[L.length - 1]; if (a && l && a.length > 40 && (/[a-zà-ú,]$/.test(a) && /^[a-zà-ú]/.test(l) || new RegExp(`\\s(?:${LIG})$`).test(fold(a)) && /^[A-ZÀ-Ú]/.test(l)) && !/^[a-e]\)/.test(l)) L[L.length - 1] = a + " " + l; else L.push(l); });
  const out = []; let vaga = true;
  L.forEach(raw => {
    if (!raw || /^[-–—_=*•.~\s]{3,}$/.test(raw)) { vaga = true; return; }
    raw = raw.replace(/^(?:>\s*)+/, ""); if (!raw) { vaga = true; return; }
    const o = { raw, vaga, tipo: "", nivel: 0, item: false }; vaga = false;
    let s = raw, m;
    if ((m = s.match(/^(#{1,6})\s+/))) { o.tipo = "md"; o.nivel = m[1].length; s = s.slice(m[0].length); }
    const negrito = /^[-•*\s]*(\*\*|__|\*)(?=\S)[^*_]+\1\s*:?\s*$/.test(s) && !/^\*\s/.test(s);
    const emoji = /^\s*(?![\d#*])\p{Extended_Pictographic}/u.test(s) || /^\d\uFE0F?\u20E3/u.test(s);
    if (/^\d\uFE0F?\u20E3/u.test(s)) s = s.replace(/^(\d)\uFE0F?\u20E3\s*/u, "$1. ");
    s = s.replace(/^\s*(?![\d#*])[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, "");
    if ((m = s.match(/^[-–—•●▪►➤✓→*]\s+/))) { o.item = true; s = s.slice(m[0].length); }
    s = s.replace(/^(\*\*|__)\s*/, "$1");
    const semN = s.replace(/^[*_]+/, "");
    if ((m = semN.match(/^(?:ponto|t[oó]pico|parte|passo|li[cç][aã]o)\s+(?:n[ºo°]\s*)?(\d{1,2}|[IVX]{1,4})\b\s*[:.)–—-]?\s*/i))) { o.forte = "ponto"; o.num = 1; s = semN.slice(m[0].length); }
    else if ((m = semN.match(/^\d{1,2}\.\d{1,2}\.?\)?\s+/)) && !/^\d{1,2}\.\d{1,2}\s*$/.test(semN)) { o.item = true; s = semN.slice(m[0].length); }
    else if ((m = semN.match(/^(\d{1,2})\s*(?:[.)ºª°]|[–—-](?=\s))\s*(?=\D)/)) && +m[1] < 30) { o.forte = "num"; o.num = +m[1]; s = semN.slice(m[0].length); }
    else if ((m = semN.match(/^(?:X|IX|IV|V?I{1,3}|V)\s*[.)–—-]\s*/))) { o.forte = "rom"; s = semN.slice(m[0].length); }
    else if ((m = semN.match(/^[a-hA-H]\)\s*/))) { o.item = true; s = semN.slice(m[0].length); }
    o.t = limpa(s); if (!o.t) { vaga = true; return; }
    if (!o.tipo) o.tipo = o.forte || (caixaAlta(o.t) && nw(o.t) <= 14 && !B.refs(o.t).length ? "alta" : negrito ? "neg" : emoji && o.t.length < 70 ? "emoji" : "");
    if (o.tipo === "neg" && o.t.length > 100) o.tipo = "";
    const numerado = !!o.forte;
    // rótulo sozinho ("Introdução") ou com conteúdo ("Tema: …")
    o.rot = rotulo(o.t); o.resto = "";
    if (!o.rot && (m = o.t.match(/^([^:–—]{3,45}?)\s*(?::|\s[–—-])\s*(.+)$/)) && !B.refs(m[1]).length) { const r = rotulo(m[1]); if (r && !(r === "grupo")) { o.rot = r; o.resto = m[2]; } }
    if (!o.rot && o.tipo === "md" && (m = o.t.match(/^(introdu[cç][aã]o|conclus[aã]o)\b/i))) o.rot = /^i/i.test(m[1]) ? "intro" : "fim";
    if (numerado && !["intro", "fim"].includes(o.rot)) { o.rot = ""; o.resto = ""; }
    out.push(o);
  });
  return out;
}

/* ---------- versículos, citações e perguntas dentro do texto ---------- */
const RX_VER = /[\s(\[]*\b(ARC|ARA|NVI|NVT|NAA|NTLH|ACF|KJA|KJV|NBV|BKJ|TB|A21|AEC|RA|RC)\b[)\]]?/;
const RX_LER = /^(?:(?:vamos|e|agora|abra(?:m)?|sua|a|b[ií]blia|em|no|na|leia(?:m|mos)?|ler|lendo|leitura|texto|tamb[eé]m|veja(?:m|mos)?|confira|cf|ver|ref|est[aá]|escrito|base|b[ií]blic[oa]|vers[ií]culos?|refer[eê]ncia|diz|assim|conforme)[\s:.,–—-]*)*$/i;
const semAspas = s => s.replace(/^[\s“”"«»‘’'(\[–—:-]+|[\s“”"«»‘’')\]–—:;,(-]+$/g, "").replace(/\s+/g, " ").trim();
const semNumV = (s, vs) => { let t = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, " "); const N = new Set(vs.map(v => String(v[1]))); return t.replace(/(^|[\s“"(.,;!?])(\d{1,3})(?:[.)]\s*|\s+|(?=[A-Za-zÀ-ú“"]))/g, (a, p, n) => N.has(n) ? p : a).replace(/\s+/g, " ").trim(); };

const NOME = "(?:(?:Pr|Pra|Dr|Rev|São|Santo|Santa)\\.?\\s+)?[A-ZÀ-Ú][\\wÀ-ú.'-]*(?:\\s+(?:d[aeo]s?|von|van|e|[A-ZÀ-Ú][\\wÀ-ú.'-]*)){0,5}";
const DISSE = "(?:disse|dizia|diz|escreveu|afirmou|afirma|declarou|ensinou|ensinava|falou|certa vez disse|j[aá] dizia|costumava dizer)";
const BIBL = /^(?:jesus|deus|senhor|cristo|paulo|pedro|joao|moises|davi|ele|ela|eles|os discipulos|satanas|o diabo|elias|jo|isaias|jeremias|maria|marta|tome|pilatos|o anjo|biblia|palavra)\b/;

function autorPerto(antes, depois) {
  let m = depois.match(new RegExp(`^\\s*[.]?\\s*(?:[–—-]+|\\()\\s*(${NOME})\\s*\\)?\\s*\\.?\\s*$`));
  if (m) return { autor: m[1], a: antes.length, d: m[0].length };
  m = depois.match(new RegExp(`^\\s*[,.]?\\s*(?:como\\s+)?${DISSE}\\s+(?:o\\s+|a\\s+)?(${NOME})\\s*\\.?\\s*$`));
  if (m && !BIBL.test(fold(m[1]))) return { autor: m[1], a: antes.length, d: m[0].length };
  m = antes.match(new RegExp(`(?:^|[.!?]\\s+)(?:(?:[Cc]omo|[Cc]erta vez|[Jj][aá])\\s+)*(?:${DISSE}\\s+)?(?:(?:o|a|O|A)\\s+)?(?:(?:pastor|pastora|te[oó]logo|escritor|escritora|evangelista|pregador)\\s+)?(${NOME})(?:\\s+(?:certa vez\\s+)?${DISSE}(?:\\s+(?:certa vez|assim|que))?)?\\s*[:,]\\s*$`));
  if (m && new RegExp(DISSE).test(m[0]) && !BIBL.test(fold(m[1])) && /^[\s.]*$/.test(depois)) return { autor: m[1], a: m.index + (/^[.!?]/.test(m[0]) ? 1 : 0), d: depois.length };
  m = antes.match(new RegExp(`(?:^|[.!?]\\s+)[Ss]egundo\\s+(${NOME})\\s*[:,]\\s*$`));
  if (m && !BIBL.test(fold(m[1])) && /^[\s.]*$/.test(depois)) return { autor: m[1], a: m.index + (/^[.!?]/.test(m[0]) ? 1 : 0), d: depois.length };
  return null;
}

// Transforma as linhas de um tópico numa sequência: texto, versículo, citação, lembrete.
function fluxo(ls, ctx0, base) {
  const U = []; let ctx = ctx0 || null, modo = "";
  const poe = u => { U.push(u); };
  const verso = (r, text, ver, antes) => { const u = { k: "v", ref: B.nome(r), text: text || B.texto(r.b, r.vs), version: text ? ver || "" : B.sigla(), fonte: text ? "material" : "biblia", b: r.b, vs: r.vs }; const ja = U.find(x => x.k === "v" && x.ref === u.ref); if (ja) { if (text && ja.fonte === "biblia") Object.assign(ja, u); return; } if (antes != null) U.splice(antes, 0, u); else U.push(u); };
  const texto = (t, o) => { t = t.replace(/\(\s*[;,.]?\s*\)/g, "").replace(/\s+([.,;:!?])/g, "$1").replace(/\s+/g, " ").trim(); if (!/[A-Za-zÀ-ú0-9]/.test(t)) return; poe({ k: "t", t, item: !!(o && o.item), par: !!(o && o.vaga), sub: !!(o && o.sub) }); };

  for (let i = 0; i < ls.length; i++) {
    const o = ls[i]; if (o.feito) continue;
    let t = o.rot && o.resto ? o.resto : o.t; const nl = B.refs(t).length;
    if (o.vaga && modo && !o.rot && !o.item && !/\?$/.test(t)) modo = "";
    if (o.rot === "perg" || o.rot === "lembr" || o.rot === "ponte" || o.rot === "cit" || o.rot === "apelo") {
      if (!o.resto) { modo = o.rot; if (o.rot === "lembr" && /^paus/i.test(o.t)) { poe({ k: "k", t: "Pausar" }); modo = ""; } continue; }
      const nome = pontas(o.t.slice(0, o.t.length - o.resto.length));
      if (o.rot === "ponte") { poe({ k: "b", t }); continue; }
      if (o.rot === "perg") { poe({ k: "k", t: "Perguntar: " + t }); continue; }
      if (o.rot === "apelo") { poe({ k: "k", t: "Apelo: " + t }); continue; }
      if (o.rot === "lembr") { poe({ k: "k", t: (/^(obs|nota|dica|lembrete)/i.test(nome) ? "Lembrar" : /^[eê]nfase/i.test(nome) ? "Enfatizar" : up1(nome.toLowerCase())) + ": " + t }); continue; }
    } else if (modo && !o.sub && !(o.rot && o.rot !== "passagem")) {
      if (modo === "ponte") { poe({ k: "b", t }); continue; }
      if (modo === "perg" && /\?/.test(t)) { poe({ k: "k", t: "Perguntar: " + t }); continue; }
      if (modo === "apelo") { poe({ k: "k", t: "Apelo: " + t }); continue; }
      if (modo === "lembr") { poe({ k: "k", t: "Lembrar: " + t }); continue; }
    } else if (o.rot === "grupo" && !o.resto) continue;
    else if (o.rot && !o.resto && !o.sub) { modo = ""; continue; }
    else if (/^(?:aplica[cç][aã]o|ilustra[cç][aã]o|contexto|exemplo)/i.test(t)) modo = "";

    let R = B.refs(t);
    // "v. 16" usa o último livro e capítulo citados
    if (ctx) for (const m of t.matchAll(/(?:^|[\s(])(?:vers[ií]culos?|vers\.|vv?\.)\s*(\d{1,3})(?:\s*[-–a]\s*(\d{1,3}))?(?!\d)/gi)) {
      const s = m.index + (/^[\s(]/.test(m[0]) ? 1 : 0), e = m.index + m[0].length; if (R.some(r => s < r.e && e > r.s)) continue;
      const C = !nl && base && base.vs.some(v => v[1] === +m[1]) ? { b: base.b, c: base.vs.find(v => v[1] === +m[1])[0] } : ctx;
      const vs = []; for (let v = +m[1]; v <= Math.min(+(m[2] || m[1]), +m[1] + 40); v++) if (B.texto(C.b, [[C.c, v]])) vs.push([C.c, v]);
      if (vs.length) R.push({ b: C.b, vs, s, e, ctx: 1 });
    }
    R = R.filter(r => !r.inv).sort((a, b) => a.s - b.s);
    if (R.length) { const r = R[R.length - 1]; ctx = { b: r.b, c: r.vs[r.vs.length - 1][0] }; }

    if (R.length) {
      const pos = U.length, r0 = R[0], grupo = R.filter(r => r.s === r0.s);
      let resto = t; const verM = t.match(RX_VER), ver = verM ? verM[1] : "";
      // texto do versículo na mesma linha, antes ou depois da referência
      const antes = t.slice(0, r0.s), depois = t.slice(R[R.length - 1].e).replace(RX_VER, " ");
      const casa = (s, r, aspas) => { const x = semNumV(semAspas(s), r.vs); return nw(x) >= 4 && B.parecido(x, r.b, r.vs) >= (aspas ? .3 : .52) ? x : null; };
      if (R.length === 1 || grupo.length === R.length) {
        let r = r0; if (grupo.length > 1) r = { ...r0 };
        const intro = RX_LER.test(antes.replace(/[“"(\[]/g, "").trim());
        const asD = depois.match(/^([^"“”«»]{0,60}?)["“«]([^"”»]+)["”»]/), asA = antes.match(/["“«]([^"“”»]+)["”»]?[\s–—(\[,.-]*$/);
        let x;
        if (asD && (x = casa(asD[2], r, 1))) {
          const meio = asD[1].replace(/[)\]]/g, " ").replace(/\b(?:diz(?: que)?|est[aá] escrito)\b/gi, " ");
          const fa = [...frases(antes), ...(/[.!?…]\s*$/.test(antes) ? [""] : [])], ult = fa.length > 1 && RX_LER.test(fa[fa.length - 1].trim());
          if (ult && RX_LER.test(meio.replace(/[\s:–—,.-]+/g, " ").trim())) texto(fa.slice(0, -1).join(" "), o);
          else if (!intro || !RX_LER.test(meio.replace(/[\s:–—,.-]+/g, " ").trim())) texto(pontas((t.slice(0, r.e) + asD[1]).replace(RX_VER, " ")).replace(/[.]$/, "") + ":", o);
          verso(r, x, ver); const d2 = pontas(depois.slice(asD[0].length).replace(/^[\s.)\]]+/, "").replace(/^[(\[]\s*[)\]]?/, "")); if (nw(d2)) texto(d2, {}); continue;
        }
        if (asA && (x = casa(asA[1], r, 1))) { const a2 = antes.slice(0, asA.index).trim(); if (a2 && !RX_LER.test(a2)) texto(a2, o); verso(r, x, ver); const d2 = pontas(depois.replace(/^[\s)\].]+/, "")); if (d2) texto(d2, {}); continue; }
        if (intro && !/^\s*,?\s*que\b/i.test(depois) && (x = casa(depois, r))) { verso(r, x, ver); continue; }
        if (/^[\s)\].]*$/.test(depois) && (x = casa(antes, r))) { verso(r, x, ver); continue; }
        // referência sozinha na linha: o texto pode estar nas linhas de baixo ou na de cima
        if (intro && !nw(pontas(depois.replace(/[)\]]/g, "")))) {
          let ac = "", melhor = null;
          for (let j = i + 1; j < Math.min(ls.length, i + 2 + r.vs.length); j++) { const p = ls[j]; if (p.feito || p.sub || p.rot || B.refs(p.t).length) break; ac += " " + p.raw.replace(/\*\*|__/g, ""); const y = semNumV(semAspas(ac), r.vs), q = nw(y) >= 4 ? B.parecido(y, r.b, r.vs) : 0; if (q >= (/^\s*["“«\d]/.test(ls[i + 1].raw) ? .35 : .5) && (!melhor || q > melhor.q)) melhor = { q, y, j }; }
          if (melhor) { verso(r, melhor.y, ver); for (let j = i + 1; j <= melhor.j; j++) ls[j].feito = 1; continue; }
          const u = U[U.length - 1]; if (u && u.k === "t") { const y = semNumV(semAspas(u.t), r.vs); if (nw(y) >= 4 && B.parecido(y, r.b, r.vs) >= .5) { U.pop(); verso(r, y, ver); continue; } }
          if (u && u.k === "q" && !u.autor && B.parecido(u.t, r.b, r.vs) >= .3) { U.pop(); verso(r, u.t, ver); continue; }
          grupo.forEach(g => verso(g)); continue;
        }
      }
      // várias referências, ou referência no meio da frase
      const soRefs = R.reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), t).replace(RX_VER, " ");
      if (RX_LER.test(soRefs.replace(/[()\[\];,.&"“”]|\be\b/g, " ").replace(/\s+/g, " ").trim())) { R.forEach(r => verso(r)); continue; }
      // cada frase leva os versículos dela: citado no fim, vem depois; anunciado no texto, vem antes
      let ini = 0; const fr = frases(t); let par = o.vaga;
      fr.forEach(f => {
        const s = t.indexOf(f, ini), e = s + f.length; ini = e; const meus = R.filter(r => r.s >= s && r.s < e); let y = f;
        const pd = []; const an = [];
        [...meus].reverse().forEach(r => {
          const a = r.s - s, z = r.e - s, le = y.slice(0, a), dir = y.slice(z);
          if (/[(\[][^)\]]*$/.test(le) && /^[^(\[]*[)\]]/.test(dir) && le.length > 3) { y = le + dir; pd.unshift(r); }
          else if (/[–—-]\s*$/.test(le) && /^[\s.]*$/.test(dir)) { y = le.replace(/\s*[–—-]\s*$/, "") + dir.trim(); pd.unshift(r); }
          else if (!(r.ctx && !/^[\s(]*$/.test(le) && 0)) an.unshift(r);
        });
        y = y.replace(/[(\[]\s*(?:cf\.?|ver|veja|leia|em)?[\s;,e]*(?:ARC|ARA|NVI|NVT|NAA|NTLH|ACF|KJA|NBV)?\s*[)\]]/gi, "");
        an.forEach(r => verso(r));
        const nu = B.refs(y).filter(r => !r.inv).reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), y);
        if (!RX_LER.test(nu.replace(/[()\[\],.;:–—-]|\be\b/g, " ").replace(/\s+/g, " ").trim())) texto(y, { item: o.item, vaga: par, sub: o.sub }); par = false;
        pd.forEach(r => verso(r));
      });
      continue;
    }

    // citação com autor
    const q = t.match(/["“«]([^"“”«»]{12,})["”»]/);
    if (q && nw(q[1]) >= 4) {
      const antes = t.slice(0, q.index), depois = t.slice(q.index + q[0].length); let a = autorPerto(antes, depois), prox = 0;
      if (!a && !antes.trim() && !depois.replace(/[.\s]/g, "")) {
        const n = ls[i + 1], m = n && !n.feito && n.raw.match(new RegExp(`^\\s*(?:[–—-]+|\\()\\s*(${NOME})\\s*\\)?\\s*\\.?$`));
        if (m) { a = { autor: m[1], a: 0, d: depois.length }; prox = 1; } else a = { autor: "", a: 0, d: depois.length };
      }
      const uv = U[U.length - 1];
      if (a && !a.autor && uv && uv.k === "v" && B.parecido(q[1], uv.b, uv.vs) >= .3) { if (uv.fonte === "biblia") Object.assign(uv, { text: semNumV(q[1].trim(), uv.vs), version: "", fonte: "material" }); continue; }
      if (a) { const x = antes.slice(0, a.a).trim(); if (x) texto(x, o); poe({ k: "q", t: q[1].trim(), autor: (a.autor || "").replace(/\s*\.$/, "") }); if (prox) ls[i + 1].feito = 1; const d = depois.slice(a.d).trim(); if (d) texto(d, {}); modo = ""; continue; }
    }
    if (o.rot === "cit" || modo === "cit") { const m = t.match(new RegExp(`^(.*?)\\s*(?:[–—-]|\\()\\s*(${NOME})\\)?\\.?$`)); poe({ k: "q", t: semAspas(m ? m[1] : t), autor: m ? m[2] : "" }); modo = ""; continue; }
    // orientação para o próprio pregador
    let m;
    if ((m = t.match(/^[(\[]\s*((?:pausa|pausar|perguntar|enfatizar|orar|lembrar|convidar|apelo|olhar|contar|mostrar)\b[^)\]]*)[)\]]\.?$/i))) { poe({ k: "k", t: up1(m[1]) }); continue; }
    if ((m = t.match(/^(perguntar|enfatizar|pausar|lembrar|convidar)\b(?:\s+(?:que|se|a todos))?[\s:–—-]+(.+)$/i)) && nw(t) <= 30) { poe({ k: "k", t: up1(m[1].toLowerCase()) + ": " + m[2] }); continue; }
    if (/\?["”]?$/.test(t) && frases(t).length === 1 && nw(t) <= 25 && !/\b(?:n[eé]|n[aã]o [eé]|certo|t[aá]|am[eé]m|ok|viu)\?$/i.test(t) && !o.sub && U.length) { poe({ k: "k", t: "Perguntar: " + t }); continue; }
    texto(t, o);
  }
  U.ctx = ctx; return U;
}

// Sequência → tópico no formato do aplicativo
function montar(title, U) {
  const p = { title, dev: "", subs: [], refs: [], quotes: [], tips: [], transition: "" };
  const visto = [], repetida = f => { const n = norm(f); if (n.split(" ").length < 4) return false; if (visto.includes(n)) return true; visto.push(n); return false; };
  const total = U.filter(u => u.k === "t").reduce((a, u) => a + nw(u.t), 0), max = total > 260 ? 34 : 24;
  let g = null, dev = [], sub = "", abriu = false;
  const fecha = () => { if (g) { let t = g.f.map(linhas).join("\n"); if (sub) { t = "**" + sub + "**\n" + t; sub = ""; } p.subs.push(t); g = null; } };
  U.forEach(u => {
    if (u.k === "t") {
      if (u.sub) { fecha(); if (sub) p.subs.push("**" + sub + "**"); sub = u.t.replace(/[:.]$/, ""); abriu = true; return; }
      const fs = frases(u.t).filter(f => !repetida(f)); if (!fs.length) return;
      if (u.item) { fecha(); abriu = true; }
      if (u.par) { fecha(); if (dev.length) abriu = true; }
      fs.forEach(f => {
        // abertura curta do tópico; o resto vira itens
        if (!abriu && dev.length < 3 && nw(dev.join(" ")) + nw(f) <= 42) { dev.push(f); return; }
        abriu = true;
        if (g && (nw(g.f.join(" ")) + nw(f) > max || g.f.length >= 3)) fecha();
        g ? g.f.push(f) : g = { f: [f] };
      });
      if (u.item) fecha();
      return;
    }
    fecha(); abriu = abriu || u.k === "v" || dev.length > 0;
    const after = p.subs.length;
    if (u.k === "v") p.refs.push({ ref: u.ref, text: u.text, version: u.version, after, fonte: u.fonte });
    else if (u.k === "q") p.quotes.push({ text: u.t, author: u.autor, after });
    else if (u.k === "k") p.tips.push({ text: u.t, after });
    else if (u.k === "b") p.transition = (p.transition ? p.transition + " " : "") + u.t;
  });
  fecha(); if (sub) p.subs.push("**" + sub + "**");
  p.dev = dev.map(linhas).join("\n");
  return p;
}

/* ---------- títulos tirados do próprio texto ---------- */
function tituloDoTexto(fs, geral) {
  const tf = new Map(); fs.forEach(f => palavras(f).forEach(w => { if (w.length > 3 && !PARA.has(w) || FORTE.has(w)) tf.set(w, (tf.get(w) || 0) + 1); }));
  const peso = w => { const n = tf.get(w); return n ? n * Math.log(1 + (geral.n + 1) / (geral.df.get(w) || 1)) * (FORTE.has(w) ? 1.3 : 1) : 0; };
  let best = null;
  fs.forEach((f, i) => {
    if (B.refs(f).length) return;
    const cl = [[f, 1]]; f.split(/[,;:–—]\s+/).forEach((x, k, a) => { if (a.length > 1) cl.push([x, 0]); });
    cl.forEach(([x, inteira]) => {
      x = x.replace(/^["“(]+|["”).!…,;:]+$/g, "").trim(); const n = nw(x), F = fold(x), ult = palavras(x).pop() || "";
      if (n < 3 || n > 9 || x.length > 62 || !/^[A-Za-zÀ-ú]/.test(x) || new RegExp(`^(?:${LIG})$`).test(ult)) return;
      if (/^(?:e|mas|entao|por isso|assim|porque|pois|ou|quando|depois|ai|ele|ela|eles|elas|isso|isto|esse|essa|este|esta|vamos|peca|leia|hoje|agora|nesse|neste|nessa|nesta|que|se|como|para|pra|onde|eu|bom|ne|la|ali|so|ja|tambem|talvez|ate|com|em|no|na|de|do|da|ao|irmaos|gente|voces?|repara|repare|olha|olhe|veja|vejam|note|perceba|lembra|lembre|amem|gloria|ou seja|sabe|entende|imagina|imagine)\b/.test(F) || /\b(?:ne|ta|tipo assim)$|["“”]/.test(F)) return;
      const nota = palavras(x).reduce((a, w) => a + peso(w), 0) / Math.sqrt(n) + (inteira ? 1.2 : 0) + (i === 0 ? .8 : i < 3 ? .4 : 0) + (/!$/.test(f) ? .4 : 0) + (/\b(?:nao|sempre|nunca|precisa|chama|quer|deus|jesus)\b/.test(F) ? .5 : 0) + (/\bnao e\b.*\be\b/.test(F) ? 2 : /\be (?:um|uma|o|a|maior|mais)\b/.test(F) ? .8 : 0) - (/\b(?:disse|falou|perguntou|eu|minha|meu)\b/.test(F) ? .8 : 0);
      if (!best || nota > best.nota) best = { nota, t: up1(x), i, inteira };
    });
  });
  if (best) return best;
  // ditado sem pontuação: usa os assuntos mais citados
  if (fs.length && fs.reduce((a, x) => a + nw(x), 0) / fs.length > 13 && !fs.some(x => /[.!?]$/.test(x))) {
    const c = new Map(); fs.join(" ").replace(/(?:^|\s)(?:[oa]s?|d[oa]s?|n[oa]s?|uma?|à|ao|pel[oa]s?)\s+([A-Za-zÀ-ú]{4,})(?=\s|$)/g, (_, w) => { const k = w.toLowerCase(); if (!PARA.has(fold(k))) c.set(k, (c.get(k) || 0) + (FORTE.has(fold(k)) ? 1.5 : 1) / Math.sqrt(geral.df.get(fold(k)) || 1)); return ""; });
    const top = [...c].sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]); if (top.length) return { t: up1(top.join(" e ")), i: -1 };
  }
  const f = (fs.find(x => !B.refs(x).length && nw(x) > 3) || fs[0] || "").replace(/[.!…]+$/, ""), w = f.split(/\s+/);
  if (w.length <= 9) return { t: up1(f), i: -1 };
  let c = w.slice(0, 8); while (c.length > 3 && new RegExp(`^(?:${LIG})$`).test(fold(c[c.length - 1]).replace(/[^a-z]/g, ""))) c.pop();
  return { t: up1(c.join(" ").replace(/[,;:]$/, "")) + "…", i: -1 };
}

// Texto corrido: acha onde o assunto muda, preferindo parágrafos e partes de tamanho parecido.
function dividir(S, k) {
  const n = S.length; if (n <= k) return S.map((_, i) => i);
  const W = [0]; S.forEach((s, i) => W.push(W[i] + nw(s.t))); const alvo = W[n] / k;
  const T = S.map(s => toks(s.t).filter(w => w.length > 3 && !PARA.has(w)));
  const quebra = i => { const a = new Map(), b = new Map(); for (let j = Math.max(0, i - 4); j < i; j++) T[j].forEach(w => a.set(w, (a.get(w) || 0) + 1)); for (let j = i; j < Math.min(n, i + 4); j++) T[j].forEach(w => b.set(w, (b.get(w) || 0) + 1)); let ab = 0, aa = 0, bb = 0; a.forEach((v, w) => { aa += v * v; ab += v * (b.get(w) || 0); }); b.forEach(v => bb += v * v); return aa && bb ? 1 - ab / Math.sqrt(aa * bb) : 1; };
  const bonus = S.map((s, i) => i ? quebra(i) * .5 + (s.par ? .9 : 0) + (/^(?:agora|outra coisa|alem disso|e tem mais|olha|veja|mas|quando)\b/.test(fold(s.t)) ? .15 : 0) - (/^(?:e|isso|ele|ela|porque|pois|entao|por isso|assim|esse|essa)\b/.test(fold(s.t)) ? .35 : 0) : 0);
  const D = Array.from({ length: k + 1 }, () => Array(n + 1).fill(-1e9)), P = D.map(r => r.map(() => 0)); D[0][0] = 0;
  for (let g = 1; g <= k; g++) for (let e = g; e <= n; e++) for (let s = g - 1; s < e; s++) { if (D[g - 1][s] < -1e8) continue; const d = (W[e] - W[s]) / alvo - 1, v = D[g - 1][s] + bonus[s] - 1.6 * d * d; if (v > D[g][e]) { D[g][e] = v; P[g][e] = s; } }
  const c = []; for (let g = k, e = n; g > 0; g--) { e = P[g][e]; c.unshift(e); } return c;
}

/* ---------- pedido do pregador ---------- */
const NUMS = { um: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8 };
function pedido(g) {
  const f = fold(String(g || "")), m = f.match(/\b(\d{1,2}|um|dois|duas|tres|quatro|cinco|seis|sete|oito)\s+(?:pontos?|topicos?|partes?)\b/);
  return { n: m ? Math.max(1, Math.min(10, NUMS[m[1]] || +m[1])) : 0, semPerg: /\bsem\s+(?:as\s+)?(?:perguntas?|lembretes?)\b/.test(f) };
}

/* ---------- principal ---------- */
function organizar(material, guia) {
  const L = lerLinhas(material), avisos = [], ped = pedido(guia); if (!L.length) return { points: [], avisos };
  NOMES = new Set((String(material).match(/(?<=[a-zà-ú,] )[A-ZÀ-Ú][a-zà-ú]{2,}/g) || []).map(w => w.toLowerCase()));
  let title = "", passage = null; const dados = [];
  const soRef = o => { const R = B.refs(o.resto || o.t).filter(r => !r.inv); if (!R.length) return null; const x = R.reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), o.resto || o.t).replace(RX_VER, " ").replace(/[()\[\];,.&:"“”–—-]|\be\b/g, " ").replace(/\s+/g, " ").trim(); return RX_LER.test(x) ? R : null; };

  // título: rotulado, "# único", ou a primeira linha curta
  let ti = L.findIndex(o => o.rot === "titulo" && o.resto);
  if (ti >= 0) title = L[ti].resto; else if ((ti = L.findIndex((o, i) => o.rot === "titulo" && !o.resto && L[i + 1])) >= 0) { L[ti].feito = 1; ti++; title = L[ti].t; }
  if (ti < 0) {
    const h = L.filter(o => o.tipo === "md" && !o.rot), min = Math.min(...h.map(o => o.nivel));
    const um = h.filter(o => o.nivel === min);
    if (um.length === 1 && h.length > 1 && L.indexOf(um[0]) < 5) ti = L.indexOf(um[0]);
    if (ti < 0) { const i = L.findIndex(o => !o.rot && !soRef(o)), o = L[i]; if (o && i < 5 && !["num", "rom", "ponto"].includes(o.tipo) && !o.item && o.t.length <= 90 && nw(o.t) <= 14 && !/[.;,]$/.test(o.t) && !/^["“«]/.test(o.t) && L.length > 1 && !RX_ORD.test(fold(o.t)) && (o.tipo || L[i + 1].vaga || L[i + 1].rot || soRef(L[i + 1]) || nw(L[i + 1].t) > 14 || L[i + 1].tipo)) ti = i; }
    if (ti >= 0) title = L[ti].t;
  }
  title = semAspas(title.replace(/^(?:tema|t[ií]tulo|mensagem|estudo|prega[cç][aã]o|palavra|c[eé]lula|serm[aã]o)\s*[:–—-]\s*/i, "")); 
  if (ti >= 0) { L[ti].feito = 1; const R = B.refs(title).filter(r => !r.inv); if (R.length) { passage = R; title = pontas(title.slice(0, R[0].s).replace(/[(\[]\s*$/, "") + title.slice(R[R.length - 1].e).replace(/^\s*[)\]]/, "")) || title; } }
  L.forEach(o => { if (o.rot === "dado" && o.resto && !o.feito && L.indexOf(o) < 12) { o.feito = 1; dados.push(o.t); } });

  // que tipo de marcação o pregador usou para os tópicos?
  const viva = L.filter(o => !o.feito), cand = o => !o.rot && !o.item && !soRef(o), corpo = i => { const n = viva[i + 1]; return !!n; };
  const conta = f => viva.filter((o, i) => cand(o) && f(o, i));
  let head = null;
  const tenta = f => { if (head) return; const h = conta(f); if (h.length < 2) return; const s = new Set(h); let c = 0; viva.forEach((o, i) => { if (s.has(o) && corpo(i) && !s.has(viva[i + 1]) ) c++; }); head = { h, f, c, s }; };
  const forca = f => { tenta(f); if (head && head.c < Math.ceil(head.h.length / 2)) { const g = head; head = null; return g; } return null; };
  tenta(o => o.forte === "ponto");
  const niveis = [...new Set(viva.filter(o => o.tipo === "md" && cand(o)).map(o => o.nivel))].sort(); niveis.forEach(n => tenta(o => o.tipo === "md" && o.nivel === n));
  const g1 = head ? null : forca(o => o.forte === "rom"), g2 = head ? null : forca(o => o.forte === "num" && nw(o.t) <= 45);
  tenta(o => o.tipo === "alta" && !/[.]$/.test(o.t)); tenta(o => o.tipo === "neg"); tenta(o => o.tipo === "emoji");
  if (!head) tenta((o, i) => !o.tipo && o.vaga && o.t.length <= 70 && nw(o.t) <= 10 && !/[.!?;,:"”]$/.test(o.t) && !/^["“(]/.test(o.t) && viva[i + 1] && !(viva[i + 1].vaga && nw(viva[i + 1].t) <= 10) && !RX_FIM.test(fold(o.t)));
  if (!head) head = g1 || g2;

  // secções
  const sec = [{ tipo: "pre", title: "", ls: [] }]; const nova = (tipo, title) => { sec.push({ tipo, title, ls: [] }); return sec[sec.length - 1]; };
  viva.forEach(o => {
    const S = sec[sec.length - 1];
    if (o.rot === "intro" || o.rot === "fim") { const x = nova(o.rot, o.tipo === "md" && !rotulo(o.t) ? o.t : ""); if (o.resto) x.ls.push({ ...o, rot: "", resto: "", t: o.resto, raw: o.resto, vaga: false, tipo: "" }); return; }
    if (o.rot === "apelo" && !o.resto && S.tipo !== "fim" && viva.indexOf(o) > viva.length * .6) { const x = nova("fim", ""); x.ls.push(o); return; }
    if (o.rot === "passagem" && !passage) { const R = soRef(o) || (o.resto && B.refs(o.resto).filter(r => !r.inv)); if (R && R.length) passage = R; }
    if (head && head.s.has(o)) {
      let t = o.t, resto = "", m;
      const R = B.refs(t).filter(r => !r.inv); const par = R.length && t.match(/^(.*?)\s*[(\[–—-]\s*$/) ;
      let refsT = "";
      if (R.length) { const r0 = R[0], z = R[R.length - 1], a = t.slice(0, r0.s), d = t.slice(z.e); if (/[(\[–—,:-]\s*$/.test(a) && /^\s*[)\]]?\s*[.:]?\s*$/.test(d)) { refsT = t.slice(r0.s, z.e); t = a.replace(/[\s(\[–—,:-]+$/, ""); } }
      if ((m = t.match(/^([^:.!?–—]{3,70}?)\s*(?::|[.!?]|\s[–—-])\s+(\S.*)$/)) && (nw(t) > 12 || /:|\s[–—-]\s/.test(m[0].slice(m[1].length, m[1].length + 3)) && nw(m[2]) > 6)) { t = m[1] + (/^[!?]/.test(m[0].slice(m[1].length).trim()) ? m[0].slice(m[1].length).trim()[0] : ""); resto = m[2]; }
      else if (nw(t) > 16) { resto = t; t = ""; }
      const x = nova("ponto", pontas(t).replace(/([^.])\.$/, "$1")); const base = { rot: "", resto: "", vaga: false, tipo: "" };
      if (refsT) x.ls.push({ ...base, t: refsT, raw: refsT }); if (resto) x.ls.push({ ...base, t: up1(resto), raw: resto }); return;
    }
    if (!o.item && !o.rot && !soRef(o) && head && ["md", "alta", "neg"].includes(o.tipo) && nw(o.t) <= 14) o.sub = true;
    if (o.tipo === "emoji" && head && !o.rot) o.item = true;
    if (o.forte && head && !head.s.has(o)) o.item = true;
    S.ls.push(o);
  });

  // sem marcação: texto corrido ou transcrição
  const livre = !head;
  if (livre) {
    const novo = [];
    sec.forEach(x => {
      if (x.tipo === "intro" || x.tipo === "fim" && x.ls.length) { novo.push(x); return; }
      let topo = []; while (x.ls.length && (soRef(x.ls[0]) || x.ls[0].rot === "passagem")) { const R = soRef(x.ls[0]); topo.push(x.ls.shift()); if (R && x.ls[0] && R.length === 1 && B.parecido(x.ls[0].t, R[0].b, R[0].vs) >= .45) topo.push(x.ls.shift()); }
      if (topo.length) novo.push({ tipo: "pre", title: "", ls: topo });
      // frases, guardando a linha de origem
      const S = []; x.ls.forEach(o => { if (o.rot || o.item || o.t.match(/["“«]/) || o.tipo) S.push({ ...o, par: o.vaga || !S.length }); else { const longa = nw(o.t) > 4; frases(o.t).forEach((f, j) => S.push({ ...o, t: f, raw: f, vaga: j ? false : o.vaga, par: !j && longa })); } });
      if (!S.length) return;
      const F = S.map(s => fold(s.t)), ords = F.map((f, i) => RX_ORD.test(f) || RX_ORD2.test(f) ? i : -1).filter(i => i >= 0);
      let fim = F.findIndex((f, i) => i > S.length * .5 && RX_FIM.test(f)); if (fim < 0) fim = S.length;
      let cortes; const miolo = S.slice(0, fim), pal = miolo.reduce((a, s) => a + nw(s.t), 0);
      if (ords.filter(i => i < fim).length >= 2 && !ped.n) cortes = [...new Set([0, ...ords.filter(i => i < fim)])];
      else { const k = ped.n ? Math.max(1, ped.n - (novo.some(y => y.tipo === "intro") ? 1 : 0)) : pal < 70 ? 1 : Math.max(2, Math.min(6, Math.round(pal / 120))); cortes = dividir(miolo, Math.min(k, miolo.length)); }
      const geral = { n: cortes.length, df: new Map() }; const G = cortes.map((c, i) => miolo.slice(c, cortes[i + 1]));
      G.forEach(g => new Set(g.flatMap(s => palavras(s.t))).forEach(w => geral.df.set(w, (geral.df.get(w) || 0) + 1)));
      const usados = new Set();
      G.forEach((g, i) => {
        if (!g.length) return; const ord = ords.includes(cortes[i]);
        if (ords.length >= 2 && !ped.n && !i && !ord) { novo.push({ tipo: "intro", title: "", ls: g }); return; }
        let T = null;
        if (ord) { const c = g[0].t.replace(/[.!]+$/, "").replace(RX_TIRA, "").trim(); if (nw(c) >= 2 && nw(c) <= 11) T = { t: up1(c), i: 0, tudo: 1 }; }
        if (!T) T = tituloDoTexto(g.filter(s => !s.rot).map(s => s.t).filter(t => !usados.has(norm(t))), geral);
        usados.add(norm(T.t)); const ls = [...g];
        if (T.tudo) ls.shift(); else if (T.inteira && ls[0] && norm(ls[0].t) === norm(T.t)) ls.shift();
        novo.push({ tipo: "ponto", title: T.t, ls });
      });
      if (fim < S.length) novo.push({ tipo: "fim", title: "", ls: S.slice(fim) });
    });
    sec.length = 0; sec.push(...novo);
  }

  // passagem principal: indicada, no começo, ou a primeira citada
  if (!passage) { const pre = sec.filter(x => x.tipo === "pre" || x.tipo === "intro").flatMap(x => x.ls); const o = pre.find(soRef); if (o) passage = soRef(o); else for (const l of viva) { const R = B.refs(l.t).filter(r => !r.inv); if (R.length) { passage = soRef(l) || [R[0]]; break; } } }
  const pnome = passage ? [...new Set(passage.map(B.nome))].join("; ") : "";

  const ctxBase = passage ? { b: passage[0].b, c: passage[0].vs[0][0] } : null;
  let pts = []; const abre = [];
  sec.forEach(x => {
    const U = fluxo(x.ls, ctxBase, passage && passage[0]);
    if (x.tipo === "pre" || x.tipo === "intro") abre.push(...U); else if (U.length || x.title) pts.push({ tipo: x.tipo, x, U });
  });
  // duas conclusões (ex.: "Conclusão" e "Apelo") viram uma só
  const fins = pts.filter(p => p.tipo === "fim"); if (fins.length > 1) { fins.slice(1).forEach(f => fins[0].U.push(...f.U)); pts = pts.filter(p => p.tipo !== "fim" || p === fins[0]); }
  if (fins.length) { pts = pts.filter(p => p !== fins[0]); pts.push(fins[0]); }

  // a leitura principal abre a mensagem, mesmo que só a referência tenha sido escrita
  const tem = passage && (abre.some(u => u.k === "v" && passage.some(r => u.ref === B.nome(r))) || pts.some(p => p.U.some(u => u.k === "v" && passage.some(r => u.ref === B.nome(r)))));
  if (passage && !tem) abre.unshift(...passage.filter(r => r.vs.length <= 45).map(r => ({ k: "v", ref: B.nome(r), text: B.texto(r.b, r.vs), version: B.sigla(), fonte: "biblia" })));
  let intro = ""; const txt = abre.filter(u => u.k === "t"), soV = abre.every(u => u.k === "v");
  const out = [];
  if (abre.length) {
    if (soV && pts.length) pts[0].U.unshift(...abre.filter(u => !pts[0].U.some(v => v.k === "v" && v.ref === u.ref)));
    else if (pts.length && abre.every(u => u.k === "t" && !u.item) && txt.reduce((a, u) => a + nw(u.t), 0) <= 45) intro = txt.map(u => u.t).join("\n");
    else out.push(montar("Introdução", abre));
  }
  pts.forEach(p => {
    let t = p.x.title; const f = p.tipo === "fim";
    if (f) t = /^conclus/i.test(t) ? t : t ? "Conclusão: " + t : "Conclusão";
    else if (!t) { const fs = p.U.filter(u => u.k === "t").flatMap(u => frases(u.t)); t = fs.length ? tituloDoTexto(fs, { n: 1, df: new Map() }).t : (p.U.find(u => u.k === "v") || {}).ref || "Tópico"; }
    if (caixaAlta(t)) t = desalta(t);
    out.push(montar(t, p.U));
  });
  // sem conclusão no material: retoma os tópicos, só com as palavras do pregador
  if (out.length && !fins.length) {
    const r = out.filter(p => p.title !== "Introdução");
    out.push({ title: "Conclusão", dev: r.length > 1 ? "Relembrando o que vimos hoje:" : "", subs: r.length > 1 ? r.map(p => p.title.replace(/…$/, "")) : [title || r[0] && r[0].title || "Encerramento"], refs: [], quotes: [], tips: [], transition: "" });
    avisos.push("Seu material não tinha conclusão. Montei uma retomando os tópicos: complete com o seu apelo.");
  }
  out.forEach((p, i) => { const nx = out[i + 1]; if (!nx || p.transition) return; const q = t => t.replace(/[.…]+$/, ""); p.transition = /^conclus/i.test(nx.title) ? "Vamos concluir." : p.title === "Introdução" ? "Vamos ver: " + q(nx.title) : `Vimos: ${q(p.title)}.\nAgora vamos ver: ${q(nx.title)}`; });
  if (ped.semPerg) out.forEach(p => p.tips = []);
  if (!title) { const m = String(material).slice(0, 1500).match(/\b(?:falar|falando|meditar|refletir|pregar|conversar|tema(?: de hoje)? [eé])\s+(?:(?:com|pra|para)\s+(?:voc[eê]s?|a igreja|os irm[aã]os)\s+)?(?:hoje\s+)?(?:sobre|acerca de|a respeito de)\s+([^.,;:!?\n]{3,60})/i); if (m) { const c = m[1].split(/\s(?:porque|que|pois|e eu|ent[aã]o|mas|onde|quando)\s/)[0].trim().split(/\s+/).slice(0, 8); while (c.length > 1 && new RegExp(`^(?:${LIG})$`).test(fold(c[c.length - 1]))) c.pop(); title = up1(c.join(" ")); } }
  if (caixaAlta(title)) title = desalta(title);
  if (!title) { const fs = viva.flatMap(o => frases(o.t)); const g = { n: 1, df: new Map() }; title = tituloDoTexto(fs, g).t.replace(/…$/, ""); }
  if (ped.n && head && ped.n !== head.h.length) avisos.push(`Seu material já vem dividido em ${head.h.length} tópicos, então mantive a sua divisão.`);
  if (dados.length) avisos.push("Deixei fora da pregação: " + dados.join(" · "));
  return { title, passage: pnome, intro, conclusion: "", avisos, points: out };
}

const API = { organizar };
if (typeof module !== "undefined") module.exports = API; else window.ORGANIZADOR = API;
})();
