/* Substitui, fora do Claude, o que o app original pedia a ele: IA e downloads. */
(() => {
  const KEY = "pulpito_iakey";
  const getKey = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
  const setKey = k => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); return getKey() === k; } catch (e) { return false; } };

  function parseJSON(t) {
    t = String(t || "").trim();
    const tries = [t];
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) tries.push(fence[1]);
    for (const [a, b] of [["{", "}"], ["[", "]"]]) {
      const i = t.indexOf(a), j = t.lastIndexOf(b);
      if (i >= 0 && j > i) tries.push(t.slice(i, j + 1));
    }
    for (const x of tries) { try { const v = JSON.parse(x); if (v && typeof v === "object") return v; } catch (e) {} }
    return null;
  }

  // pt: mensagem para o usuário. final: repetir não resolve.
  const fail = (pt, final) => Object.assign(new Error(pt), { pt, final: !!final });

  function explain(A, e) {
    if (e && e.pt) return e;
    if (e instanceof A.APIUserAbortError) return new Error("timeout");
    if (e instanceof A.AuthenticationError || e instanceof A.PermissionDeniedError) return fail("A chave da IA não foi aceita. Confira em Ajustes.", true);
    if (e instanceof A.RateLimitError) return fail("Limite de uso da IA atingido. Espere um pouco e tente de novo.", true);
    if (e instanceof A.BadRequestError && /credit balance/i.test(e.message)) return fail("A conta da chave está sem créditos. Adicione créditos no Console da Anthropic.", true);
    if (e instanceof A.APIConnectionError) return fail("Sem conexão com a IA. Confira a internet.", true);
    if (e instanceof A.APIError) return fail("A IA respondeu com erro" + (e.status ? " " + e.status : "") + ". Tente de novo em instantes.", true);
    return e;
  }

  let sdk = null;
  const client = async key => {
    let A;
    try { A = (await (sdk = sdk || import("./vendor/anthropic.js"))).default; }
    catch (e) { sdk = null; throw fail("Sem conexão com a IA. Confira a internet.", true); }
    // A chave é do próprio usuário e só existe neste aparelho.
    return { A, c: new A({ apiKey: key, dangerouslyAllowBrowser: true }) };
  };

  async function apiJSON(prompt, opts) {
    const { A, c } = await client(getKey());
    let msg;
    try {
      msg = await c.beta.messages.stream({
        model: "claude-opus-5-6",
        max_tokens: 64000,
        output_config: { effort: "medium" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        messages: [{ role: "user", content: prompt }],
      }, { signal: opts && opts.signal }).finalMessage();
    } catch (e) { throw explain(A, e); }
    if (msg.stop_reason === "refusal") throw fail("A IA recusou este pedido. Revise o material e tente de novo.", true);
    if (msg.stop_reason === "max_tokens") throw fail("O material ficou longo demais para a IA. Divida em partes.", true);
    const v = parseJSON(msg.content.filter(b => b.type === "text").map(b => b.text).join(""));
    if (!v) throw fail("A IA respondeu em um formato inesperado. Tente de novo.");
    return v;
  }

  async function testKey(key) {
    const { A, c } = await client(key);
    try { await c.models.retrieve("claude-opus-5-6"); } catch (e) { throw explain(A, e); }
  }

  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const a = document.createElement("textarea");
    a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    a.remove(); return ok;
  }

  // Sem chave: o usuário leva o pedido ao Claude dele e traz a resposta.
  const manualJSON = prompt => new Promise((resolve, reject) => {
    modal(`<h3>Usar o seu Claude</h3>
<p class="mut">1. Copie o pedido pronto.<br>2. Abra o Claude, cole e envie.<br>3. Copie a resposta inteira, volte e cole abaixo.</p>
<div class="col"><button class="btn" id="mcp">Copiar pedido</button><a class="btn g" href="https://claude.ai/new" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">Abrir o Claude</a>
<textarea id="mrs" placeholder="Cole aqui a resposta do Claude" style="min-height:120px"></textarea><p class="mut" id="mer" style="margin:0" role="status"></p>
<button class="btn" id="mok">Usar resposta</button><button class="btn g" id="mno">Cancelar</button></div>
<p class="mut">Para fazer isso com um toque só, conecte uma chave da IA em Ajustes.</p>`, () => {
      const q = s => document.querySelector(s);
      q("#mcp").onclick = async () => {
        if (await copy(prompt)) q("#mcp").textContent = "Pedido copiado ✓";
        else { q("#mrs").value = prompt; q("#mrs").select(); q("#mer").textContent = "Não consegui copiar sozinho. O pedido está no campo: copie, depois apague e cole a resposta."; }
      };
      q("#mok").onclick = () => {
        const t = q("#mrs").value, v = t.trim() === prompt.trim() ? null : parseJSON(t);
        if (!v) { q("#mer").textContent = t.trim() ? "Não reconheci a resposta. Copie a resposta inteira do Claude e cole de novo." : "Cole a resposta do Claude primeiro."; return; }
        closeM(); resolve(v);
      };
      q("#mno").onclick = () => { closeM(); reject(fail("Cancelado. Seu conteúdo foi preservado.", true)); };
    });
  });

  async function saveFile({ filename, data }) {
    const type = filename.endsWith(".json") ? "application/json" : "text/html";
    const file = new File([data], filename, { type });
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return true; }
      catch (e) { if (e && e.name === "AbortError") return false; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  }

  const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  let prompter = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); prompter = e; });

  function installHelp() {
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (prompter) { const p = prompter; prompter = null; p.prompt(); return; }
    const how = ios ? "No Safari, toque em Compartilhar e escolha <b>Adicionar à Tela de Início</b>."
      : /Android/.test(ua) ? "No Chrome, abra o menu ⋮ e escolha <b>Instalar aplicativo</b>."
      : /Chrome|Edg/.test(ua) ? "Clique no ícone de instalar no fim da barra de endereço, ou no menu ⋮ em <b>Transmitir, salvar e compartilhar &gt; Instalar</b>."
      : "No Safari, abra o menu Arquivo e escolha <b>Adicionar ao Dock</b>.";
    modal(`<h3>Instalar o aplicativo</h3><p>${how}</p><button class="btn" onclick="closeM()">Entendi</button>`);
  }

  window.APP = { getKey, setKey, testKey, installed, installHelp };
  window.claude = {
    async use(what) {
      if (what === "sample") return getKey() ? { json: apiJSON } : { json: manualJSON, manual: true };
      if (what === "downloads") return { save: saveFile };
      return null;
    },
  };

  if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
