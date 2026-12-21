# GenericBR · Guia do projeto

O [portfólio](https://genericbr.github.io/) apresenta traduções e trabalhos de localização em português brasileiro. A interface pública está em inglês e o [painel de edição](https://genericbr.github.io/dashboard.html) está em português.

## Onde fazer cada alteração

| Para mudar | Comece por | Como conferir |
| --- | --- | --- |
| Perfil, links, biografia e cores | Painel de configurações, com padrões em `config.js` e `js/site-settings.js` | Abra a página inicial e `/about/` em uma janela privada. |
| Projetos, etiquetas, imagens e episódios | Painel de edição e `js/admin.js` | Abra o projeto pelo endereço direto e pela categoria. |
| Cartões, filtros, galeria e créditos | `js/app.js` e `style.css` | Compare um jogo, uma música, um curta e uma série. |
| Estrutura, metadados e navegação | `index.html`, `404.html` e `scripts/build.mjs` | Recarregue uma rota interna no site publicado. |
| Editor, estatísticas e configurações | `dashboard.html`, `dashboard.css`, `dashboard-analytics.css` e `dashboard-settings.css` | Verifique login, foco e campos em telas estreitas. |
| Comunicação com o Worker | `js/api.js` | Confira o status e o corpo da resposta na aba Rede do navegador. |
| Catálogo público e sitemap | `scripts/public-catalog.mjs`, `scripts/refresh-catalog.mjs` e `scripts/build.mjs` | Compare `generatedAt` e o endereço do projeto com a publicação. |

## Como os dados chegam ao visitante

1. O painel envia as edições autenticadas ao Cloudflare Worker. A sessão do editor fica em `sessionStorage`. O código do Worker é mantido separadamente deste repositório público.
2. O navegador carrega a interface do GitHub Pages e consulta a API configurada em `CONFIG.api.baseUrl`. As listas usam cache de um minuto. Outras consultas usam cinco minutos por padrão, com prazos próprios para letras e Steam. Em falhas de rede ou erros 5xx, uma cópia pública com menos de 24 horas pode aparecer com aviso.
3. O GitHub Actions coleta jogos, músicas e audiovisuais e gera uma cópia pública em `data/portfolio.json`. O build usa essa cópia para criar páginas estáticas, links, metadados e sitemap em `dist/`. A coleta no Actions não faz commit do JSON atualizado.

Uma edição no painel pode aparecer na interface antes de entrar no catálogo estático. Para comparar, consulte o [catálogo publicado](https://genericbr.github.io/data/portfolio.json) e a [última execução](https://github.com/genericbr/genericbr.github.io/actions/workflows/jekyll-gh-pages.yml).

### Rotas e integrações

| Tela | Fonte pública |
| --- | --- |
| `/games/` e `/game/{id}/` | `/api/games`, `/api/steam/app?appids={id}`, `/api/games/tags?id={id}` e `/api/game/credits?id={id}` |
| `/music/` e `/video/{id}/` | Raiz da API e `/api/music/lyrics?id={id}` |
| `/audiovisuals/` e `/audiovisual/{id}/` | `/api/audiovisuals/playlist`. Uma série contém episódios com endereços próprios. |
| Perfil e avisos | `/api/site/settings` e `/api/banners` |

## Guia visual

A identidade usa DM Sans para leitura e DM Mono para dados curtos. Os valores abaixo são os padrões. As preferências do painel podem alterar o tema público em tempo de execução.

| Uso | Variável pública | Padrão |
| --- | --- | --- |
| Fundo | `--bg` | `#0d0f18` |
| Painel e janela de diálogo | `--surface` | `#161927` |
| Cartão interno | `--card` | `#1c1f30` |
| Texto e informação secundária | `--text`, `--muted` | `#e2e4ef`, `#999fb9` |
| Destaque e foco | `--orange` | `#f78b4a` |

- **Ações.** Use `.button` como base. Reserve o fundo sólido para a ação principal. Para ações relacionadas, agrupe os botões, alinhe ícones e use borda ou fundo translúcido derivado de `--orange`. O painel administrativo usa `--accent` para o mesmo destaque.
- **Créditos.** A ficha do jogo agrupa os créditos e a Steam em `.game-actions`. O botão abre um `dialog` nativo. O X, Esc e o clique no fundo fecham a janela. Esc deve manter o visitante na ficha. Após fechar, o foco volta ao botão.
- **Telas.** Até 560 px, preserve a leitura dos filtros e a área de toque. Até 900 px, a apresentação é compacta. A partir de 901 px, a ficha usa duas colunas e o catálogo ganha espaço. Confira também o limite entre 900 e 901 px.
- **Acessibilidade.** Use controles nativos, rótulos visíveis e foco por teclado. Preserve o comportamento de `prefers-reduced-motion`. Valide o contraste ao alterar as cores no painel.

## Execução e testes

Use Node.js 22, a mesma versão do fluxo de publicação. Execute os comandos na raiz do repositório.

```sh
npm run check
node --test tests/public-catalog.test.mjs
npm run build
npm run preview
```

A prévia em [localhost](http://127.0.0.1:4173/) serve os fontes e pode consultar a API real. O build recria `dist/`. Para atualizar o catálogo local antes do build, execute `node scripts/refresh-catalog.mjs` e confira o diff antes de incluir o JSON em um commit.

Para testar o layout com Chrome instalado e dados simulados, execute em Bash:

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
BROWSER_CHANNEL=chrome LAYOUT_OUTPUT_DIR=qa/layout node scripts/layout-check.cjs
```

O teste usa um servidor temporário e intercepta consultas externas. Cobre 11 rotas em nove tamanhos, a tela de login, a busca, a navegação, os créditos e o foco. Para conferir o painel autenticado, use uma conta autorizada e evite salvar dados de teste na produção.

## Publicação e diagnóstico

O fluxo `.github/workflows/jekyll-gh-pages.yml` roda em push para `main`, por acionamento manual e diariamente às 09h17 UTC (06h17 em Fortaleza). O início pode atrasar. Em push, se a coleta falhar, o fluxo pode usar o JSON versionado. Em execução agendada ou manual, uma falha na coleta interrompe a publicação.

1. Confirme a conta de GitHub e o repositório de destino. Na Cloudflare, confira o perfil do Wrangler e a conta do Worker antes de alterar dados. Mantenha tokens, arquivos de sessão e segredos fora do Git.
2. Ao mudar CSS ou JavaScript, atualize o parâmetro de versão nos HTML que carregam esses arquivos. Rode os testes, examine o diff e publique os fontes.
3. Confirme o commit no Actions, a etapa **Deploy to GitHub Pages** e os arquivos servidos no endereço público. Em caso de regressão, reverta o commit afetado e acompanhe a nova execução. Reverter o site não desfaz edições no KV.

### Exemplo de diagnóstico dos créditos do Lured In

Consulte a [resposta da API](https://portfolio.genericbr-business.workers.dev/api/game/credits?id=4178020) antes de atribuir uma falha ao provedor de imagens.

- **HTTP 502.** No esquema legado do Cloudflare KV, a chave `game_credits_4178020` guarda uma lista JSON. Uma lista vazia é `[]`. Texto vazio causa erro de leitura. Preserve o conteúdo anterior e confirme que a chave está realmente vazia antes de qualquer correção.
- **HTTP 200 sem imagem.** Confira `creditsImage` e a chave de texto `game_credits_image_4178020`. A lista de pessoas e a URL são independentes.
- **HTTP 200 com URL.** Verifique a imagem no navegador. Para os arquivos espelhados, `PortfolioAPI.artwork` associa URLs exatas do Imgur a `images/lured-in/`. Ao trocar uma imagem, atualize a cópia e a associação se quiser mantê-la hospedada no Pages. A imagem dos créditos aparece diretamente no pop-up. Para Lured In, confira se a requisição usa `/images/lured-in/pU1AQWx.png` no próprio GitHub Pages.
