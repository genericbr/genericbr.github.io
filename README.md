# GenericBR

[Guia do projeto, estilo, testes e publicação](PROJETO.md)

Portfólio pessoal de tradução e localização EN → PT-BR para jogos, música e audiovisual.

https://genericbr.github.io/

## Busca e dados públicos

O site publica [sitemap.xml](https://genericbr.github.io/sitemap.xml), [robots.txt](https://genericbr.github.io/robots.txt), [llms.txt](https://genericbr.github.io/llms.txt) e um [catálogo JSON](https://genericbr.github.io/data/portfolio.json). O JSON é uma cópia estática dos projetos e episódios públicos. O campo `generatedAt` indica a data da coleta. As visualizações são de vídeos dos projetos, incluindo showcases, e os totais das séries usam a soma dos episódios públicos.

Robôs podem consultar o JSON em uma única requisição e reutilizá-lo por pelo menos 24 horas. Usem cache, requisições condicionais quando disponíveis e respeitem `Retry-After`. As regras de rastreamento estão no `robots.txt`. O GitHub Pages serve o catálogo diretamente.

O GitHub Actions tenta atualizar o catálogo na publicação e também roda diariamente. `node scripts/refresh-catalog.mjs` atualiza a cópia local com três consultas públicas. `npm run build` gera as páginas a partir da cópia em disco, sem precisar da API. Uma falha na coleta agendada mantém a publicação anterior. Em um push, a publicação pode usar a cópia incluída no repositório se a API estiver indisponível.

No [Google Search Console](https://search.google.com/search-console), adicione a propriedade de prefixo `https://genericbr.github.io/`, confirme a propriedade e envie `sitemap.xml` em **Sitemaps**. O sitemap também é descoberto por meio do `robots.txt`. A inclusão nos resultados depende do Google.
