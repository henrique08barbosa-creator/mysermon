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
  ["apoio", /^(?:(?:(?:textos?|vers[ií]culos?|refer[eê]ncias?|passage(?:m|ns)|leituras?|cita[cç][oõ]es)(?: b[ií]blic[oa]s?)? (?:de apoio|auxiliar(?:es)?|complementar(?:es)?|adiciona(?:l|is)|secund[aá]ri[oa]s?|relacionad[oa]s?|de refer[eê]ncia|paralel[oa]s?|extras?|citad[oa]s|usad[oa]s|utilizad[oa]s))|apoio(?: b[ií]blico)?|outr[oa]s (?:textos|vers[ií]culos|refer[eê]ncias|passagens)|refer[eê]ncias(?: b[ií]blicas)?|vers[ií]culos)$/i],
  ["ficha", /^(?:(?:ideia|id[eé]ia|verdade|mensagem|tese|pensamento|proposi[cç][aã]o|conceito|foco)[- ](?:central|principal|chave)(?: .{0,20})?|proposi[cç][aã]o|objetivos?(?: (?:gera(?:l|is)|principa(?:l|is)|espec[ií]ficos?|d[aeo] (?:mensagem|palavra|prega[cç][aã]o|serm[aã]o|estudo|c[eé]lula|encontro|aula|s[eé]rie|culto)))?|(?:tempo|dura[cç][aã]o)(?: (?:estimad[oa]|total|previst[oa]|aproximad[oa]|sugerid[oa]|m[eé]di[oa]|d[ae] (?:mensagem|palavra|prega[cç][aã]o|serm[aã]o|dura[cç][aã]o)))?|p[uú]blico(?:[- ]alvo)?|palavras?[- ]chaves?|vers[aã]o(?: (?:b[ií]blica|da b[ií]blia))?|tradu[cç][aã]o|materia(?:l|is)(?: (?:necess[aá]rios?|de apoio))?|continua[cç][aã]o(?: d[ae] (?:s[eé]rie|mensagem|palavra)(?: .{0,30})?)?|subt[ií]tulo|sum[aá]rio|estrutura(?: d[aeo] (?:mensagem|palavra|prega[cç][aã]o|serm[aã]o|estudo|c[eé]lula|encontro|aula|s[eé]rie|culto))?|esbo[cç]o r[aá]pido|resumo(?: d[aeo] (?:mensagem|palavra|prega[cç][aã]o|serm[aã]o|estudo|c[eé]lula|encontro|aula|s[eé]rie|culto))?|tipo de (?:mensagem|serm[aã]o|prega[cç][aã]o)|estilo|tom|formato|ocasi[aã]o|contexto da s[eé]rie|observa[cç][oõ]es (?:gerais|para o pregador|ao pregador)|orienta[cç][oõ]es(?: .{0,25})?)$/i],
  ["solta", /^(?:explica[cç][aã]o(?: b[ií]blica| do texto)?|explana[cç][aã]o|exposi[cç][aã]o|coment[aá]rios?|conte[uú]do|desdobramento|leitura do texto|argumento)$/i],
  ["marca", /^(?:aplica[cç][aã]o(?: .{0,20})?|ilustra[cç][aã]o(?: .{0,20})?|hist[oó]ria|exemplo(?: .{0,15})?|contexto(?: .{0,15})?|testemunho|na pr[aá]tica)$/i],
  ["forte", /^(?:frase(?: (?:de impacto|chave|forte|central|final|para (?:marcar|guardar|anotar|repetir)))|frase-chave|para (?:guardar|marcar|anotar))$/i],
  ["passagem", /^(?:textos?(?: (?:base|b[ií]blicos?|principal|chave|[aá]ureo))*|leitura(?: b[ií]blica)?|passagem(?: \S+)?|vers[ií]culos?[- ](?:base|chave|principal)|refer[eê]ncia(?: b[ií]blica)?|base b[ií]blica)$/i],
  ["intro", /^(?:introdu[cç][aã]o|abertura)$/i],
  ["fim", /^(?:conclus[aã]o(?: (?:e|\/) (?:apelo|ora[cç][aã]o|aplica[cç][aã]o))?|considera[cç][oõ]es finais|encerramento|fechamento|ora[cç][aã]o final|para (?:concluir|encerrar|terminar))$/i],
  ["apelo", /^(?:apelo(?: final)?|convite|chamado)$/i],
  ["ponte", /^(?:transi[cç][aã]o(?: para .{0,30})?|frase de transi[cç][aã]o|ponte|gancho)$/i],
  ["perg", /^(?:perguntas?(?: .{0,30})?|para refletir|reflex[aã]o|quebra[- ]gelo)$/i],
  ["lembr", /^(?:lembrar|lembrete|enfatizar|[eê]nfase|pausar?|convidar|obs(?:erva[cç][aã]o)?|nota|dica|din[aâ]mica|perguntar)$/i],
  ["cit", /^cita[cç][aã]o$/i],
  ["dado", /^(?:data|pregador(?:a)?|pastor(?:a)?|igreja|local|s[eé]rie|hor[aá]rio|autor|tema da s[eé]rie)$/i],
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
  for (let i = 0; i < L0.length; i++) if (/^(?:[•●▪►➤*–—-]|\d{1,2}[.)])$/.test(L0[i])) { let j = i + 1; while (j < L0.length && !L0[j] && j - i < 3) j++; if (L0[j] && /[A-Za-zÀ-ú]/.test(L0[j])) { L0[j] = L0[i] + " " + L0[j]; L0.splice(i, j - i); } }
  // texto copiado de PDF: junta a linha cortada no meio da frase
  const L = [];
  L0.forEach(l => { const a = L[L.length - 1]; if (a && l && a.length > 40 && (/[a-zà-ú,]$/.test(a) && /^[a-zà-ú]/.test(l) || /\s(?:de|do|da|dos|das|em|no|na|com|e|o|a|os|as|que|para|por|um|uma|ao)$/.test(a) && /^[A-ZÀ-Ú]/.test(l) && !(B.refs(l)[0] && B.refs(l)[0].s === 0)) && !/^[a-e]\)/.test(l)) L[L.length - 1] = a + " " + l; else L.push(l); });
  const out = []; let vaga = true, vazias = 0;
  L.forEach(raw => {
    if (!raw || /^[-–—_=*•.~\s]{3,}$/.test(raw)) { vaga = true; vazias++; return; }
    raw = raw.replace(/^(?:>\s*)+/, ""); if (!raw) { vaga = true; return; }
    const o = { raw, vaga, gap: vazias > 1, tipo: "", nivel: 0, item: false }; vaga = false; vazias = 0;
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
    o.t = limpa(s).replace(/\s*[–—-]?\s*[(\[]?\s*(?:cerca de |aprox\.? |~)?\d{1,3}(?:\s*(?:a|-|–|—|e)\s*\d{1,3})?\s*(?:min|mins|minutos?)\.?\s*[)\]]?\s*:?\s*$/i, (m, i) => i > 0 && i < 90 && (/[(\[]/.test(m) || o.tipo || o.forte || rotulo(limpa(s).slice(0, i))) && !/\btempo|dura/i.test(s.slice(0, 20)) ? "" : m);
    if (!o.t) { vaga = true; return; }
    if (!o.tipo) o.tipo = o.forte || (caixaAlta(o.t) && nw(o.t) <= 14 && !B.refs(o.t).length ? "alta" : negrito ? "neg" : emoji && o.t.length < 70 ? "emoji" : "");
    if (o.tipo === "neg" && o.t.length > 100) o.tipo = "";
    if (o.rot === "dado") o.rot = "";
    const numerado = !!o.forte;
    // rótulo sozinho ("Introdução") ou com conteúdo ("Tema: …")
    o.rot = rotulo(o.t); o.resto = "";
    if (!o.rot && (m = o.t.match(/^([^:–—]{3,45}?)\s*(?::|\s[–—-])\s*(.+)$/)) && !B.refs(m[1]).length) { const r = rotulo(m[1]); if (r && r !== "grupo") { o.rot = r; o.resto = m[2]; } }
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
const FAMOSO = /\b(?:agostinho|lutero|calvino|spurgeon|wesley|whitefield|edwards|finney|moody|tozer|ravenhill|lewis|bonhoeffer|graham|stott|packer|piper|keller|sproul|macarthur|washer|yancey|chesterton|pascal|kierkegaard|tertuliano|crisostomo|aquino|bunyan|knox|owen|baxter|ryle|murray|nouwen|manning|willard|chan|lucado|warren|cho|bounds|muller|taylor|carey|booth|luther king|gandhi|einstein|shakespeare)\b/;
// Quem fala dentro da história bíblica não é "autor de citação".
const ehAutor = n => { const f = fold(n); return FAMOSO.test(f) || /^(?:pr|pra|dr|dra|rev|pastor|pastora|bispo|bispa|apostolo|padre|sao|santo|santa)\b/.test(f) && !/^(?:apostolo|sao) (?:paulo|pedro|joao)$/.test(f) || nw(n) >= 2 && !BIBL.test(f); };
const BIBL = /^(?:jesus|deus|senhor|cristo|paulo|pedro|joao|moises|davi|ele|ela|eles|os discipulos|satanas|o diabo|elias|jo|isaias|jeremias|maria|marta|tome|pilatos|o anjo|biblia|palavra|judas|maria|simao|oseias|gomer|zaqueu|nicodemos|lazaro|bartimeu|abraao|isaque|jaco|jose|josue|gideao|samuel|saul|salomao|rute|noemi|ester|daniel|jonas|ezequiel|miqueias|malaquias|mateus|marcos|lucas|tiago|estevao|barnabe|silas|timoteo|adao|eva|noe|israel|faro|farao|natanael|andre|filipe|ana|eli|davi|absalao|jonatas|golias|nabucodonosor|herodes|caifas|cornelio|os|as|a|o|um|uma|quem|alguem|voce|eu|nos)\b/;

function autorPerto(antes, depois) {
  let m = depois.match(new RegExp(`^\\s*[.]?\\s*(?:[–—-]+|\\()\\s*(${NOME})\\s*\\)?\\s*\\.?\\s*$`));
  if (m && !B.refs(m[1]).length) return { autor: m[1], a: antes.length, d: m[0].length };
  m = depois.match(new RegExp(`^\\s*[,.]?\\s*(?:como\\s+)?${DISSE}\\s+(?:o\\s+|a\\s+)?(${NOME})\\s*\\.?\\s*$`));
  if (m && ehAutor(m[1])) return { autor: m[1], a: antes.length, d: m[0].length };
  m = antes.match(new RegExp(`(?:^|[.!?]\\s+)(?:(?:[Cc]omo|[Cc]erta vez|[Jj][aá])\\s+)*(?:${DISSE}\\s+)?(?:(?:o|a|O|A)\\s+)?(?:(?:pastor|pastora|te[oó]logo|escritor|escritora|evangelista|pregador)\\s+)?(${NOME})(?:\\s+(?:certa vez\\s+)?${DISSE}(?:\\s+(?:certa vez|assim|que))?)?\\s*[:,]\\s*$`));
  if (m && new RegExp(DISSE).test(m[0]) && ehAutor(m[1]) && /^[\s.]*$/.test(depois)) return { autor: m[1], a: m.index + (/^[.!?]/.test(m[0]) ? 1 : 0), d: depois.length };
  m = antes.match(new RegExp(`(?:^|[.!?]\\s+)[Ss]egundo\\s+(${NOME})\\s*[:,]\\s*$`));
  if (m && ehAutor(m[1]) && /^[\s.]*$/.test(depois)) return { autor: m[1], a: m.index + (/^[.!?]/.test(m[0]) ? 1 : 0), d: depois.length };
  return null;
}

// Transforma as linhas de um tópico numa sequência: texto, versículo, citação, lembrete.
function fluxo(ls, ctx0, base) {
  const U = []; let ctx = ctx0 || null, modo = "";
  const poe = u => { U.push(u); };
  const verso = (r, text, ver) => {
    const bib = B.passagem(r.b, r.vs); if (!text && !bib) return;
    const u = { k: "v", ref: B.nome(r), text: text || bib.text, version: text ? ver || "" : bib.version, fonte: text ? "material" : "biblia", b: r.b, vs: r.vs };
    let i = U.length - 1; while (i >= 0 && !(U[i].k === "v" && U[i].ref === u.ref)) i--;
    if (i >= 0) { if (text && U[i].fonte === "biblia") Object.assign(U[i], u); if (U.slice(i).filter(x => x.k === "t").length < 4) return; if (!text) Object.assign(u, { text: U[i].text, version: U[i].version, fonte: U[i].fonte }); }
    U.push(u);
  };
  const texto = (t, o) => { t = t.replace(/\(\s*[;,.]?\s*\)/g, "").replace(/\s+([.,;:!?])/g, "$1").replace(/\s+/g, " ").trim(); if (!/[A-Za-zÀ-ú0-9]/.test(t)) return; poe({ k: "t", t, item: !!(o && o.item), par: !!(o && (o.vaga || o.linha)), vaga: !!(o && o.vaga), gap: !!(o && o.gap), num: o && o.item && o.forte === "num" ? o.num : 0, sub: !!(o && o.sub), marca: o && o.marca, im: !!(o && o.im) }); };

  for (let i = 0; i < ls.length; i++) {
    const o = ls[i]; if (o.feito) continue;
    if (o.linha == null) o.linha = true;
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
    } else if (o.rot === "marca") { modo = ""; const c = pontas(o.resto ? o.t.slice(0, o.t.length - o.resto.length) : o.t); texto(c, { sub: true, marca: /^aplica|^na pr/i.test(c) ? "ap" : /^contexto/i.test(c) ? "cx" : "il" }); if (!o.resto) continue; }
    else if (o.rot === "forte") { if (o.resto) texto(o.resto, { im: true, vaga: true }); else if (ls[i + 1]) { texto(ls[i + 1].t, { im: true, vaga: true }); ls[i + 1].feito = 1; } continue; }
    else if (o.rot === "solta") { modo = ""; if (!o.resto) continue; }
    else if (o.rot === "grupo" && !o.resto) continue;
    else if (o.rot && !o.resto && !o.sub) { modo = ""; continue; }
    else if (/^(?:aplica[cç][aã]o|ilustra[cç][aã]o|contexto|exemplo)/i.test(t)) modo = "";

    if (o.lista) { U.soltos = [...(U.soltos || []), ...(o.soltos || []).map(x => ({ ...x.r, tx: x.tx }))]; continue; }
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
          if (grupo.length > 1) (U.soltos = U.soltos || []).push(...grupo); else grupo.forEach(g => verso(g)); continue;
        }
      }
      // várias referências, ou referência no meio da frase
      const soRefs = R.reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), t).replace(RX_VER, " ");
      if (RX_LER.test(soRefs.replace(/[()\[\];,.&"“”]|\be\b/g, " ").replace(/\s+/g, " ").trim())) { if (R.length > 1) (U.soltos = U.soltos || []).push(...R); else R.forEach(r => verso(r)); continue; }
      // cada frase leva os versículos dela: citado no fim, vem depois; anunciado no texto, vem antes
      let ini = 0; const fr = frases(t); let par = o.vaga, lin = o.linha;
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
        const fecho = an.length && nw(y) > 3 && !y.slice(an[an.length - 1].e - s).replace(/[\s.:]/g, "") ? an.pop() : null; if (fecho) { pd.unshift(fecho); y = y.replace(/[\s.:]*$/, ":"); }
        an.filter(r => !(base && sobrepoe(r, base) && r.vs.length > 6 && !/[:.]\s*\d/.test(t.slice(r.s, r.e)))).forEach(r => verso(r));
        const nu = B.refs(y).filter(r => !r.inv).reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), y);
        if (!RX_LER.test(nu.replace(/[()\[\],.;:–—-]|\be\b/g, " ").replace(/\s+/g, " ").trim())) { texto(y, { item: o.item, forte: o.forte, num: o.num, gap: par && o.gap, vaga: par, linha: lin, sub: o.sub }); par = lin = false; }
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
        if (m) { a = { autor: m[1], a: 0, d: depois.length }; prox = 1; } else if (U.length && U[U.length - 1].k === "v") a = { autor: "", a: 0, d: depois.length };
      }
      const uv = U[U.length - 1];
      if (a && !a.autor && uv && uv.k === "v" && B.parecido(q[1], uv.b, uv.vs) >= .3) { if (uv.fonte === "biblia") Object.assign(uv, { text: semNumV(q[1].trim(), uv.vs), version: "", fonte: "material" }); continue; }
      if (a && !a.autor) a = null;
      if (a) { const x = antes.slice(0, a.a).trim(); if (x) texto(x, o); poe({ k: "q", t: q[1].trim(), autor: (a.autor || "").replace(/\s*\.$/, "") }); if (prox) ls[i + 1].feito = 1; const d = depois.slice(a.d).trim(); if (d) texto(d, {}); modo = ""; continue; }
    }
    if (o.rot === "cit" || modo === "cit") { const m = t.match(new RegExp(`^(.*?)\\s*(?:[–—-]|\\()\\s*(${NOME})\\)?\\.?$`)); modo = ""; if (m) poe({ k: "q", t: semAspas(m[1]), autor: m[2] }); else texto(t, o); continue; }
    // orientação para o próprio pregador
    let m;
    if ((m = t.match(/^[(\[]\s*((?:pausa|pausar|perguntar|enfatizar|orar|lembrar|convidar|apelo|olhar|contar|mostrar)\b[^)\]]*)[)\]]\.?$/i))) { poe({ k: "k", t: up1(m[1]) }); continue; }
    if ((m = t.match(/^(perguntar|enfatizar|pausar|lembrar|convidar)\b(?:\s+(?:que|se|a todos))?[\s:–—-]+(.+)$/i)) && nw(t) <= 30) { poe({ k: "k", t: up1(m[1].toLowerCase()) + ": " + m[2] }); continue; }
    texto(t, o);
  }
  // referências só listadas ("Rm 5:8; Jo 14:15"): cada uma perto do trecho que fala dela
  U.soltosR = (U.soltos || []).filter(r => !r.inv).map(r => ({ r, tx: r.tx || "" }));
  U.ctx = ctx; return U;
}

