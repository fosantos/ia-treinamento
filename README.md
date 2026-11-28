# IA no Dia a Dia — Treinamento Hands-on

Treinamento prático de uso de IA no dia a dia, em português, para profissionais
não-técnicos e agnóstico de ferramenta (funciona com Claude, ChatGPT, Gemini,
Meta AI ou o assistente interno da empresa).

Formato: **workshop de 3 horas** em sala (módulos 1, 2, 3 e 6 + início do projeto)
com **lição de casa** (módulos 4 e 5 + entrega do projeto). Também funciona como
trilha autoguiada, sem facilitador.

## Conteúdo

O site é 100% HTML estático dentro de `docs/` (pronto para GitHub Pages):

- `docs/index.html` — visão geral e trilha
- `docs/setup.html` — preparação do ambiente (15 min, sem instalação)
- `docs/como-usar.html` — ritmos de estudo e convenções do material
- `docs/guia-facilitador.html` — cronograma de 3h, logística e dicas de condução
- `docs/modulo-01-fundamentos/` a `docs/modulo-06-responsavel/` — os 6 módulos,
  cada um com objetivos, conceitos, exercício hands-on, gabarito e quiz
- `docs/projeto-final.html` — desafio aplicado a um caso real de trabalho
- `docs/recursos/` — biblioteca de prompts, glossário e perguntas frequentes
- `docs/assets/` — CSS e JS compartilhados (quizzes, progresso local, copiar prompts)

Não há build nem dependências: cada página é um arquivo HTML completo e funciona
até aberto direto do disco (duplo clique).

## Publicar no GitHub Pages

Deploy clássico a partir da pasta `/docs`, sem Actions de deploy:

```bash
# 1. Crie o repositório fosantos/ia-treinamento no GitHub (sem README inicial)
# 2. Nesta pasta:
git init -b main
git add .
git commit -m "Treinamento IA no Dia a Dia"
git remote add origin https://github.com/fosantos/ia-treinamento.git
git push -u origin main
```

```text
3. No GitHub, abra Settings > Pages e selecione:
   Source: Deploy from a branch · Branch: main · Folder: /docs
4. Aguarde a publicação e acesse https://fosantos.github.io/ia-treinamento/
```

## Desenvolvimento local

```bash
# Validar as 15 páginas (mesma checagem do CI)
node .github/workflows/smoke-test.js

# Pré-visualizar: abra docs/index.html no navegador,
# ou sirva a pasta para uma experiência idêntica à publicada:
python3 -m http.server 8080 --directory docs
# abra http://localhost:8080/
```

## Licença

Conteúdo do treinamento sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br)
e código do site sob MIT. Ao republicar ou adaptar, mantenha o crédito ao projeto original.
