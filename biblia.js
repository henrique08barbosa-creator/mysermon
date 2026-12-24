/* Bíblia offline: referências em português e texto completo (leitor vindo do SlidesCreator). */
(() => {
const TRADS={liv:'Bíblia Livre',bpm:'Bíblia Portuguesa Mundial',nbv:'Nova Bíblia Viva'},SIGLA={liv:'Livre',bpm:'BPM',nbv:'NBV'};
let BIBS={},BIB=null,trad='bpm';
async function abre(k){const r=await fetch('dados/'+k+'.json.gz');if(!r.ok)throw new Error('biblia '+r.status);const b=await r.arrayBuffer(),u=new Uint8Array(b);
  if(u[0]!=0x1f||u[1]!=0x8b)return JSON.parse(new TextDecoder().decode(u));
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json()}
let carga=null;
// As três ajudam a reconhecer um versículo colado; a escolhida preenche os que faltam.
function carregar(k){const usa=()=>{trad=TRADS[k]?k:'bpm';BIB=BIBS[trad]||Object.values(BIBS)[0]};
  carga=carga||(async()=>{const ks=Object.keys(TRADS),v=await Promise.allSettled(ks.map(abre));ks.forEach((x,i)=>{if(v[i].status=='fulfilled')BIBS[x]=v[i].value});if(!Object.keys(BIBS).length)throw new Error('biblia')})().catch(e=>{carga=null;throw e});
  return carga.then(usa)}
function usarDados(o,k){BIBS=o;trad=k||'bpm';BIB=o[trad]}

// nome | nomes por extenso | abreviações (sem acento). '#' = livro numerado (1, 2 ou 3).
const LIVROS=`Gênesis|genesis|gn,gen
Êxodo|exodo|ex,exo
Levítico|levitico|lv,lev
Números|numeros|nm,num
Deuteronômio|deuteronomio|dt,deut
Josué|josue|js,jos
Juízes|juizes|jz,jui
Rute|rute|rt
1 Samuel|#samuel|sm,sam,sa
2 Samuel|#samuel|sm,sam,sa
1 Reis|#reis|rs,re
2 Reis|#reis|rs,re
1 Crônicas|#cronicas|cr,cron
2 Crônicas|#cronicas|cr,cron
Esdras|esdras|ed,esd
Neemias|neemias|ne,nee
Ester|ester|et,est
Jó||
Salmos|salmos,salmo|sl,sal,sls
Provérbios|proverbios,proverbio|pv,prov,prv
Eclesiastes|eclesiastes|ec,ecl
Cantares|cantico dos canticos,canticos dos canticos,cantares de salomao,cantares,canticos|ct,cant
Isaías|isaias|is,isa
Jeremias|jeremias|jr,jer
Lamentações|lamentacoes de jeremias,lamentacoes|lm,lam
Ezequiel|ezequiel|ez,eze
Daniel|daniel|dn,dan
Oseias|oseias|os
Joel|joel|jl
Amós|amos|am
Obadias|obadias|ob
Jonas|jonas|jn
Miqueias|miqueias|mq,miq
Naum|naum|na
Habacuque|habacuque,habacuc|hc,hab
Sofonias|sofonias|sf
Ageu|ageu|ag
Zacarias|zacarias|zc,zac
Malaquias|malaquias|ml,mal
Mateus|mateus|mt,mat
Marcos|marcos|mc
Lucas|lucas|lc,luc
João|joao|jo
Atos|atos dos apostolos,atos|at
Romanos|romanos|rm,rom
1 Coríntios|#corintios|co,cor
2 Coríntios|#corintios|co,cor
Gálatas|galatas|gl,gal
Efésios|efesios|ef,efe
Filipenses|filipenses|fp,fl,flp
Colossenses|colossenses|cl,col
1 Tessalonicenses|#tessalonicenses|ts,tes,tess
2 Tessalonicenses|#tessalonicenses|ts,tes,tess
1 Timóteo|#timoteo|tm,tim
2 Timóteo|#timoteo|tm,tim
Tito|tito|tt
Filemom|filemom,filemon|fm
Hebreus|hebreus|hb,heb
Tiago|tiago|tg
1 Pedro|#pedro|pe,ped
2 Pedro|#pedro|pe,ped
1 João|#joao|jo
2 João|#joao|jo
3 João|#joao|jo
Judas|judas|jd
Apocalipse|apocalipse|ap,apoc`.split('\n').map(l=>l.split('|'));
const NOME=LIVROS.map(l=>l[0]);

// Tira acento e caixa mantendo o mesmo comprimento, para os índices valerem no texto original.
const fold=s=>s.replace(/[\s\S]/g,c=>(c.normalize('NFD')[0]||c).toLowerCase()[0]);
const vde=(B,b,c,v)=>B?.[b]?.[c-1]?.[v-1]||'';
function vtext(b,c,v){let t=vde(BIB,b,c,v);if(!t&&BIBS)for(const k in BIBS)if(t=vde(BIBS[k],b,c,v))break;return t}
// Tira aspas que ficaram sem par ao recortar o versículo do capítulo.
const arruma=t=>{t=t.replace(/\s+/g,' ').trim();const n=c=>t.split(c).length-1;return n('“')!=n('”')||/^“[^“”]*”$/.test(t)?t.replace(/[“”]/g,''):t};

const PLAIN={},NUMB={};
LIVROS.forEach(([n,cheio,abr],i)=>{[...cheio.split(',').map(x=>[x,1]),...abr.split(',').map(x=>[x,0])].forEach(([a,full])=>{if(!a)return;
  if(cheio[0]=='#'){a=a.replace('#','');(NUMB[a]??={full,ids:{}}).ids[n[0]]=i}else PLAIN[a]={full,id:i}})});
const alt=o=>Object.keys(o).sort((a,b)=>b.length-a.length).join('|').replace(/ /g,'\\s+');
const NPRE='(?:([123])\\s*(?:[ªº°]|[ao](?![a-z]))?\\s*|(i{1,3})\\s+|(primeir|segund|terceir)[ao]\\s+(?:(?:carta|epistola|livro)\\s+)?(?:de\\s+paulo\\s+)?(?:(?:a|aos|de|do|dos|das)\\s+)?)';
const RX_NUMB=`${NPRE}(${alt(NUMB)})(?![a-z])`;
const RX_REF=new RegExp(`(?<![a-z0-9])(?:${RX_NUMB}|(${alt(PLAIN)})(?![a-z]))\\.?\\s*,?\\s*(?:(?:no\\s+)?(?:capitulos?|caps?\\.?)\\s*)?(\\d{1,3})(?!\\d)(?:(\\s*:\\s*|[.]|\\s*,\\s*|\\s*,?\\s*(?:e\\s+|do\\s+|no\\s+)?(?:versiculos?|versos?|vers?\\.?|vv?\\.?)\\s*)(\\d{1,3})(?!\\d)[a-c]?(?![a-z]))?`,'g');
const RX_PROXLIVRO=new RegExp('^'+RX_NUMB);
const RX_UNID=/^\s*(?:%|anos?|dias?|mes(?:es)?|semanas?|horas?|h\b|min|minutos?|segundos?|vezes|pessoas|homens|mulheres|jovens|mil\b|milhoes|milhao|bilhoes|reais|por\s+cento|pontos?|licoes|passos|razoes|motivos|coisas|filhos|km|kg|metros)/;
// Abreviações que também são palavras comuns: só valem com sinais mais fortes.
const AMBIG=new Set('os na am ne ed et at ex is mal sal num dan col cor tim rom gen tes re sa ef ob ag'.split(' '));
const NOMES=new Set('samuel ester rute daniel joel amos jonas mateus marcos lucas joao tiago tito judas pedro josue esdras timoteo zacarias ezequiel jeremias isaias'.split(' '));

function lista(f,pos,b,c,v){ // lê "-18", "a 18", "e 20", ", 22", "; 4:6"… a partir de pos
  const out=[],cur={b,vs:[[c,v]]};out.push(cur);let last=v,alvo=cur;
  for(;;){const r=f.slice(pos);let m=r.match(/^\s*(?:[-–—]|(?:ao|ate|a)\s+(?:o\s+)?)\s*(?:(?:versiculo|v\.?)\s*)?(\d{1,3})(?:\s*[:.]\s*(\d{1,3}))?(?!\d)[a-c]?(?![a-z])/),faixa=!!m;
    if(!m)m=r.match(/^\s*(?:[,;&]|e\s)\s*(\d{1,3})(?:\s*[:.]\s*(\d{1,3}))?(?!\d)[a-c]?(?![a-z])/);
    if(!m)break;const ini=pos+m[0].search(/\d/);if(RX_PROXLIVRO.test(f.slice(ini))||RX_UNID.test(f.slice(pos+m[0].length)))break;
    const n=+m[1],n2=m[2]&&+m[2];
    if(faixa&&n2){if(n<=c||n-c>2||!vtext(b,n,n2))break;for(let k=c,w=last+1;k<=n;k++,w=1)for(;vtext(b,k,w)&&(k<n||w<=n2);w++)alvo.vs.push([k,w]);c=n;last=n2}
    else if(n2){if(!vtext(b,n,n2))break;c=n;last=n2;alvo={b,vs:[[c,last]]};out.push(alvo)}
    else{if(n<=last||!vtext(b,c,n))break;for(let k=faixa?last+1:n;k<=n;k++)alvo.vs.push([c,k]);last=n}
    pos+=m[0].length}
  return{out,pos}}

// Acha as referências de uma linha: [{b,vs:[[cap,vers]…],s,e,cap?,inv?}]
function refs(l){const f=fold(l),o=[];RX_REF.lastIndex=0;let m;
  while(m=RX_REF.exec(f)){const num=m[1]||(m[2]&&m[2].length)||(m[3]&&{p:1,s:2,t:3}[m[3][0]]),nome=(m[4]||m[5]).replace(/\s+/g,' '),c=+m[6],sep=m[7],v=m[8]&&+m[8];
    let end=m.index+m[0].length;const back=()=>{RX_REF.lastIndex=m.index+Math.max(1,m[0].search(/[a-z]/)+1)};
    let info,b;if(m[4]){info=NUMB[nome];b=info.ids[num]}else{info=PLAIN[nome];b=info.id}
    if(b==null){back();continue}
    const ni=f.indexOf(nome.split(' ')[0],m.index),orig=l.slice(ni,ni+nome.length),maiu=orig[0]!=orig[0].toLowerCase();
    let cheio=info.full;if(nome=='jo'&&!m[4]&&/^j[óÓ]/i.test(orig)){b=17;cheio=1}
    const dep=f.slice(end),sozinha=l.trim().length-m[0].length<6||/[(\[]\s*$/.test(l.slice(0,m.index));
    if(v){if(RX_UNID.test(dep)&&!/:/.test(sep)){back();continue}
      if(!cheio&&!m[4]){if(!maiu&&(!/:/.test(sep)||AMBIG.has(nome))){back();continue}
        if(AMBIG.has(nome)&&!/:|v/.test(sep)&&!sozinha&&/^(os|na|am|mal|sal|num|ex|at)$/.test(nome)){back();continue}}
      if(!vtext(b,c,v)){if(!cheio||!/:|v/.test(sep)){back();continue}o.push({b,vs:[[c,v]],s:m.index,e:end,inv:1});continue}
      const r=lista(f,end,b,c,v);r.out.forEach((x,i)=>o.push({...x,s:i?r.pos:m.index,e:r.pos}));RX_REF.lastIndex=r.pos;continue}
    // só o capítulo: "Salmo 23", "Romanos 8"
    if(!maiu||RX_UNID.test(dep)||AMBIG.has(nome)&&!cheio){back();continue}
    if(BIB?.[b]?.length==1&&vtext(b,1,c)){const r=lista(f,end,b,1,c);r.out.forEach(x=>o.push({...x,s:m.index,e:r.pos}));RX_REF.lastIndex=r.pos;continue}
    if(!BIB?.[b]?.[c-1]){back();continue}
    if(NOMES.has(nome)&&!m[4]&&!sozinha&&!/(?:\bem|livro de|ler|leia|leitura:?|texto(?: base)?:?|evangelho de|segundo)\s*$/.test(f.slice(0,m.index))){back();continue}
    o.push({b,vs:BIB[b][c-1].map((_,i)=>[c,i+1]),s:m.index,e:end,cap:1})}
  return o}

function rotulo(b,vs){ // "João 3:16-18,20"
  let o='',c0=0;for(let i=0;i<vs.length;){let j=i;while(j+1<vs.length&&(vs[j+1][0]==vs[j][0]?vs[j+1][1]==vs[j][1]+1:vs[j+1][1]==1&&!vtext(b,vs[j][0],vs[j][1]+1)))j++;
    const[a,v]=vs[i],[z,w]=vs[j];o+=(c0==a?',':(c0?'; ':'')+a+':')+v+(i==j?'':'-'+(z!=a?z+':':'')+w);c0=z;i=j+1}
  return NOME[b]+' '+o}

const palavras=s=>fold(s).match(/[a-z]{2,}/g)||[];
const radical=w=>w.length>5?w.slice(0,5):w,toks=s=>palavras(s).map(radical);
// Quanto um trecho se parece com o versículo (0 a 1), na tradução mais próxima.
function parecido(t,b,vs){const A=toks(t);if(A.length<3)return 0;let best=0;
  Object.values(BIBS).forEach(B=>{const V=vs.flatMap(([c,v])=>toks(vde(B,b,c,v)));if(!V.length)return;const n=new Map();V.forEach(w=>n.set(w,(n.get(w)||0)+1));let k=0;A.forEach(w=>{const q=n.get(w);if(q){k++;n.set(w,q-1)}});best=Math.max(best,2*k/(A.length+V.length))});return best}
// Regra: o texto sai inteiro e literal de uma única tradução, a escolhida; só se ela não trouxer
// algum versículo (ex.: Atos 8:37) usa outra, com o nome certo. Nunca mistura nem adivinha.
function passagem(b,vs){for(const k of [trad,...Object.keys(BIBS).filter(x=>x!=trad)]){const p=vs.map(([c,v])=>vde(BIBS[k],b,c,v));if(p.length&&p.every(Boolean))return{text:arruma(p.join(' ')),version:SIGLA[k]}}return null}
function texto(b,vs){const p=passagem(b,vs);return p?p.text:''}
// "João 3:16" → {ref,text,version}; null se não reconhecer
function buscar(ref){const s=String(ref||''),T=refs(s);if(!T.length||T.some(r=>r.inv))return null;
  const sobra=T.reduceRight((x,r)=>x.slice(0,r.s)+x.slice(r.e),s);if(/\d/.test(sobra))return null;
  const P=T.map(r=>passagem(r.b,r.vs));if(P.some(x=>!x)||new Set(P.map(x=>x.version)).size>1)return null;return{ref:T.map(nome).join('; '),text:P.map(x=>x.text).join(' '),version:P[0].version}}
const nome=r=>(r.cap?NOME[r.b]+' '+r.vs[0][0]:rotulo(r.b,r.vs)).replace(/^Salmos /,'Salmo ');
const API={carregar,usarDados,refs,nome,texto,passagem,todas:(b,vs)=>Object.values(BIBS).map(B=>vs.map(([c,v])=>vde(B,b,c,v)).join(' ')),livro:b=>NOME[b],parecido,buscar,fold,palavras,toks,TRADS,sigla:()=>SIGLA[trad]};
if(typeof module!='undefined')module.exports=API;else window.BIBLIA=API;
})();