/* ---------- o papel de cada trecho no púlpito ---------- */
const GENTE = /\b(?:maria|marta|judas|simao|oseias|gomer|zaqueu|nicodemos|lazaro|bartimeu|abraao|isaque|jaco|jose|josue|gideao|samuel|saul|salomao|rute|noemi|ester|daniel|jonas|ezequiel|isaias|jeremias|elias|eliseu|moises|arao|davi|golias|jonatas|absalao|pedro|paulo|estevao|barnabe|silas|timoteo|tome|pilatos|herodes|adao|noe|israel|efraim|juda|farao|egito|babilonia|midianitas|filisteus|fariseus?|publicanos?|discipulos|israelitas|samaritan[oa]|leprosos?|centuriao)\b/;
const passado = f => (f.match(/\b[a-z]{2,}(?:ou|ava|avam|aram|eram|iram|iu|eu|ia|iam)\b/g) || []).some(w => !/^(?:sou|vou|dou|estou|deus|meu|seu|teu|ceu|judeu|fariseu|eliseu|dia|dias|biblia|historia|alegria|familia|igreja|maria|havia|ansia|gloria|graca|sabia|agonia|noticia|esperam|existia|poderia|deveria|seria|teria)$/.test(w)) || /\b(?:era|foi|foram|tinha|estava|vivia|disse|fez|veio|havia)\b/.test(f);
const NOSSO = /\b(?:nos|voce|voces|nosso|nossa|nossos|nossas|sua vida|gente)\b/;
function papel(f, antes, cru) { // f: parágrafo sem acento
  if (/^(?:eu )?(?:me )?lembro (?:de|que|quando)|\beu (?:me )?lembro de uma? |^(?:imagine|imaginem|certa vez|conta-se|era uma vez|outro dia|uma vez|havia um|e como (?:um|uma|quando)|pense (?:em|num|numa) )/.test(f) && !GENTE.test(f)) return "il";
  if (/^(?:essa|esta|esse|este) (?:historia|texto|passagem|versiculo|palavra)\b.{0,30}\b(?:de nos|sobre nos|para nos|conosco|a nossa|nossa vida|para voce)\b|^(?:na pratica|para a (?:sua|nossa) vida|(?:nesta|essa|esta) semana|a resposta pode comecar|isso significa que (?:voce|nos)|(?:entao|por isso),? (?:voce|decida|escolha|volte|pare|comece)\b|(?:pare|decida|escolha|volte|comece|entregue|abandone|perdoe|busque|ore|confesse|renuncie|confie) )/.test(f)) return "ap";
  if (/^(?:na palavra anterior|na (?:semana|mensagem) passada|na mensagem anterior|naquel[ea] (?:tempo|epoca|dia|cultura|noite)|na cultura|no contexto|historicamente|na epoca)\b/.test(f)) return "cx";
  if (/^(?:porque|ou seja|por isso|hoje|portanto)\b/.test(f)) return "";
  if (/^(?:em|no|na) /.test(f) && B.refs(cru.slice(0, 40)).length && !/\bnos (?:diz|ensina|mostra)\b/.test(f)) return "cx";
  if (GENTE.test(f) && passado(f) && !NOSSO.test(f)) return "cx";
  if ((antes === "cx" || antes === "il") && passado(f) && !NOSSO.test(f) && /^(?:ele|ela|eles|elas|o povo|a multidao|mas|quando|entao|e |todos|depois|deus (?:chamou|disse))/.test(f)) return antes;
  return "";
}
const CONTRASTE = /\bnao\b.*(?:;|\. ele\b|\bmas\b|, e sim\b)|, nao (?:em|de|por|para|o|a|um|uma|nos|voce|e)\b|\bmas\b.*\bnao\b|\bmaior (?:do )?que\b|\bdeixa de ser\b|\bqueremos\b.*\bmas\b/;
// Frase curta e forte, isolada pelo pregador, é a que o povo leva para casa.
function peso(b, i, N) {
  const w = nw(b.f.join(" ")), f = fold(b.f.join(" ")); if (b.im) return 99; if (b.pp || b.f.length > 2 || w > 32 || w < 4 || !b.so || i === 0 || !/[.!”"]$/.test(b.f[b.f.length - 1]) || /^(?:esse|essa|este|esta|isso|porque|por isso|entao|mas|e|assim|portanto|depois|quando|vamos|hoje)\b/.test(f)) return 0;
  const a = N[i - 1]; return (b.gap && a && !a.li ? 3 : 0) + (CONTRASTE.test(f) ? 2 : 0) + (b.f.length === 1 ? 1 : 0) + (w <= 12 ? 1.5 : 0);
}
// Num parágrafo, a frase que o olho precisa achar primeiro.
function chave(fs) {
  if (fs.length < 2 || nw(fs.join(" ")) < 12 || fs.some(x => /\*/.test(x))) return fs;
  let m = 0, q = -9; fs.forEach((x, i) => { const f = fold(x), w = nw(x), n = (CONTRASTE.test(f) ? 2 : 0) + (w <= 16 ? 1 : w > 24 ? -3 : 0) + (w < 4 ? -2 : 0) + (i ? 0 : 1.2) + (i === fs.length - 1 ? .8 : 0) - (/^(?:isso|e|porque|entao|ou seja)\b/.test(f) ? 1 : 0) + palavras(x).filter(y => FORTE.has(y)).length * .3; if (n > q) { q = n; m = i; } });
  return fs.map((x, i) => i === m ? "**" + x + "**" : x);
}
const PREF = { h: "# ", im: "Frase forte: ", ask: "Pergunta: ", cx: "Contexto: ", ap: "Aplicação: ", il: "Ilustração: ", al: "Apelo: " };

// Sequência → tópico no formato do aplicativo: cada bloco com o seu papel
function montar(title, U, semPerg) {
  const p = { title, dev: "", subs: [], refs: [], quotes: [], tips: [], transition: "", fmt: 3 };
  const visto = new Set(), nova = f => { const n = norm(f); if (n.split(" ").length < 6) return true; if (visto.has(n)) return false; visto.add(n); return true; };
  const fala = t => /^["“][^"”]+["”]$/.test(t), N = []; let g = null, marca = "";
  U.forEach((u, i) => {
    if (u.k !== "t") {
      g = null; let m; if (u.k === "k" && (m = u.t.match(/^Perguntar: (.*\?)$/))) { if (!semPerg) N.push({ k: "ask", f: [m[1]] }); } else if (u.k === "k" && (m = u.t.match(/^Apelo: (.+)$/))) N.push({ k: "al", f: [m[1]] }); else N.push({ u }); return;
    }
    if (u.sub) { g = null; marca = u.marca || ""; if (!marca) N.push({ k: "h", f: [u.t.replace(/[:.]$/, "").replace(/\*/g, "").replace(/^[a-zà-ú]/, c => c.toUpperCase())] }); return; }
    const fs = frases(u.t).filter(nova); if (!fs.length) return;
    const antes = N[N.length - 1], prox = U[i + 1];
    if (u.item && marca) { g = null; if (antes && antes.mk) antes.f.push(...fs); else N.push({ k: marca, mk: 1, f: fs }); return; }
    if (u.item) { g = null; marca = ""; N.push({ li: 1, f: fs, num: u.num }); return; }
    // falas curtas em sequência ("Depois eu resolvo.") formam uma lista
    if (fala(u.t) && (antes && antes.fala || prox && prox.k === "t" && !prox.vaga && fala(prox.t))) { fs.forEach(f => N.push({ li: 1, fala: 1, f: [f], num: 0 })); g = null; return; }
    const w = nw(fs.join(" ")), tem = g ? nw(g.f.join(" ")) : 0;
    if (g && (u.im || g.im || u.vaga || (u.par ? tem + w > 28 : tem + w > 48))) { g.so = g.so && u.vaga; g = null; }
    fs.forEach(f => { if (g && nw(g.f.join(" ")) + nw(f) > 60) g = null; if (g) g.f.push(f); else N.push(g = { f: [f], so: u.vaga, gap: u.gap, im: u.im, pp: marca }); });
  });
  // anúncio ("Confiamos mais:") e pergunta no fim do parágrafo ganham bloco próprio
  const M = []; N.forEach(b => {
    if (b.u || b.li || b.k) { M.push(b); return; } let f = b.f; const fim = [];
    if (f.length > 1 && /:$/.test(f[f.length - 1])) { fim.push({ ...b, f: [f[f.length - 1]], pp: "", lead: 1 }); f = f.slice(0, -1); }
    else { let k = f.length; while (k > 0 && /\?["”]?$/.test(f[k - 1]) && nw(f[k - 1]) >= 4) k--; if (k < f.length) { fim.push({ k: "ask", f: f.slice(k) }); f = f.slice(0, k); } }
    // pergunta feita ao povo no meio da fala também aparece como pergunta
    const partes = []; f.forEach(x => { const q = f.length > 1 && /\?["”]?$/.test(x) && nw(x) >= 6 && NOSSO.test(fold(x)), u = partes[partes.length - 1]; if (q) partes.push({ q: 1, f: [x] }); else if (u && !u.q) u.f.push(x); else partes.push({ f: [x] }); });
    partes.forEach(x => M.push(x.q ? { k: "ask", f: x.f } : { ...b, f: x.f, so: b.so && !fim.length && partes.length < 2, lead: x.f.length === 1 && /:$/.test(x.f[0]) })); M.push(...fim);
  });
  let ant = ""; M.forEach(b => { if (b.u || b.li || b.k) { if (b.k === "h") ant = ""; return; } if (b.lead) { b.k = b.pp || "text"; return; } if (b.pp) { b.k = b.pp; return; } if (b.im) return; const q = papel(fold(b.f.join(" ")), ant, b.f.join(" ")); if (q) b.k = q; ant = q; });
  const cand = M.map((b, i) => ({ b, i, n: b.u || b.li || b.k ? 0 : peso(b, i, M) })).filter(x => x.n >= 2.5).sort((a, b) => b.n - a.n || a.i - b.i), max = Math.max(1, Math.round(M.filter(b => !b.li).length / 4)), sim = [];
  cand.forEach(x => { if (x.n === 99 || sim.length < max && !sim.some(y => Math.abs(y.i - x.i) < 2)) { x.b.k = "im"; sim.push(x); } });
  M.forEach((n, i) => {
    if (n.u) { const u = n.u, after = p.subs.length;
      if (u.k === "v") p.refs.push({ ref: u.ref, text: u.text, version: u.version, after, fonte: u.fonte });
      else if (u.k === "q") p.quotes.push({ text: u.t, author: u.autor, after });
      else if (u.k === "k") p.tips.push({ text: u.t, after });
      else if (u.k === "b") p.transition = (p.transition ? p.transition + " " : "") + u.t; return; }
    if (n.li) { p.subs.push("• " + (n.num ? n.num + ". " : "") + n.f.join("\n")); return; }
    const k = n.k || "text", t = (["text", "ap", "cx", "il"].includes(k) && !n.mk ? chave(n.f) : n.f).join("\n");
    if (k === "text" && !i) p.dev = t; else p.subs.push((PREF[k] || "") + t);
  });
  return p;
}

/* ---------- ficha do estudo: informações que não são para pregar ---------- */
const RX_FICHA = /^(?:[(\[]?continua[cç][aã]o (?:d[aeo]s?\b|["“]).*|parte \d+(?: de \d+)?|mensagem \d+(?: de \d+)?|s[eé]rie\b.{0,60}|(?:serm[aã]o|esbo[cç]o|estudo|prega[cç][aã]o|mensagem)(?: (?:completo|completa|expositiv[oa]|tem[aá]tic[oa]|textual|para (?:culto|c[eé]lula|jovens).*))?)$/i;
const fimFrase = t => /[.!?…;,]["”’)]*$/.test(t);
// Linha curta que funciona como cabeçalho, mesmo sem marcação (o negrito se perde ao colar).
function ehCab(L, i) {
  const o = L[i]; if (!o) return false; if (o.tipo && !o.item) return true; if (o.rot) return true; if (o.item) return false;
  const a = L[i - 1], n = L[i + 1]; if (!n || nw(o.t) < 2 && !o.vaga || nw(o.t) > 13 || o.t.length > 90) return false;
  if (/[.!?…;,:]$|[.!…]["”»]$|:\s*["“«]/.test(o.t) || /^["“«‘(]/.test(o.t) && !/["”»]\s+\S/.test(o.t) || /^[a-zà-ú]/.test(o.t) || B.refs(o.t).length) return false;
  if (a && !o.vaga && !fimFrase(a.t) && !a.feito && !a.rot && !a.tipo) return false;
  return n.item || fimFrase(n.t) && nw(n.t) >= 4 || !!n.rot;
}
function tiraFicha(L) {
  const F = { fora: [], apoio: [], passagem: null, texto: null, minutos: 0 };
  const nomeDe = o => pontas(o.resto ? o.t.slice(0, o.t.length - o.resto.length) : o.t).toLowerCase();
  // vai até o próximo cabeçalho; se não houver um por perto, leva só o primeiro parágrafo
  const bloco = i => { let j = i + 1, w = 0; while (j < L.length && !ehCab(L, j) && !L[j].feito && w <= 160 && j - i <= 6) { w += nw(L[j].t); j++; } return j < L.length && (ehCab(L, j) || L[j].feito) && w <= 160 ? j : L[i + 1] && !ehCab(L, i + 1) ? i + 2 : i + 1; };
  const minutos = t => { const m = t.match(/(\d{1,3})(?:\s*(?:a|à|e|até|-|–|—)\s*(\d{1,3}))?\s*(?:min|’|')/i); if (m) F.minutos = +(m[2] || m[1]); };
  const so = (t, R) => RX_LER.test(R.reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), t).replace(RX_VER, " ").replace(/[()\[\];,.&:"“”–—-]|\be\b/g, " ").replace(/\s+/g, " ").trim());
  // o texto do versículo colado logo abaixo da referência
  const textoDe = (i, r) => { let ac = "", best = null; for (let j = i + 1; j < Math.min(L.length, i + 3 + r.vs.length); j++) { const o = L[j]; if (o.feito || o.rot || B.refs(o.t).length) break; ac += " " + o.raw.replace(/\*\*|__/g, ""); const y = semNumV(semAspas(ac), r.vs), q = nw(y) >= 4 ? B.parecido(y, r.b, r.vs) : 0; if (q >= .45 && (!best || q > best.q)) best = { q, y, j }; } if (!best) return ""; for (let j = i + 1; j <= best.j; j++) L[j].feito = 1; return best.y; };
  let zona = true, conhecidas = 0;
  for (let i = 0; i < L.length; i++) {
    const o = L[i]; if (o.feito) continue; const t = o.resto || o.t, R = B.refs(t).filter(r => !r.inv);
    if (o.rot === "ficha") {
      const n = nomeDe(o); if (/tempo|dura/.test(n)) minutos(t); F.fora.push(n); o.feito = 1; conhecidas++;
      if (!o.resto) { const j = bloco(i); for (let k = i + 1; k < j; k++) { if (/tempo|dura/.test(n)) minutos(L[k].t); L[k].feito = 1; } }
      continue;
    }
    if (o.rot === "dado" && o.resto && (zona || i < 12)) { F.fora.push(nomeDe(o)); o.feito = 1; conhecidas++; continue; }
    if (o.rot === "apoio" || zona && (o.rot === "passagem" || R.length && !o.rot && so(t, R))) {
      let RR = R, k = i; o.feito = 1; conhecidas++;
      if (!R.length) for (let j = i + 1; j < L.length && !L[j].feito && !L[j].rot; j++) { const q = B.refs(L[j].t).filter(r => !r.inv); if (!q.length) break; RR = RR.concat(q); L[j].feito = 1; k = j; if (o.rot === "passagem") break; }
      RR.forEach((r, n) => { const tx = RR.length === 1 ? textoDe(k, r) : ""; if (o.rot !== "apoio" && !F.passagem && !n) { F.passagem = [r]; F.texto = tx; } else if (zona) F.apoio.push({ r, tx }); else { (o.soltos = o.soltos || []).push({ r, tx }); } });
      if (o.soltos) { o.feito = 0; o.rot = ""; o.lista = 1; }
      if (o.rot === "apoio") F.fora.push(nomeDe(o)); continue;
    }
    if (!zona) continue;
    if (RX_FICHA.test(o.t)) { F.fora.push(o.t); o.feito = 1; conhecidas++; continue; }
    // "Rótulo: valor" desconhecido no meio da ficha
    const m = !o.rot && !o.forte && o.tipo !== "md" && o.t.match(/^([^:.!?]{3,32}):\s*(\S.*)$/);
    if (m && conhecidas && nw(m[1]) <= 3 && nw(m[2]) <= 10 && !/[.!?]$/.test(m[2]) && !R.length) { F.fora.push(m[1].toLowerCase()); o.feito = 1; continue; }
    if (nw(o.t) <= 12 && !o.forte && !o.rot && L.slice(i + 1, i + 5).some(x => ["ficha", "apoio", "passagem"].includes(x.rot))) continue;
    if (nw(o.t) > 12 || o.forte || o.rot && o.rot !== "titulo" || ehCab(L, i)) zona = false;
  }
  F.fora = [...new Set(F.fora)]; return F;
}

/* ---------- cada versículo no momento da pregação em que ele fala do assunto ---------- */
function sobrepoe(a, b) { return a.b === b.b && a.vs.some(x => b.vs.some(y => x[0] === y[0] && x[1] === y[1])); }
function colocar(lista, pts, df, n) {
  const semLugar = [];
  lista.forEach(({ r, tx }) => {
    const bib = B.passagem(r.b, r.vs); if (!bib && !tx) return;
    if (pts.some(p => p.U.some(u => u.k === "v" && sobrepoe(u, r)))) return; // o pregador já o cita no lugar certo
    const u = { k: "v", ref: B.nome(r), text: tx || bib.text, version: tx ? "" : bib.version, fonte: tx ? "material" : "biblia", b: r.b, vs: r.vs };
    const V = new Set(B.todas(r.b, r.vs).flatMap(t => palavras(t)).filter(w => w.length > 3 && !PARA.has(w) || FORTE.has(w)).map(w => w.slice(0, 5))), livro = fold(B.livro(r.b)).replace(/^\d /, "");
    let best = null;
    pts.forEach((p, pi) => {
      const T = new Set(palavras(p.x.title).map(w => w.slice(0, 5)));
      p.U.forEach((x, k) => {
        if (x.k !== "t" || x.sub) return; const W = new Set(palavras(x.t).filter(w => w.length > 3 && !PARA.has(w) || FORTE.has(w)).map(w => w.slice(0, 5)));
        let nota = 0, c = 0; W.forEach(w => { if (V.has(w)) { nota += Math.log(1 + n / (df.get(w) || 1)); c++; } });
        if (!c) return; nota /= Math.pow(W.size + 4, .35); T.forEach(w => { if (V.has(w)) nota += .9 * Math.log(1 + n / (df.get(w) || 1)); });
        if (livro.length > 4 && fold(x.t).includes(livro)) nota += 4; if (p.tipo === "intro") nota *= .8;
        if (!best || nota > best.nota) best = { nota, c, pi, k };
      });
    });
    if (best && (best.c >= 2 || best.nota > 1.5)) { const U = pts[best.pi].U; U.splice(best.k, 0, u); }
    else { const alvo = pts.find(p => p.tipo === "ponto") || pts[0]; if (alvo) { alvo.U.push(u); semLugar.push(u.ref); } }
  });
  return semLugar;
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
const RX_DINA = /\b(?:dinamic[ao]s?|dinamismo|interativ[ao]s?|interac(?:ao|oes)|interag\w*|participac(?:ao|oes)|particip(?:e|em|ar|ando|ativa)|envolv\w+|engaj\w+|animad[ao]|(?:menos|nao)\s+(?:\w+\s+){0,3}(?:parad[ao]|monoton[ao]|cansativ[ao]|chat[ao])|prend\w+ (?:mais )?a atencao|(?:mexer?|conversar?|falar?) com (?:o povo|a galera|a igreja|o pessoal|os jovens))\b/;
const QT = "(\\d{1,2}|uma?|dois|duas|tres|quatro|cinco|seis|sete|oito)";
function pedido(g) {
  const f = fold(String(g || "")), num = x => NUMS[x] || (x === "uma" ? 1 : +x) || 0;
  const m = f.match(/\b(\d{1,2}|dois|duas|tres|quatro|cinco|seis|sete|oito)\s+(?:pontos|topicos|partes)\b|\b(?:so|apenas|somente)\s+(um|1)\s+(?:ponto|topico)\b/);
  const o = { n: m ? Math.max(1, Math.min(10, num(m[1] || m[2]))) : 0, semPerg: /\bsem\s+(?:as\s+|nenhuma\s+)?(?:perguntas?|lembretes?)\b|\b(?:nao|tir[ae]r?|remov[ae]r?)\b[^.;\n]{0,20}\bperguntas?\b/.test(f), perg: null, nao: [] };
  const cl = f.split(/[.;\n]+/).find(c => /\b(?:perguntas?|perguntar|interacao|interativ[oa]|participacao)\b/.test(c));
  if (cl && !o.semPerg) {
    const q = cl.match(new RegExp("\\b" + QT + "(?:\\s*(?:ou|a|ate|-)\\s*" + QT + ")?\\s+(?:[a-z]+\\s+){0,2}?perguntas?\\b")) || cl.match(new RegExp("\\bperguntas?\\b[^\\d]{0,45}?\\b" + QT + "\\s+(?:em|por|para|a)\\s+cada\\b"));
    const cada = /\b(?:cada|por|todos os|todo)\s+(?:um\s+(?:dos\s+)?)?(?:pontos?|topicos?|partes?)\b|\bcada um\b/.test(cl), so = [...cl.matchAll(/\b(?:topico|ponto)\s+(\d{1,2})\b/g)].map(x => +x[1]);
    o.perg = { n: q ? Math.min(cada || so.length ? 6 : 40, num(q[1])) : 0, total: !!q && !cada && !so.length, mais: /\b(?:mais|outras)\s+(?:\w+\s+)?perguntas?\b|\bmais\s+\d/.test(cl), so, intro: !/\b(?:menos|exceto|sem ser|fora)\b[^.]*\bintroducao\b/.test(cl), fim: !/\b(?:menos|exceto|sem ser|fora)\b[^.]*\bconclusao\b/.test(cl) };
    if (/\b(?:na|so na|para a) introducao\b/.test(cl) && !cada) o.perg.onde = "intro"; if (/\b(?:na|so na|para a) conclusao\b/.test(cl) && !cada) o.perg.onde = "fim";
  }
  // "mais dinâmica", "que envolva a galera", "não quero uma palavra parada"…
  o.dina = RX_DINA.test(f) && !/\b(?:menos|nao (?:quero|precisa|deixe|seja|faca|coloque)|sem)\s+(?:\w+\s+){0,3}(?:dinamic|interac|interativ|participac|engaj)/.test(f);
  if (o.dina && !o.semPerg) { o.perg = o.perg || { total: false, mais: false, so: [], intro: true, fim: true, n: 0 }; if (!o.perg.n) { o.perg.n = 2; o.perg.mais = false; } }
  // o que o app não sabe fazer é dito, nunca ignorado em silêncio
  o.nao = String(g || "").split(/[.;\n]+/).map(x => x.trim()).filter(x => nw(x) >= 2 && !RX_DINA.test(fold(x)) && !/pergunt|intera[cç]|interativ|participa[cç]|lembrete/i.test(x) && !/\b(?:\d{1,2}|um|dois|duas|tr[eê]s|quatro|cinco|seis|sete|oito)\s+(?:pontos?|t[oó]picos?|partes?)\b/i.test(x));
  return o;
}

/* ---------- perguntas criadas a pedido do pregador, a partir do que cada tópico diz ---------- */
const TEMAS = [
  ["perdao|perdoar|perdoou|magoa|ofensa", "Existe alguém que você ainda não conseguiu perdoar?", "O que a mágoa já tirou de você?", "Você quer o perdão de Deus, mas tem dado perdão às pessoas?"],
  ["medo|temor|ansiedade|ansioso|preocupacao|aflicao", "Qual é o medo que mais tem falado com você?", "O que você deixou de fazer para Deus por causa do medo?", "Quando o medo chega, para quem você corre primeiro?"],
  ["tempestade|crise|luta|deserto|dor|sofrimento|provacao", "Qual é a tempestade que você está atravessando hoje?", "Você tem olhado mais para o problema ou para quem está com você nele?", "O que Deus pode estar ensinando a você nesta fase?"],
  ["oracao|orar|oramos", "Como está a sua vida de oração?", "O que tem ocupado o lugar do seu tempo com Deus?", "Quando foi a última vez que você orou sem pedir nada?"],
  ["obediencia|obedecer|obedece|obedecemos|obedeceu|mandamentos", "O que Deus já pediu a você e você ainda não fez?", "Você obedece só quando concorda?", "Qual obediência você está adiando?"],
  ["ordinario|negociavel|negociamos|negociar|rotina|detalhes", "O que você tem negociado com Deus no seu dia a dia?", "Quem você é quando ninguém está vendo?", "Que pequeno hábito está afastando você de Deus?"],
  ["fidelidade|infidelidade|fiel|infiel|desistir|desiste|desistiu", "Em que momento você pensou que Deus tinha desistido de você?", "Do que você precisa se afastar para voltar para Deus?", "Você já se afastou de quem nunca se afastou de você?"],
  ["pecado|pecados|pecadores|arrependimento|arrepender|culpa", "O que você tem escondido, achando que Deus não vê?", "Existe algum pecado com o qual você já se acostumou?", "O que você precisa confessar a Deus hoje?"],
  ["graca|misericordia|merecemos|mereciamos|merecer", "Você ainda tenta merecer aquilo que Deus já deu?", "Você vive como quem foi alcançado pela graça?", "Você acha que precisa melhorar primeiro para depois se aproximar de Deus?"],
  ["amor|ama|amou|amar|amados|amamos", "Você consegue crer que Deus ama você do jeito que você está hoje?", "Quem convive com você consegue ver que você ama a Deus?", "O seu amor por Deus aparece mais nas palavras ou nas escolhas?", "Como você tem respondido ao amor de Deus?"],
  ["fe|crer|confiar|confianca|confiamos|creu", "Em que área da sua vida é mais difícil confiar em Deus?", "Você confia em Deus ou só espera que ele concorde com você?", "O que você faria hoje se confiasse totalmente em Deus?"],
  ["gratidao|agradecer|agradece|gratos", "Quando foi a última vez que você parou só para agradecer?", "Do que você tem reclamado que um dia já foi um pedido seu?", "Por qual livramento você ainda não agradeceu?"],
  ["familia|familias|lar|casamento|marido|esposa", "Como a sua casa descreveria a sua fé?", "O que precisa mudar primeiro dentro da sua casa?", "Quem na sua família precisa ouvir um pedido de perdão seu?"],
  ["proposito|chamado|missao|servir|servico", "Você sabe para que Deus chamou você?", "O que tem impedido você de servir?", "Você está vivendo o que Deus planejou ou só o que deu para fazer?"],
  ["santidade|santificacao|santificar", "O que em você ainda se parece mais com o mundo do que com Cristo?", "O que você tolera hoje que antes incomodava você?"],
  ["esperar|espera|esperam|promessa|promessas", "O que você está esperando de Deus há muito tempo?", "Como você tem se comportado enquanto espera?", "Você confia na promessa ou só na data que imaginou?"],
  ["cruz|salvacao|salvou|evangelho|nova criacao", "O que a cruz mudou na sua vida, na prática?", "Você já entregou a sua vida a Jesus de verdade?", "Para quem você precisa falar da cruz esta semana?"],
  ["humildade|humilhar|orgulho|soberbos|soberba", "Em que área o orgulho tem falado mais alto?", "Quando foi a última vez que você reconheceu um erro?"],
  ["dinheiro|riqueza|bens|dizimo|oferta", "O dinheiro tem servido você ou você tem servido o dinheiro?", "O que você teria mais dificuldade de entregar a Deus?"],
  ["biblia|escrituras", "Quanto da Bíblia você conhece por você mesmo, e não só pelo que ouviu?", "A última vez que a Palavra confrontou você, o que você fez?"],
].map(([k, ...q]) => ({ rx: new RegExp(`^(?:${k})$`), q }));
const FECHO = ["O que você precisa mudar a partir de hoje?", "O que Deus está falando com você neste momento?", "Qual vai ser a sua resposta a isso?", "O que você vai fazer de diferente esta semana?", "Se nada mudar em você depois de hoje, o que vai continuar igual?", "Com quem você precisa conversar por causa disso?"];
const GERAL = { im: ["Você crê nisso ou só concorda com isso?", "Você tem vivido essa verdade?", "Você consegue dizer isso olhando para a sua própria vida?"], sempre: ["Isso também acontece com você?", "Você já se viu fazendo isso?", "Você se reconhece aqui?"], v: ["O que esse texto diz para a sua vida hoje?", "O que mais chama a sua atenção nesse texto?"], passos: ["Qual desses passos você precisa dar primeiro?", "Qual deles você tem adiado?"], comeco: ["Por onde você vai começar esta semana?", "Qual dessas atitudes está faltando na sua vida?"], lista: ["Em qual dessas situações você se reconhece?", "Qual delas mais fala com você hoje?"], conf: ["Em qual dessas coisas você tem colocado a sua segurança?"], falas: ["Qual dessas frases você já disse?"], acost: ["Com qual dessas coisas você se acostumou?"], rever: ["Qual dessas verdades você mais precisa levar para casa hoje?"] };
const PESSOA = /\b(Maria|Marta|Judas|Pedro|Paulo|Davi|Moisés|Abraão|Isaque|Jacó|José|Josué|Gideão|Samuel|Saul|Salomão|Rute|Noemi|Ester|Daniel|Jonas|Elias|Eliseu|Zaqueu|Nicodemos|Lázaro|Bartimeu|Tomé|Israel|Golias|Oseias|Jeremias|Isaías|Neemias)\b/g;
function perguntar(p, qtd, usadas) {
  const B0 = [p.dev, ...p.subs].map((x, i) => { const t = String(x || ""), m = t.match(/^(# |• |Frase forte: |Pergunta: |Contexto: |Aplicação: |Ilustração: |Apelo: )/); return { i, k: m ? m[1].trim() : i || t ? "t" : "", t: (m ? t.slice(m[0].length) : t).replace(/\*\*/g, "") }; });
  const C = [], N = B0.length, pode = i => { const b = B0[i], n = B0[i + 1]; return !!b && !!b.k && b.k !== "#" && b.k !== "Pergunta:" && !/:\s*$/.test(b.t) && !(b.k === "•" && n && n.k === "•") && !(n && n.k === "Pergunta:"); };
  const add = (i, qs, nota) => { if (i < 0 || pode(i)) C.push({ i, qs, nota }); };
  B0.forEach((b, i) => {
    const f = fold(b.t); let m;
    if (b.k === "•" && (!B0[i + 1] || B0[i + 1].k !== "•")) {
      let a = i; while (a > 0 && B0[a - 1].k === "•") a--; const it = B0.slice(a, i + 1); if (it.length < 2) return; const l = a && /:\s*$/.test(B0[a - 1].t) ? fold(B0[a - 1].t) : "", inf = it.filter(x => /^(?:\d+\. )?[a-zà-ú]+(?:ar|er|ir)(?:-se)?\b/i.test(x.t)).length > it.length / 2;
      const q = /relembr/.test(l) ? "rever" : it.every(x => /^["“]/.test(x.t)) ? "falas" : /acostum/.test(l) ? "acost" : /confi(?:amos|ar|anca)|seguranca/.test(l) ? "conf" : inf && it.every(x => /^\d/.test(x.t)) ? "passos" : inf || /comecar|resposta|escolhemos|atitudes?|pratica/.test(l) ? "comeco" : "lista"; add(i, [...GERAL[q], ...(q === "lista" || q === "rever" ? [] : GERAL.lista.slice(1))], 6); return;
    }
    if (b.k === "#" && (m = b.t.match(/^(.{3,40}?) não é (?:(apenas|só|somente) )?(.{3,45}?)[.!]?$/i)) && !/[?:“"]/.test(b.t)) { // subponto "X não é Y"
      let j = i + 1; while (j + 1 < N && B0[j + 1].k !== "#" && !(pode(j) && B0[j].k !== "Frase forte:")) j++; const x = NOMES.has(m[1].split(" ")[0].toLowerCase()) || /^(?:Deus|Jesus|Cristo)/.test(m[1]) ? m[1] : m[1][0].toLowerCase() + m[1].slice(1); add(j, [`Você já viveu como se ${x} fosse ${m[2] ? "apenas " : ""}${m[3]}?`], 7); return;
    }
    if (b.k === "Contexto:") { const j = B0[i + 1] && B0[i + 1].k === "Contexto:" ? -9 : i; if (j < 0) return; let a = i; while (a > 0 && B0[a - 1].k === "Contexto:") a--; const G = [...new Set((B0.slice(a, i + 1).map(x => x.t).join(" ").match(PESSOA) || []))], gente = G.filter(x => x !== "Israel"); if (gente.length > 1 && gente.length < 5) add(i, [`Com quem você mais se parece: ${gente.slice(0, -1).join(", ")} ou ${gente[gente.length - 1]}?`], 6.5); else if (G.length) add(i, [`Em que a sua história se parece com a de ${G[0]}?`, `O que você teria feito no lugar de ${G[0]}?`], 5.5); return; }
    if (/\b(?:muitas vezes|as vezes|frequentemente|costumamos|talvez)\b/.test(f) && /\b\w+(?:amos|emos|imos)\b/.test(f)) add(i, GERAL.sempre, 4.6);
    if (b.k === "Frase forte:") add(i, GERAL.im, 3);
  });
  // temas do tópico: a pergunta entra logo depois do trecho que mais fala daquilo
  const T = palavras(p.title); TEMAS.forEach(t => {
    let tot = T.filter(w => t.rx.test(w)).length * 2.5, best = -1, bn = 0; B0.forEach((b, i) => { const n = palavras(b.t).filter(w => t.rx.test(w)).length; tot += n; if (n > bn && pode(i) && b.k !== "•") { bn = n; best = i; } }); p.refs.forEach(r => tot += palavras(r.text).filter(w => t.rx.test(w)).length * .3);
    if (tot >= 1 && (bn || T.some(w => t.rx.test(w)))) t.q.forEach((q, j) => C.push({ i: best, qs: [q], nota: 3.6 + Math.min(tot, 8) * .3 - j * .5, tema: 1 }));
  });
  if (p.refs.length) C.push({ i: -1, qs: GERAL.v, nota: 2 }); C.push({ i: -1, qs: FECHO, nota: 2.4 }, { i: -1, qs: FECHO, nota: 1 }, { i: -1, qs: FECHO, nota: .9 }, { i: -1, qs: FECHO, nota: .8 }, { i: -1, qs: FECHO, nota: .7 }, { i: -1, qs: FECHO, nota: .6 });
  const escolhidas = [], perto = i => B0.some((b, j) => b.k === "Pergunta:" && Math.abs(j - i) < 2) || escolhidas.some(e => Math.abs(e.i - i) < 2);
  C.forEach(c => { if (c.i < 0) c.i = N - 1, c.fim = 1; });
  while (escolhidas.length < qtd) {
    let b = null; C.forEach(c => { if (c.ok) return; const q = c.qs.find(x => !usadas.has(norm(x))); if (!q) return; const n = c.nota - (perto(c.i) ? 2.5 : 0) - (c.tema && escolhidas.some(e => e.tema) ? .6 : 0); if (!b || n > b.n) b = { n, c, q }; });
    if (!b) break; b.c.ok = 1; usadas.add(norm(b.q)); escolhidas.push({ i: b.c.i, fim: b.c.fim || b.c.i === N - 1, q: b.q, tema: b.c.tema });
  }
  // de trás para a frente, para versículos e citações continuarem no lugar deles
  [...escolhidas].sort((a, b) => b.i - a.i).forEach(e => { if (e.fim) { p.subs.push("Pergunta: " + e.q); return; } p.subs.splice(e.i, 0, "Pergunta: " + e.q); [p.refs, p.quotes, p.tips].forEach(A => A.forEach(x => { if (x.after >= e.i) x.after++; })); });
  return escolhidas.sort((a, b) => a.i - b.i).map(e => e.q);
}
// Momentos de participação: só com frases, versículos e listas do próprio pregador.
function interagir(out) {
  const uso = {}, feitas = [];
  out.forEach((p, n) => {
    const X = [p.dev, ...p.subs].map(x => String(x || "").replace(/\*\*/g, "")), fim = /^conclus/i.test(p.title), C = [], livre = i => !/:\s*$/.test(X[i]) && !(/^•/.test(X[i]) && /^•/.test(X[i + 1] || ""));
    X.forEach((x, i) => {
      const f = x.replace(/^Frase forte: /, "");
      if (f !== x && !/[“”"\n?]/.test(f) && nw(f) <= 12 && !/^(?:mesmo assim|ele|ela|eles|isso|por isso|mas)\b/i.test(f)) { C.push({ i, k: "repita", t: `Peça para repetirem com você: “${f}”`, n: 5 }); if (nw(f) <= 10) C.push({ i, k: "lado", t: `Peça para dizerem a quem está do lado: “${f}”`, n: 4.6 }); }
      if (/^• /.test(x) && livre(i)) { let a = i; while (a > 0 && /^• /.test(X[a - 1])) a--; const l = a ? fold(X[a - 1]) : ""; if (i - a < 1 || /relembr/.test(l)) return; C.push(/^• ["“]/.test(x) ? { i, k: "mao", t: "Peça para levantar a mão quem já disse uma dessas frases.", n: 5.6 } : /comecar|resposta|escolhemos/.test(l) ? { i, k: "escolha", t: "Dê um instante para cada um escolher uma dessas atitudes para esta semana.", n: 4.8 } : /amou|admirar|merec/.test(l) || /pecad|vicio|traic|adulter|mentir|pornog|aborto/.test(fold(X.slice(a, i + 1).join(" "))) ? { i, k: "pausa", t: "Faça uma pausa e deixe cada um pensar em silêncio.", n: 3.5 } : { i, k: "mao", t: "Peça para levantar a mão quem se viu em pelo menos uma dessas situações.", n: 4.9 }); }
      if (/^Pergunta: /.test(x)) { C.push({ i, k: "pausa", t: "Faça uma pausa e deixe cada um responder em silêncio.", n: 3.4 }); if (/^Pergunta: (?:Com quem você mais se parece|Qual (?:dess|del|passo)|Em que a sua história|O que você teria feito|O que mais chama|Por onde|O que esse texto)/.test(x)) C.push({ i, k: "conversa", t: "Dê 30 segundos para responderem a quem está do lado.", n: 3.3 }); }
    });
    p.refs.forEach(v => { const w = nw(v.text); if (w >= 5 && w <= 32 && (!v.after && !X[0] || !/:\s*$/.test(X[v.after]))) C.push({ antes: v.after, i: v.after, k: "leitura", t: `Convide todos a lerem juntos ${v.ref}.`, n: 4.2 }); });
    if (fim) C.push({ i: X.length - 1, k: "ape", t: "Convide quem quer responder a Deus a ficar de pé para orar.", n: 7 }); C.push({ i: X.length - 1, k: "oracao", t: "Convide todos a falarem com Deus sobre isso por um instante.", n: 1 });
    C.forEach(c => { if (c.antes == null && (c.k === "mao" || c.k === "escolha")) while (/^Pergunta: /.test(X[c.i + 1] || "")) c.i++; });
    const max = X.length >= 14 ? 2 : 1, esc = [];
    while (esc.length < max) { let b = null; C.forEach(c => { if (c.ok || esc.some(e => e.k === c.k || Math.abs(e.i - c.i) < 3)) return; const v = c.n - (uso[c.k] || 0) * 1.1; if (!b || v > b.v) b = { v, c }; }); if (!b || esc.length && b.v < 2.5) break; b.c.ok = 1; uso[b.c.k] = (uso[b.c.k] || 0) + 1; esc.push(b.c); }
    [...esc].sort((a, b) => b.i - a.i || (b.antes != null) - (a.antes != null)).forEach(e => { const F = e.antes == null && e.i === X.length - 1; if (F) { p.subs.push("Interação: " + e.t); return; } p.subs.splice(e.i, 0, "Interação: " + e.t); [p.refs, p.quotes, p.tips].forEach(A => A.forEach(x => { if (x.after >= e.i) x.after++; })); });
    if (esc.length) feitas.push({ n: n + 1, titulo: p.title, q: esc.sort((a, b) => a.i - b.i).map(e => e.t) });
  });
  return feitas;
}
function atenderPerguntas(out, g) {
  const tem = p => p.subs.filter(x => /^Pergunta:/.test(x)).length, usadas = new Set(out.flatMap(p => p.subs.filter(x => /^Pergunta:/.test(x)).map(x => norm(x.slice(9))))), novas = [];
  let alvo = out.map((p, i) => ({ p, i })).filter(({ p, i }) => g.so.length ? g.so.includes(i + 1) : g.onde === "intro" ? p.title === "Introdução" : g.onde === "fim" ? /^conclus/i.test(p.title) : (g.intro || p.title !== "Introdução") && (g.fim || !/^conclus/i.test(p.title)));
  const falta = new Map(alvo.map(a => [a.i, 0]));
  if (g.total && !g.onde) { let n = g.n - (g.mais ? 0 : alvo.reduce((a, x) => a + tem(x.p), 0)); while (n-- > 0 && alvo.length) { const x = alvo.reduce((a, b) => tem(b.p) + falta.get(b.i) < tem(a.p) + falta.get(a.i) ? b : a); falta.set(x.i, falta.get(x.i) + 1); } }
  else alvo.forEach(x => falta.set(x.i, g.n ? (g.mais ? g.n : Math.max(0, g.n - tem(x.p))) : g.mais || tem(x.p) ? 1 : 2));
  alvo.forEach(x => { const n = falta.get(x.i); if (n > 0) { const q = perguntar(x.p, n, usadas); if (q.length) novas.push({ n: x.i + 1, titulo: x.p.title, q }); } });
  return novas;
}

/* ---------- principal ---------- */
function organizar(material, guia) {
  const L = lerLinhas(material), avisos = [], ped = pedido(guia); if (!L.length) return { points: [], avisos };
  NOMES = new Set((String(material).match(/(?<=[a-zà-ú,] )[A-ZÀ-Ú][a-zà-ú]{2,}/g) || []).map(w => w.toLowerCase()));
  let title = "", passage = null; 
  const soRef = o => { const R = B.refs(o.resto || o.t).filter(r => !r.inv); if (!R.length) return null; const x = R.reduceRight((s, r) => s.slice(0, r.s) + s.slice(r.e), o.resto || o.t).replace(RX_VER, " ").replace(/[()\[\];,.&:"“”–—-]|\be\b/g, " ").replace(/\s+/g, " ").trim(); return RX_LER.test(x) ? R : null; };

  // título: rotulado, "# único", ou a primeira linha curta
  let ti = L.findIndex(o => o.rot === "titulo" && o.resto);
  if (ti >= 0) title = L[ti].resto; else if ((ti = L.findIndex((o, i) => o.rot === "titulo" && !o.resto && L[i + 1])) >= 0) { L[ti].feito = 1; ti++; title = L[ti].t; }
  if (ti < 0) {
    const h = L.filter(o => o.tipo === "md" && !o.rot), min = Math.min(...h.map(o => o.nivel));
    const um = h.filter(o => o.nivel === min);
    if (um.length === 1 && h.length > 1 && L.indexOf(um[0]) < 5) ti = L.indexOf(um[0]);
    if (ti < 0) { const i = L.findIndex(o => !o.rot && !soRef(o)), o = L[i]; if (o && i < 5 && !["num", "rom", "ponto"].includes(o.tipo) && !o.item && o.t.length <= 90 && nw(o.t) <= 14 && !/[.;,]$/.test(o.t) && !/^["“«]/.test(o.t) && L.length > 1 && !RX_ORD.test(fold(o.t)) && (o.tipo || RX_FICHA.test(L[i + 1].t) || !i && fimFrase(L[i + 1].t) && !fimFrase(o.t) || L[i + 1].vaga || L[i + 1].rot || soRef(L[i + 1]) || nw(L[i + 1].t) > 14 || L[i + 1].tipo)) ti = i; }
    if (ti >= 0) title = L[ti].t;
  }
  title = semAspas(title.replace(/^(?:tema|t[ií]tulo|mensagem|estudo|prega[cç][aã]o|palavra|c[eé]lula|serm[aã]o)\s*[:–—-]\s*/i, "")); 
  if (ti >= 0) { L[ti].feito = 1; const R = B.refs(title).filter(r => !r.inv); if (R.length) { passage = R; title = pontas(title.slice(0, R[0].s).replace(/[(\[]\s*$/, "") + title.slice(R[R.length - 1].e).replace(/^\s*[)\]]/, "")) || title; } }
  const ficha = tiraFicha(L);
  L.forEach((o, i) => { if (o.feito || i < L.length * .5 || !/^(?:perguntas?|quest[oõ]es|roteiro)\s+(?:para|d[aeo]|em)\s.*(?:c[eé]lula|grupo|discuss|debate|compartilha|conversa|estudo|\bpgm?\b|lar)/i.test(o.t)) return; o.feito = 1; ficha.fora.push(o.t.replace(/:$/, "").toLowerCase()); for (let j = i + 1; j < L.length && (/\?/.test(L[j].t) || L[j].item || L[j].forte === "num"); j++) L[j].feito = 1; });
  if (ficha.passagem) passage = ficha.passagem;

  // que tipo de marcação o pregador usou para os tópicos?
  const viva = L.filter(o => !o.feito), cand = o => !o.rot && !o.item && !soRef(o), corpo = i => { const n = viva[i + 1]; return !!n; };
  const conta = f => viva.filter((o, i) => cand(o) && f(o, i));
  let head = null;
  const tenta = f => { if (head) return; const h = conta(f); if (h.length < 2) return; const s = new Set(h); let c = 0; viva.forEach((o, i) => { if (s.has(o) && corpo(i) && !s.has(viva[i + 1]) ) c++; }); head = { h, f, c, s }; };
  const forca = f => { tenta(f); if (head && head.c < Math.ceil(head.h.length / 2)) { const g = head; head = null; return g; } return null; };
  tenta(o => o.forte === "ponto");
  const niveis = [...new Set(viva.filter(o => o.tipo === "md" && cand(o)).map(o => o.nivel))].sort(); niveis.forEach(n => tenta(o => o.tipo === "md" && o.nivel === n));
  const g1 = head ? null : forca(o => o.forte === "rom"), g2 = head ? null : (() => {
    const N = viva.filter(o => cand(o) && o.forte === "num"), comCorpo = N.filter(o => { const n = viva[viva.indexOf(o) + 1]; return n && n.forte !== "num"; }), cad = []; comCorpo.forEach(o => { if (o.num === cad.length + 1) cad.push(o); });
    const ok = cad.length >= 2 ? new Set(cad) : null; return forca(o => o.forte === "num" && nw(o.t) <= 45 && (!ok || ok.has(o)));
  })();
  tenta(o => o.tipo === "alta" && !/[.]$/.test(o.t)); tenta(o => o.tipo === "neg"); tenta(o => o.tipo === "emoji");
  if (!head) tenta((o, i) => !o.tipo && !o.rot && ehCab(viva, i) && viva[i + 1] && !viva[i + 1].item && !RX_FIM.test(fold(o.t)));
  if (!head) head = g1 || g2;

  // secções
  const sec = [{ tipo: "pre", title: "", ls: [] }]; const nova = (tipo, title) => { sec.push({ tipo, title, ls: [] }); return sec[sec.length - 1]; };
  viva.forEach(o => {
    const S = sec[sec.length - 1];
    if (o.rot === "intro" || o.rot === "fim") { const x = nova(o.rot, o.tipo === "md" && !rotulo(o.t) ? o.t : ""); if (o.resto) { const curto = nw(o.resto) <= 12 && !/[.;,]$/.test(o.resto) && !B.refs(o.resto).length; if (curto && o.rot === "fim") x.title = o.resto; else x.ls.push({ ...o, rot: "", resto: "", t: o.resto, raw: o.resto, vaga: false, tipo: "", sub: curto }); } return; }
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
      if (refsT) { // "Oséias 11" no título e a leitura é Oséias 11:1-9: lê a passagem marcada
        if (passage && passage.length === 1 && R.length === 1 && !/[:.]\s*\d/.test(refsT) && R[0].vs.length > passage[0].vs.length && R[0].b === passage[0].b && sobrepoe(R[0], passage[0])) refsT = B.nome(passage[0]);
        x.ls.push({ ...base, t: refsT, raw: refsT }); } if (resto) x.ls.push({ ...base, t: up1(resto), raw: resto }); return;
    }
    if (!o.item && !o.rot && !soRef(o) && head && ["md", "alta", "neg"].includes(o.tipo) && nw(o.t) <= 14) o.sub = true;
    if (o.tipo === "emoji" && head && !o.rot) o.item = true;
    if (o.forte && head && !head.s.has(o)) o.item = true;
    if (!o.tipo && !o.rot && !o.item && !o.lista && head && ehCab(viva, viva.indexOf(o))) o.sub = true;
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
  let pts = []; const abre = { tipo: "intro", x: { title: "Introdução" }, U: [], soltosR: [] };
  sec.forEach(x => {
    const U = fluxo(x.ls, ctxBase, passage && passage[0]), so = U.soltosR;
    if (x.tipo === "pre" || x.tipo === "intro") { abre.U.push(...U); abre.soltosR.push(...so); } else if (U.length || x.title || so.length) pts.push({ tipo: x.tipo, x, U, soltosR: so });
  });
  // duas conclusões (ex.: "Conclusão" e "Apelo") viram uma só
  const fins = pts.filter(p => p.tipo === "fim"); if (fins.length > 1) { fins.slice(1).forEach(f => { if (f.x.title) fins[0].U.push({ k: "t", t: f.x.title, sub: true }); fins[0].U.push(...f.U); fins[0].soltosR.push(...f.soltosR); }); pts = pts.filter(p => p.tipo !== "fim" || p === fins[0]); }
  if (fins.length) { pts = pts.filter(p => p !== fins[0]); pts.push(fins[0]); }

  // versículos: listados num tópico ficam nele; "textos de apoio" vão para onde o assunto aparece
  const df = new Map(), todos = [abre, ...pts]; let nu = 1; todos.forEach(p => p.U.forEach(u => { if (u.k !== "t") return; nu++; new Set(palavras(u.t).map(w => w.slice(0, 5))).forEach(w => df.set(w, (df.get(w) || 0) + 1)); }));
  todos.forEach(p => { if (p.soltosR.length) { const semT = !p.U.some(u => u.k === "t"); if (semT) p.soltosR.forEach(({ r, tx }) => { const b = B.passagem(r.b, r.vs); if (b || tx) p.U.push({ k: "v", ref: B.nome(r), text: tx || b.text, version: tx ? "" : b.version, fonte: tx ? "material" : "biblia", b: r.b, vs: r.vs }); }); else colocar(p.soltosR, [p], df, nu); } });
  // a leitura principal: onde o pregador a cita; senão, fechando a introdução
  const principal = passage ? passage.map(r => ({ r, tx: passage.length === 1 && ficha.texto || "" })) : [];
  principal.forEach(({ r, tx }) => {
    if (todos.some(p => p.U.some(u => u.k === "v" && u.ref === B.nome(r)))) { if (tx) todos.forEach(p => p.U.forEach(u => { if (u.k === "v" && u.ref === B.nome(r) && u.fonte === "biblia") Object.assign(u, { text: tx, version: "", fonte: "material" }); })); return; }
    const b = B.passagem(r.b, r.vs); if (!tx && (!b || r.vs.length > 45)) return;
    const u = { k: "v", ref: B.nome(r), text: tx || b.text, version: tx ? "" : b.version, fonte: tx ? "material" : "biblia", b: r.b, vs: r.vs };
    if (abre.U.length) abre.U.push(u); else if (pts.length) pts[0].U.unshift(u); else abre.U.push(u);
  });
  const corpo2 = [...pts, ...(abre.U.some(u => u.k === "t") ? [abre] : [])];
  const semLugar = colocar(ficha.apoio.filter(a => !(passage && a.r.b === passage[0].b && B.nome(a.r) === B.nome(passage[0]))), corpo2.length ? corpo2 : [abre], df, nu);
  if (semLugar.length) avisos.push("Não achei no texto onde entra: " + semLugar.join("; ") + ". Coloquei no fim do primeiro tópico; mude se precisar.");

  const out = [];
  if (abre.U.length) out.push(montar("Introdução", abre.U, ped.semPerg));
  pts.forEach(p => {
    let t = p.x.title; const f = p.tipo === "fim";
    if (f) t = /^conclus/i.test(t) ? t : t ? "Conclusão: " + t : "Conclusão";
    else if (!t) { const fs = p.U.filter(u => u.k === "t").flatMap(u => frases(u.t)); t = fs.length ? tituloDoTexto(fs, { n: 1, df: new Map() }).t : (p.U.find(u => u.k === "v") || {}).ref || "Tópico"; }
    if (caixaAlta(t)) t = desalta(t);
    out.push(montar(t, p.U, ped.semPerg));
  });
  // sem conclusão no material: retoma os tópicos, só com as palavras do pregador
  if (out.length && !fins.length) {
    const r = out.filter(p => p.title !== "Introdução");
    out.push({ title: "Conclusão", dev: r.length > 1 ? "Relembrando o que vimos hoje:" : "", fmt: 3, subs: r.length > 1 ? r.map(p => "• " + p.title.replace(/…$/, "")) : [title || r[0] && r[0].title || "Encerramento"], refs: [], quotes: [], tips: [], transition: "" });
    avisos.push("Seu material não tinha conclusão. Montei uma retomando os tópicos: complete com o seu apelo.");
  }
  out.forEach((p, i) => { const nx = out[i + 1]; if (nx && !p.transition) p.transition = /^conclus/i.test(nx.title) ? "Vamos concluir." : "Agora vamos ver: " + nx.title.replace(/[.…]+$/, ""); });
  if (ped.semPerg) out.forEach(p => p.tips = []);
  const novas = ped.perg ? atenderPerguntas(out, ped.perg) : [], inter = ped.dina ? interagir(out) : [];
  if (ped.nao.length) avisos.push("Do seu direcionamento, isto eu ainda não sei fazer: “" + ped.nao.join("”; “") + "”.");
  if (!title) { const m = String(material).slice(0, 1500).match(/\b(?:falar|falando|meditar|refletir|pregar|conversar|tema(?: de hoje)? [eé])\s+(?:(?:com|pra|para)\s+(?:voc[eê]s?|a igreja|os irm[aã]os)\s+)?(?:hoje\s+)?(?:sobre|acerca de|a respeito de)\s+([^.,;:!?\n]{3,60})/i); if (m) { const c = m[1].split(/\s(?:porque|que|pois|e eu|ent[aã]o|mas|onde|quando)\s/)[0].trim().split(/\s+/).slice(0, 8); while (c.length > 1 && new RegExp(`^(?:${LIG})$`).test(fold(c[c.length - 1]))) c.pop(); title = up1(c.join(" ")); } }
  if (caixaAlta(title)) title = desalta(title);
  if (!title) { const fs = viva.flatMap(o => frases(o.t)); const g = { n: 1, df: new Map() }; title = tituloDoTexto(fs, g).t.replace(/…$/, ""); }
  if (ped.n && head && ped.n !== head.h.length) avisos.push(`Seu material já vem dividido em ${head.h.length} tópicos, então mantive a sua divisão.`);
  return { title, passage: pnome, intro: "", conclusion: "", avisos, novas, inter, points: out, fora: ficha.fora, minutos: ficha.minutos };
}

const API = { organizar };
if (typeof module !== "undefined") module.exports = API; else window.ORGANIZADOR = API;
})();
