// Keep the original text of each rendered node so switching languages never
// requires reloading the route, replacing the player or resetting the filters.
(() => {
  const key = 'portfolio:language';
  let lang = /^pt(-|$)/i.test(navigator.language) ? 'pt' : 'en';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'en' || saved === 'pt') lang = saved;
  } catch {}
  const labels = {
    "English to Brazilian Portuguese translation for games, animation and music, adapting tone, humor and rhythm so the text reads naturally to Brazilian players and audiences.": "Traduzo jogos, animações e músicas do inglês para o português brasileiro, adaptando o tom, o humor e o ritmo para que o texto soe natural para o público brasileiro.",
    "Lured In is a cozy idle tycoon game about running your own aquarium. Now with your grandpa retiring, it's up to you to take the reigns. Start from a rundown empty building, to a thriving fishing empire!": "Em Lured In, você administra seu próprio aquário em um jogo de gestão tranquilo. Com a aposentadoria do seu avô, chegou a sua vez de assumir o negócio. Comece em um prédio vazio e deteriorado e transforme-o em um próspero império da pesca!",
    "I translate indie games from English into Brazilian Portuguese (PT-BR), review game localization and adapt Vocaloid and indie lyrics.": "Traduzo jogos indie do inglês para o português brasileiro, reviso a localização de jogos e adapto letras de Vocaloid e música indie.",

    'Profile':'Perfil', 'Native':'Nativo', 'Fluent':'Fluente', 'Learning':'Aprendendo',
    'Spanish and German':'Espanhol e alemão', 'Languages':'Idiomas', 'Language':'Idioma',
    'Portfolio':'Portfólio', 'Portfolio categories':'Categorias do portfólio', 'Contact':'Contato',
    'Email':'E-mail', 'About':'Sobre', 'Announcements':'Avisos', 'Music':'Música',
    'Audiovisuals':'Audiovisual', 'Audiovisual projects':'Projetos audiovisuais',
    'Vocaloid & indie lyrics translations':'Traduções de letras de Vocaloid e música indie',
    'Games':'Jogos', 'Steam Games':'Jogos da Steam', 'Game localization portfolio':'Portfólio de localização de jogos',
    'Newest first':'Mais recentes', 'Title: A–Z':'Título: A–Z', 'Most viewed':'Mais vistos',
    'Search projects…':'Buscar projetos…', 'Search projects':'Buscar projetos', 'Sort projects':'Ordenar projetos',
    'Showcases':'Demonstrações', 'Showcase':'Demonstração', 'Uncredited videos made to showcase my work.':'Vídeos sem crédito oficial que mostram meu trabalho.',
    'Songs translated:':'Músicas traduzidas:', ', totaling':', com um total de', 'views.':'visualizações.',
    'total views':'visualizações no total', 'views':'visualizações', 'game':'jogo', 'games':'jogos',
    'song':'música', 'songs':'músicas', 'work':'obra', 'works':'obras',
    'Back to steam games':'Voltar aos jogos da Steam', 'Back to music':'Voltar para música',
    'Back to audiovisuals':'Voltar para audiovisual', '← Back to games':'← Voltar aos jogos',
    'Project details':'Detalhes do projeto', 'View project ↗':'Ver projeto ↗', 'Explore project ↗':'Explorar projeto ↗',
    'Project':'Projeto', 'Untitled project':'Projeto sem título', 'Loading project…':'Carregando projeto…',
    'Project not found':'Projeto não encontrado', 'No projects match your search.':'Nenhum projeto encontrado.',
    'No projects in this category yet.':'Ainda não há projetos nesta categoria.',
    'This collection could not be loaded. Please try again.':'Não foi possível carregar esta coleção. Tente novamente.',
    'This collection is currently unavailable. Return to the category and try loading the projects again.':'Coleção indisponível. Volte à categoria e tente novamente.',
    'This project may have been removed or is not published.':'Este projeto pode ter sido removido ou ainda não foi publicado.',
    'Some projects could not be loaded. Showing the available work.':'Alguns projetos não carregaram. Exibindo os disponíveis.',
    'Try again ↻':'Tentar novamente ↻', 'Showing a previously saved copy while the connection is unavailable.':'Sem conexão. Exibindo uma cópia salva.',
    'Only views from currently available projects are included.':'Somente visualizações dos projetos disponíveis.',
    'Combined views across music and audiovisual projects.':'Soma das visualizações de músicas e obras audiovisuais.',
    'Series':'Série', 'Short film':'Curta-metragem', 'Play video':'Reproduzir vídeo', 'Watch video':'Assistir ao vídeo',
    'Open on YouTube ↗':'Abrir no YouTube ↗', 'Open original video ↗':'Abrir vídeo original ↗', 'Video':'Vídeo',
    'This video is not available yet.':'Este vídeo ainda não está disponível.', 'Episode navigation':'Navegação entre episódios',
    'Episodes':'Episódios', 'Choose an episode':'Escolha um episódio', 'All translations':'Todas as traduções',
    'Selected':'Selecionado', 'No episodes published yet.':'Nenhum episódio publicado.',
    'Next episode':'Próximo episódio', 'Previous episode':'Episódio anterior',
    'This episode is not available.':'Este episódio não está disponível.', 'Start watching':'Começar a assistir',
    'About this series':'Sobre a série', 'Lyrics / Translation':'Letra / Tradução', 'Lyrics and translation':'Letra e tradução',
    'No lyrics available yet.':'Letra ainda indisponível.', 'Failed to load lyrics.':'Não foi possível carregar a letra.',
    'More videos from this channel':'Mais vídeos deste canal', 'YouTube channel':'Canal no YouTube',
    'No description available.':'Descrição indisponível.', 'No description provided.':'Sem descrição.',
    'About the game':'Sobre o jogo', 'Studio':'Estúdio', 'Release':'Lançamento', 'Localization':'Localização',
    'English → PT-BR':'Inglês → PT-BR', 'PT-BR Localization':'Localização para PT-BR',
    'Quality Control (PT-BR)':'Controle de qualidade (PT-BR)', 'Game images':'Imagens do jogo',
    'Previous screenshot':'Imagem anterior', 'Next screenshot':'Próxima imagem', 'View full image':'Ver imagem completa',
    'Game credits':'Créditos do jogo', 'Credits & Proof of Work':'Créditos e comprovação do trabalho',
    'Close credits':'Fechar créditos', 'View on Steam':'Ver na Steam', 'No credits provided yet.':'Créditos ainda não informados.',
    'Credits are currently unavailable.':'Créditos indisponíveis no momento.',
    'Additional game information is temporarily unavailable.':'Informações adicionais do jogo temporariamente indisponíveis.',
    'Opening invitation…':'Abrindo convite…', 'Invitation message':'Mensagem do convite', 'Invitation image':'Imagem do convite',
    'Dismiss invitation message':'Fechar convite', 'This invitation is unavailable. You can still browse the portfolio.':'Convite indisponível. Você ainda pode navegar pelo portfólio.',
    'Portuguese Subtitles':'Legendas em português', 'Localizer, Volunteer':'Localizador voluntário',
    'This video is non-listed, it\'s only here to show my competence on the portfolio for recruiters or any other thing of that nature':'Este vídeo não listado está aqui como amostra do meu trabalho para recrutadores e outros interessados.',
    'Volunteer':'Voluntário', 'Reviewer':'Revisor', 'English · Portuguese Translator':'Tradutor de inglês e português',
    'Brazilian Portuguese translator for indie games':'Tradutor de jogos indie para português brasileiro',
    'English to Brazilian Portuguese translation for games, animation and music.':'Traduzo jogos, animações e músicas do inglês para o português brasileiro.'
  };
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ptMonths = ['jan.','fev.','mar.','abr.','mai.','jun.','jul.','ago.','set.','out.','nov.','dez.'];
  function translate(s) {
    if (Object.hasOwn(labels,s)) return labels[s];
    if (s.endsWith(' ·')) return translate(s.slice(0,-2)) + ' ·';
    if (s.includes(' · ')) return s.split(' · ').map(translate).join(' · ');
    return s.replace(/^Back to /,'Voltar para ').replace(/^More from /,'Mais de ').replace(/^Play /,'Reproduzir ')
      .replace(/^View image /,'Ver imagem ').replace(/^Episode /,'Episódio ')
      .replace(/^(\d+) episodes?$/,(_,n)=>n+' episódio'+(n==='1'?'':'s'))
      .replace(/^(\d+) (games?|songs?|works?)$/,(_,n,k)=>n+' '+labels[k])
      .replace(/^([\d,]+)( total views| views)?$/,(_,n,k)=>n.replaceAll(',','.')+(k?' '+labels[k.trim()]:''))
      .replace(/^([A-Z][a-z]{2}) (?:(\d+), )?(\d{4})$/, (all,m,d,y)=>months.includes(m)?(d?d+' de ':'')+ptMonths[months.indexOf(m)]+' de '+y:all);
  }
  const originals = new WeakMap();
  function localize(node, attr) {
    const value = attr ? node.getAttribute(attr) : node.data;
    if (!value || !value.trim()) return;
    const saved = originals.get(node) || {};
    const previous = saved[attr];
    const source = previous?.output === value ? previous.source : value;
    const output = lang === 'pt' ? source.replace(/\S[\s\S]*\S|\S/, text => translate(text)) : source;
    if (output === value) return;
    saved[attr] = {source,output};
    originals.set(node,saved);
    if (attr) node.setAttribute(attr,output);
    else node.data = output;
  }
  const attrs = ['aria-label','placeholder','title','alt'];
  function visit(node) {
    if (node.nodeType === 3) return localize(node);
    if (node.nodeType !== 1 || node.matches('#about-copy,script,style,svg,iframe,.language-options button,.lyrics-box-scroll:not(.empty),.card-title,.other-video-title,.creator-link,.player-caption,.episode-copy strong')) return;
    for (const attr of attrs) localize(node,attr);
    for (const child of node.childNodes) visit(child);
  }
  const buttons = document.querySelectorAll('[data-language]');
  function apply() {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.language === lang)));
    window.PortfolioSiteSettings?.renderAbout();
    visit(document.body);
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    lang = button.dataset.language;
    try { localStorage.setItem(key,lang); } catch {}
    apply();
  }));
  apply();
  new MutationObserver(records => {
    if (lang !== 'pt') return;
    for (const record of records) {
      if (record.type === 'attributes') localize(record.target,record.attributeName);
      else if (!record.target.closest('#about-copy,svg,.lyrics-box-scroll:not(.empty)')) record.addedNodes.forEach(visit);
    }
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:attrs});
})();
