# Portal S.A.T.I

Portal web front-end do **S.A.T.I — Sistema de Análise de Tempo de Internação**, desenvolvido em **Vue 3 + TypeScript + Vite + Pinia + Bootstrap 5** para consumo da REST API [`apis-sati`](https://github.com/trabalhos-unifametro/apis-sati).

- **Produção (GitHub Pages):** https://sati.rafaelleonan.com.br
- **API integrada:** https://apissati.rafaelleonan.com.br/api/v1

## Principais tecnologias

- **Vue 3** (`^3.3.4`) + **Vue Router 4** + **Pinia**
- **TypeScript** (`~5.1.6`) + **Vite** (`^4.4.9`)
- **Bootstrap 5** + **ApexCharts** + **jsPDF** + **Axios**

## Variáveis de ambiente

Copie `.env.example` para `.env.local` (ou `.env`) e configure a URL da API:

```bash
cp .env.example .env.local
```

| Variável | Descrição | Padrão em produção |
|---|---|---|
| `VITE_API_BASE_URL` | URL base da `apis-sati` | `https://apissati.rafaelleonan.com.br/api/v1` |
| `VITE_BASE_PATH` | Caminho base do build Vite | `/` |

## Executando localmente

Requisitos: **Node.js >= 18** (recomendado 20+) e **npm**.

```bash
git clone https://github.com/trabalhos-unifametro/portal-sati.git
cd portal-sati
cp .env.example .env.local
npm install
npm run dev
```

Build de produção:

```bash
npm run build-only
```

## Deploy (GitHub Pages)

O workflow [`.github/workflows/deploy-github-pages.yml`](.github/workflows/deploy-github-pages.yml) realiza o build com `VITE_API_BASE_URL` apontando para `https://apissati.rafaelleonan.com.br/api/v1`, gera `CNAME` (`sati.rafaelleonan.com.br`), `.nojekyll` e `404.html` (fallback SPA para `createWebHistory`) e publica via `actions/deploy-pages@v4`.

## Transparência de uso de IA

- **Classificação:** Apoio Parcial de IA (Evolução/Refatoração/Docs)
- **Detalhes:** Telas, fluxos, prototipação no Figma e lógica original desenvolvidos manualmente pelo autor durante a disciplina acadêmica; padronização de variáveis de ambiente, limpeza do cliente HTTP/CORS, workflow de GitHub Pages e documentação revisados com apoio de IA sob supervisão do autor.
