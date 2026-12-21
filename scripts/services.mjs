import { site, escapeHtml } from './public-catalog.mjs';

const en = site + '/indie-game-localization/';
const pt = site + '/tradutor-de-jogos/';
const email = 'genericbr.business@gmail.com';

export function servicePages(catalog) {
  const samples = [
    ['games', '4178020', 'Lured In', 'PT-BR quality control', 'controle de qualidade da versão em português brasileiro'],
    ['audiovisuals', 'av_1790241407478_4zy1rh', 'Penguin Midnight', 'short film', 'curta-metragem'],
    ['music', 'PqpCRSOUuIE', 'Signaling · ABM feat. Hatsune Miku & Kasane Teto', 'Vocaloid lyrics', 'letra de música Vocaloid']
  ];
  return [en, pt].map(url => {
    const br = url === pt;
    const t = (english, portuguese) => br ? portuguese : english;
    const heading = t('Brazilian Portuguese translator for indie games', 'Tradutor de jogos indie para português brasileiro');
    const description = t('Dhimitri Rael (GenericBR) translates indie games from English into Brazilian Portuguese. See PT-BR localization credits and contact him about your game.',
      'Dhimitri Rael (GenericBR) traduz jogos indie do inglês para o português brasileiro. Veja créditos de localização em PT-BR e entre em contato para falar do seu jogo.');
    const examples = samples.map(([category,id,label,role,funcao]) => {
      const work = catalog.projects.find(item => item.category === category && item.id === id);
      return work ? '<li><a href="' + escapeHtml(work.url) + '">' + escapeHtml(label) + '</a> · ' + t(role,funcao) + '</li>' : '';
    }).join('');
    const schema = {
      '@context':'https://schema.org', '@type':'Service', url, name:heading, description,
      serviceType:t('English to Brazilian Portuguese game localization','Localização de jogos do inglês para português brasileiro'),
      provider:{'@type':'Person','@id':site+'/#translator',name:'Dhimitri Rael',alternateName:'GenericBR',url:site+'/',email,knowsLanguage:['pt-BR','en']}
    };
    return [url, `<!doctype html>
<html lang="${t('en','pt-BR')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading} | Dhimitri Rael (GenericBR)</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${en}">
<link rel="alternate" hreflang="pt-BR" href="${pt}">
<link rel="alternate" hreflang="x-default" href="${en}">
<meta property="og:title" content="${heading} | GenericBR">
<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
<link rel="stylesheet" href="/style.css?v=20261221-search">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head><body><main class="page"><article class="about-card services">
<nav><a href="/">← GenericBR</a><a href="${br ? en : pt}" lang="${br ? 'en':'pt-BR'}">${t('Português','English')}</a></nav>
<h1>${heading}</h1>
<p>${t('I’m Dhimitri Rael (GenericBR), a native Brazilian Portuguese translator based in Currais Novos, Rio Grande do Norte, Brazil. I help indie developers and studios bring English-language games to Brazilian players.',
'Sou Dhimitri Rael (GenericBR), tradutor e falante nativo de português brasileiro. Moro em Currais Novos, no Rio Grande do Norte. Trabalho com desenvolvedores e estúdios independentes na localização de jogos do inglês para PT-BR.')}</p>
<h2>${t('Dialogue and localization quality control','Diálogos e controle de qualidade')}</h2>
<p>${t('I adapt dialogue to the setting and the way each character speaks. A line that sounds like a joke between friends can sound like a threat between rivals. That context guides my choices in Portuguese.',
'Adapto os diálogos ao universo do jogo e à voz de cada personagem. Uma fala que soa como brincadeira entre amigos pode virar uma ameaça entre rivais. Esse contexto orienta minhas escolhas em português.')}</p>
<p>${t('On Lured In, I worked on quality control for the Brazilian Portuguese version. Open “Credits &amp; Proof of Work” on the project page to see the in-game credit.',
'Em Lured In, trabalhei no controle de qualidade da versão em português brasileiro. Abra “Credits &amp; Proof of Work” na página do projeto para ver meu nome nos créditos do jogo.')}</p>
<h2>${t('Selected work','Trabalhos selecionados')}</h2>
<ul>${examples}</ul>
<p>${t('I also translate audiovisual projects and adapt indie and Vocaloid lyrics line by line. I work in both directions between English and Brazilian Portuguese.',
'Também traduzo obras audiovisuais e adapto letras de músicas indie e Vocaloid verso a verso. Trabalho com inglês e português brasileiro nos dois sentidos.')}</p>
<h2>${t('Tell me about your game','Conte sobre seu jogo')}</h2>
<p>${t('For a quote, send the language pair, approximate word count, a sample of dialogue and your target release date.',
'Para pedir um orçamento, envie os idiomas de origem e destino, uma estimativa de palavras, um trecho de diálogo e a previsão de lançamento.')}</p>
<a class="button button-primary" href="mailto:${email}">${email}</a>
<p class="archive-note">${t('The former Carrd portfolio has been retired. My official portfolio is','O antigo portfólio no Carrd foi desativado. Meu portfólio oficial é')} <a href="/">genericbr.github.io</a>.</p>
</article></main></body></html>`];
  });
}
