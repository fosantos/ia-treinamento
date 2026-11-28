/* Validação do site estático: confere as 15 páginas HTML, a estrutura
   (quizzes, gabaritos, tabelas) e a validade dos links internos e âncoras.
   Roda no CI e localmente: `node .github/workflows/smoke-test.js` */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const DOCS = path.join(ROOT, "docs");
const PAGINAS = {
  "": "docs/index.html",
  "setup": "docs/setup.html",
  "como-usar": "docs/como-usar.html",
  "guia-facilitador": "docs/guia-facilitador.html",
  "modulo-01-fundamentos": "docs/modulo-01-fundamentos/index.html",
  "modulo-02-escrita": "docs/modulo-02-escrita/index.html",
  "modulo-03-pesquisa": "docs/modulo-03-pesquisa/index.html",
  "modulo-04-dados": "docs/modulo-04-dados/index.html",
  "modulo-05-rotinas": "docs/modulo-05-rotinas/index.html",
  "modulo-06-responsavel": "docs/modulo-06-responsavel/index.html",
  "projeto-final": "docs/projeto-final.html",
  "recursos": "docs/recursos/index.html",
  "recursos/biblioteca-prompts": "docs/recursos/biblioteca-prompts.html",
  "recursos/glossario": "docs/recursos/glossario.html",
  "recursos/faq": "docs/recursos/faq.html"
};

let falhas = 0;
function check(cond, msg) {
  if (!cond) { falhas++; console.error("FALHOU: " + msg); }
}

const conta = (html, re) => (html.match(re) || []).length;

/* Nenhum resto de Markdown: o site é 100% HTML. */
function varre(dir, achados) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) varre(p, achados);
    else if (e.name.endsWith(".md")) achados.push(p);
  });
  return achados;
}
check(varre(DOCS, []).length === 0, "nenhum arquivo .md em docs/");
check(fs.existsSync(path.join(DOCS, ".nojekyll")), "docs/.nojekyll existe");

const htmlPorRota = {};
Object.keys(PAGINAS).forEach((rota) => {
  const arq = path.join(ROOT, PAGINAS[rota]);
  check(fs.existsSync(arq), rota + ": arquivo existe");
  if (!fs.existsSync(arq)) return;
  const html = fs.readFileSync(arq, "utf8");
  htmlPorRota[rota] = html;
  const titulo = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  check(titulo.length > 0, rota + ": tem <title>");
  check(conta(html, /<h1[\s>]/g) >= 1, rota + ": tem <h1>");
  check(html.indexOf("#/") === -1, rota + ": sem links hash de SPA");
  check(html.indexOf(".md") === -1, rota + ": sem referências .md");
  check(html.indexOf("```") === -1, rota + ": sem cercas residuais");
  check(conta(html, /<div/g) === conta(html, /<\/div>/g), rota + ": divs equilibradas");
  check(conta(html, /data-rota="/g) === 15, rota + ": navegação com 15 rotas");
  const ehModulo = /^modulo-/.test(rota);
  check(conta(html, /data-tia-quiz/g) === (ehModulo ? 1 : 0), rota + ": quizzes esperados");
  if (ehModulo) {
    check(conta(html, /class="tia-questao"/g) === 3, rota + ": 3 questões");
    check(conta(html, /data-opcao=/g) === 12, rota + ": 12 opções");
  }
  check(conta(html, /data-tia-modulo/g) === (ehModulo || rota === "projeto-final" ? 1 : 0),
    rota + ": botão concluir esperado");
});

/* Links internos: destino existe; âncoras existem no destino. */
const idsPorRota = {};
Object.keys(PAGINAS).forEach((rota) => {
  const html = htmlPorRota[rota] || "";
  const ids = new Set();
  (html.match(/ id="([^"]+)"/g) || []).forEach((m) => ids.add(m.slice(5, -1)));
  idsPorRota[rota] = ids;
});
const rotaPorArq = {};
Object.keys(PAGINAS).forEach((rota) => { rotaPorArq[path.normalize(PAGINAS[rota])] = rota; });

Object.keys(PAGINAS).forEach((rota) => {
  const html = htmlPorRota[rota] || "";
  const base = path.dirname(path.join(ROOT, PAGINAS[rota]));
  (html.match(/(?:href|src)="([^"]+)"/g) || []).forEach((m) => {
    const url = m.slice(m.indexOf('"') + 1, -1);
    if (/^(https?:|mailto:|data:)/i.test(url)) return;
    const hash = url.indexOf("#");
    const caminho = hash === -1 ? url : url.slice(0, hash);
    const ancora = hash === -1 ? "" : url.slice(hash + 1);
    let arqAlvo;
    let rotaAlvo = rota;
    if (caminho === "") {
      arqAlvo = path.join(ROOT, PAGINAS[rota]);
    } else {
      arqAlvo = path.normalize(path.join(base, caminho));
      check(arqAlvo.startsWith(DOCS + path.sep) || arqAlvo === DOCS,
        rota + ": link interno a docs/ (" + url + ")");
      check(fs.existsSync(arqAlvo), rota + ": destino existe (" + url + ")");
      if (!fs.existsSync(arqAlvo)) return;
      const rel = path.relative(ROOT, arqAlvo);
      if (rotaPorArq.hasOwnProperty(rel)) rotaAlvo = rotaPorArq[rel];
      else rotaAlvo = null;
    }
    if (ancora) {
      check(rotaAlvo !== null && idsPorRota[rotaAlvo] && idsPorRota[rotaAlvo].has(ancora),
        rota + ": âncora existe (" + url + ")");
    }
  });
});

/* Contagens globais conhecidas do conteúdo (só dentro de <article>). */
let totalDetails = 0, totalAdmon = 0, totalTabelas = 0, totalChecks = 0, totalDl = 0;
Object.keys(PAGINAS).forEach((rota) => {
  const html = htmlPorRota[rota] || "";
  const artigo = (html.match(/<article[\s\S]*<\/article>/) || [""])[0];
  totalDetails += conta(artigo, /<details>/g);
  totalAdmon += conta(artigo, /class="admonicao /g);
  totalTabelas += conta(artigo, /<table>/g);
  totalChecks += conta(artigo, /task-list-item/g);
  totalDl += conta(artigo, /<dl>/g);
});
check(totalDetails === 6, "6 gabaritos details (achou " + totalDetails + ")");
check(totalAdmon === 5, "5 admonições (achou " + totalAdmon + ")");
check(totalTabelas === 15, "15 tabelas (achou " + totalTabelas + ")");
check(totalChecks >= 40, "40+ checkboxes (achou " + totalChecks + ")");
check(totalDl === 1, "1 lista de definição no glossário (achou " + totalDl + ")");

if (falhas > 0) {
  console.error(falhas + " falha(s).");
  process.exit(1);
}
console.log("OK: 15 páginas HTML válidas, links e âncoras conferidos.");
