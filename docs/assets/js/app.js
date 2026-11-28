/* Interatividade das páginas estáticas: quizzes, progresso local e cópia de prompts. */
(function () {
  "use strict";

  var CONCLUIVEIS = [
    "modulo-01-fundamentos", "modulo-02-escrita", "modulo-03-pesquisa",
    "modulo-04-dados", "modulo-05-rotinas", "modulo-06-responsavel",
    "projeto-final"
  ];

  var CHAVE = "tia-progresso-v1";
  var lateral = document.getElementById("lateral");
  var progressoFill = document.getElementById("progresso-fill");
  var progressoTexto = document.getElementById("progresso-texto");

  function lerProgresso() {
    try {
      var v = JSON.parse(window.localStorage.getItem(CHAVE) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }

  function salvarProgresso(lista) {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch (e) { /* navegação privada: segue sem persistir */ }
  }

  function atualizarProgresso() {
    var feitos = lerProgresso().filter(function (r) { return CONCLUIVEIS.indexOf(r) !== -1; });
    var pct = Math.round((feitos.length / CONCLUIVEIS.length) * 100);
    progressoFill.style.width = pct + "%";
    progressoTexto.textContent = feitos.length + " de " + CONCLUIVEIS.length + " concluídos";
    lateral.querySelectorAll("a[data-rota]").forEach(function (a) {
      a.classList.toggle("feito", feitos.indexOf(a.getAttribute("data-rota")) !== -1);
    });
    document.querySelectorAll("[data-tia-modulo]").forEach(function (btn) {
      var done = feitos.indexOf(btn.getAttribute("data-tia-modulo")) !== -1;
      btn.classList.toggle("feito", done);
      btn.textContent = done ? "✓ Concluído — clique para desfazer" : btn.getAttribute("data-rotulo");
    });
  }

  document.querySelectorAll("[data-tia-modulo]").forEach(function (btn) {
    btn.setAttribute("data-rotulo", btn.textContent);
    btn.addEventListener("click", function () {
      var alvo = btn.getAttribute("data-tia-modulo");
      var feitos = lerProgresso();
      var i = feitos.indexOf(alvo);
      if (i === -1) feitos.push(alvo);
      else feitos.splice(i, 1);
      salvarProgresso(feitos);
      atualizarProgresso();
    });
  });

  document.querySelectorAll("[data-tia-quiz]").forEach(function (quiz) {
    quiz.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-opcao]");
      if (!btn) return;
      var questao = btn.closest(".tia-questao");
      var certa = btn.getAttribute("data-correta") === "true";
      questao.querySelectorAll("[data-opcao]").forEach(function (o) {
        o.classList.remove("certa", "errada");
        o.setAttribute("aria-pressed", o === btn ? "true" : "false");
      });
      btn.classList.add(certa ? "certa" : "errada");
      var ret = questao.querySelector(".tia-retorno");
      if (ret) {
        ret.hidden = false;
        ret.classList.toggle("ok", certa);
      }
    });
  });

  document.querySelectorAll("article pre").forEach(function (pre) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copiar";
    btn.textContent = "Copiar";
    btn.addEventListener("click", function () {
      var codigo = pre.querySelector("code");
      var texto = codigo ? codigo.textContent : pre.textContent;
      function ok() {
        btn.textContent = "Copiado!";
        window.setTimeout(function () { btn.textContent = "Copiar"; }, 1500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(ok, function () { btn.textContent = "Não copiou"; });
      } else {
        var area = document.createElement("textarea");
        area.value = texto;
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); ok(); }
        catch (e) { btn.textContent = "Não copiou"; }
        document.body.removeChild(area);
      }
    });
    pre.appendChild(btn);
  });

  var menuBtn = document.querySelector(".menu-btn");
  menuBtn.addEventListener("click", function () {
    var aberto = lateral.classList.toggle("aberta");
    menuBtn.setAttribute("aria-expanded", aberto ? "true" : "false");
  });
  lateral.addEventListener("click", function (ev) {
    if (ev.target.tagName === "A") lateral.classList.remove("aberta");
  });

  atualizarProgresso();
})();
