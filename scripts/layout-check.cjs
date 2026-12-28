/* Public layout regression: isolated local browser and fixtures, no production traffic. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { createRequire } = require('node:module');
const root = path.resolve(process.env.LAYOUT_SITE_ROOT || path.resolve(__dirname, '..'));
const { chromium } = process.env.PLAYWRIGHT_PACKAGE_PATH ? createRequire(process.env.PLAYWRIGHT_PACKAGE_PATH)('playwright-core') : require('playwright-core');
const output = process.env.LAYOUT_OUTPUT_DIR;
const songs = Array.from({length:12}, (_, i) => ({id:'song'+i,title:'Music translation '+String(i+1).padStart(2,'0'),url:'https://youtu.be/abcdefghijk',thumbnail:'https://fixtures.test/music.svg',viewCount:100+i,channelTitle:'Independent creator',channelId:i<10?'creator1':'creator2'}));
const api = {
  '/api/site/settings': {profile:{links:{youtube:'https://youtube.com/@fixture',discord:'https://discord.gg/fixture',email:'fixture@example.com'}}},
  '/api/games': [{appId:42,name:'Lured In',cover:'/images/lured-in/uyP399u.png',dev:'Big Boy Games',releaseDate:'2026-06-12',role:'PT-BR Localization'}],
  '/': songs,
  '/api/audiovisuals/playlist': [
    {id:'short',title:'Small worlds',format:'short-film',url:'https://youtu.be/abcdefghijk',cover:'https://fixtures.test/film.svg',description:'A short translated story.',viewCount:200},
    {id:'series',title:'A translated series',format:'series',cover:'https://fixtures.test/series.svg',description:'A connected collection of stories.',episodes:[{id:'ep1',title:'The first chapter',url:'https://youtu.be/abcdefghijk',published:true,viewCount:20},{id:'ep2',title:'The next chapter',url:'https://youtu.be/abcdefghijk',published:true,viewCount:30}]}
  ],
  '/api/banners': [], '/api/music/lyrics': {lyrics:'Translated lyrics\n'.repeat(30)},
  '/api/steam/app': {name:'A small adventure',description:'A local test adventure.',screenshots:[{full:'https://fixtures.test/screen.svg'}]},
  '/api/games/tags': {tags:[]}, '/api/game/credits': {creditsChips:[],creditsImage:'https://i.imgur.com/pU1AQWx.png'}
};
const sizes = [{width:320,height:700},{width:390,height:844},{width:768,height:1024},{width:900,height:900},{width:901,height:900},{width:1024,height:768},{width:1440,height:960},{width:1920,height:1080},{width:844,height:390}];
const routes = ['/','/portfolio','/about','/games','/music','/audiovisuals','/game/42','/video/song0','/audiovisual/short','/audiovisual/series','/audiovisual/series/ep1'];
const measurements = [], failures = [], errors = [];
const check = (value, message) => { if (!value) failures.push(message); };
let browser;
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file = path.resolve(root, '.' + (path.extname(pathname) ? pathname : '/index.html'));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
    res.setHeader('Content-Type',types[path.extname(file)] || 'application/octet-stream');
    res.end(await fs.readFile(file));
  } catch { res.writeHead(404).end(); }
});
(async () => {
  try {
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({headless:true, ...(process.env.BROWSER_CHANNEL ? {channel:process.env.BROWSER_CHANNEL} : {}), timeout:90000});
    const context = await browser.newContext({locale:'en-US',reducedMotion:'reduce'});
    await context.route('**/*', route => {
      const request = route.request(), url = new URL(request.url());
      if (url.origin === base) return route.continue();
      if (url.hostname === 'portfolio.genericbr-business.workers.dev') return route.fulfill({contentType:'application/json',body:JSON.stringify(api[url.pathname] || {})});
      if (request.resourceType() === 'image') return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="100%" height="100%" fill="#304658"/><circle cx="500" cy="150" r="100" fill="#d59364"/></svg>'});
      return route.fulfill({contentType:request.resourceType()==='stylesheet'?'text/css':'text/html',body:''});
    });
    const page = await context.newPage();
    page.on('pageerror',error => errors.push(error.message));
    async function visit(route) {
      await page.goto(base + route,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(() => document.querySelector('#home-total-views').textContent !== '0' && document.querySelector('#home-total-views').textContent !== '—');
      if (/^\/(game|video|audiovisual)\//.test(route)) await page.locator('#detail-title').filter({hasNotText:/Loading/}).waitFor();
    }
    if (output) await fs.mkdir(output,{recursive:true});
    for (const size of sizes) {
      await page.setViewportSize(size);
      let commonWidth;
      for (const route of routes) {
        await visit(route);
        const m = await page.evaluate(() => {
          const view=document.querySelector('.site-view:not([hidden])'), card=view.querySelector('.profile-card,.chooser-card,.about-card,.collection-card,.project-detail-card');
          const page=document.querySelector('.page'), r=card.getBoundingClientRect(), v=view.getBoundingClientRect(), p=page.getBoundingClientRect(), footer=document.querySelector('footer').getBoundingClientRect(), style=getComputedStyle(page);
          const grid=view.querySelector('#collection-grid,.game-detail-layout,.watch-layout,.series-overview');
          return {width:r.width,x:r.x,y:r.y,height:r.height,viewY:v.y,viewHeight:v.height,pageY:p.y,pageHeight:p.height,pageContentWidth:p.width-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),columns:grid?getComputedStyle(grid).gridTemplateColumns.split(' ').length:null,footerY:footer.y,documentHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,viewportWidth:innerWidth,viewportHeight:innerHeight,centerOffsetX:r.x+r.width/2-innerWidth/2,viewCenterOffsetY:v.y+v.height/2-(p.y+p.height/2)};
        });
        if (route === '/game/42') {
          const trigger = page.locator('.proof-trigger');
          check(await trigger.evaluate(el=>el.scrollWidth<=el.clientWidth && el.offsetHeight>=44),'Credits button sizing at '+size.width);
          if (output && [390,1440].includes(size.width)) await page.screenshot({path:path.join(output,'game-'+size.width+'.png'),fullPage:true});
          await trigger.click();
          await page.locator('#proof-dialog[open] img').waitFor();
          assert.equal(await page.locator('#proof-dialog a').count(),0);
          assert.equal(await page.locator('#proof-dialog img').getAttribute('src'),'/images/lured-in/pU1AQWx.png');
          assert.ok(await page.locator('#proof-dialog img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
          await page.keyboard.press('Escape');
          assert.ok(await trigger.evaluate(el=>document.activeElement===el));
        }
        if (route === '/music') {
          assert.equal(await page.locator('#collection-views strong').count(),1);
          assert.equal(await page.locator('.video-views [aria-hidden]').count(),0);
        }
        if (route === '/audiovisuals') {
          assert.equal(await page.locator('#collection-views:visible').textContent(),'250 total views');
          assert.equal(await page.locator('#view-collection .video-views').count(),0);
        }
        if (route.startsWith('/audiovisual/')) {
          const expected = route.endsWith('/short') ? '200 views' : route.endsWith('/ep1') ? '20 views' : '50 total views';
          assert.equal(await page.locator('.watch-views').textContent(),expected);
          assert.doesNotMatch(await page.locator('#detail-container').innerText().then(text => text.replace(expected,'')),/\d+ views/);
        }
        if (route === '/video/song0') {
          assert.equal(await page.locator('.music-detail :is(.detail-stats span:first-child,.other-video-views) > [aria-hidden]').count(),10);
          assert.equal(await page.locator('.creator-link').getAttribute('href'),'https://www.youtube.com/channel/creator1');
          assert.equal(await page.locator('.other-video-card').count(),9);
          assert.equal(await page.locator('.other-video-card[href="/video/song0"]').count(),0);
          await page.locator('.lyrics-box-scroll').waitFor();
          await page.locator('.video-embed iframe').waitFor();
          const panels = await page.locator('.other-videos-grid, .lyrics-container').evaluateAll(nodes =>
            nodes.map(node => {
              node.scrollTop = 48;
              const result = [node.clientHeight, node.scrollTop, node.scrollWidth <= node.clientWidth];
              node.scrollTop = 0;
              return result;
            }));
          assert.equal(panels.length, 2);
          assert.equal(panels[0][0], panels[1][0]);
          assert.ok(panels.every(([,offset,fits]) => offset > 0 && fits));
          assert.ok(await page.locator('.lyrics-header span').isVisible());
        }
        const bg = await page.evaluate(()=> {
          const layer=getComputedStyle(document.body,'::after');
          return layer.position==='fixed' && parseFloat(layer.width)>=document.documentElement.clientWidth && parseFloat(layer.height)>=innerHeight;
        });
        check(bg, 'Incomplete background '+size.width+' '+route);
        commonWidth ??= m.width;
        measurements.push({size,route,...m});
        if (size.width > 900) {
          const limit = route==='/'?470:route==='/portfolio'?570:route==='/about'?680:960;
          check(Math.abs(m.width-Math.min(limit,m.pageContentWidth))<1,`${size.width} ${route}: previous desktop width was not restored (${m.width})`);
          check(m.pageContentWidth>800,`${size.width} ${route}: desktop remains constrained to a compact shell`);
          const columns = ['/music','/audiovisuals'].includes(route)?3:['/games','/game/42','/audiovisual/series','/audiovisual/series/ep1'].includes(route)?2:null;
          if(columns) check(m.columns===columns,`${size.width} ${route}: expected ${columns} desktop columns, got ${m.columns}`);
        } else {
          check(Math.abs(m.width-commonWidth)<1,`${size.width} ${route}: panel width ${m.width} differs from home ${commonWidth}`);
          check(m.width<=430.5,`${size.width} ${route}: mobile/tablet compact layout changed (${m.width})`);
        }
        check(m.scrollWidth<=m.viewportWidth,`${size.width} ${route}: horizontal overflow`);
        check(Math.abs(m.centerOffsetX)<1,`${size.width} ${route}: horizontal center drift ${m.centerOffsetX}`);
        check(m.viewY>=15,`${size.width} ${route}: top is clipped`);
        if (m.documentHeight<=size.height+1) check(Math.abs(m.viewCenterOffsetY)<1,`${size.width} ${route}: short view is not vertically centered (${m.viewCenterOffsetY})`);
        else check(m.footerY>=m.viewY+m.viewHeight-1,`${size.width} ${route}: footer overlaps long content`);
        if (output && [390,1440].includes(size.width) && ['/','/portfolio','/about','/music','/audiovisual/series/ep1'].includes(route)) await page.screenshot({path:path.join(output,`after-${size.width}-${route==='/'?'home':route.slice(1).replaceAll('/','-')}.png`),fullPage:true});
      }
    }
    for (const width of [320,390,1440]) {
      await page.setViewportSize({width,height:844});
      await page.goto(base+'/dashboard.html');
      await page.locator('#login-form').waitFor();
      check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Login overflow '+width);
    }
    await page.setViewportSize({width:390,height:844});
    await visit('/');
    await page.locator('.contact-menu summary').click();
    assert.equal(await page.locator('.contact-menu').evaluate(e=>e.open),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.contact-menu').evaluate(e=>e.open),false);
    await page.locator('.profile-portfolio').focus(); await page.keyboard.press('Enter');
    check(await page.evaluate(()=>document.activeElement===document.getElementById('view-portfolio')),'Keyboard navigation does not focus the new view');
    await page.locator('.category-choice[href="/music"]').click();
    await page.locator('#work-search').fill('NO SUCH ITEM'); assert.equal(await page.locator('#work-empty').isVisible(),true);
    await page.locator('#work-search').fill(''); assert.equal(await page.locator('#collection-grid>a').count(),12);
    await page.locator('#work-sort').selectOption('title'); assert.equal(await page.locator('.card-title').first().textContent(),'Music translation 01');
    await page.locator('.category-tabs a[href="/games"]').click(); assert.equal(await page.locator('[data-category="games"]').getAttribute('aria-current'),'page');
    await page.goBack(); assert.equal(new URL(page.url()).pathname,'/music');
    await visit('/video/song0');
    await page.locator('.other-video-card').first().click();
    assert.equal(new URL(page.url()).pathname,'/video/song1');
    await page.goBack();
    await page.locator('.other-video-card[href="/video/song1"]').waitFor();
    await visit('/game/42'); await page.locator('#gallery-next').click(); assert.equal(await page.locator('#gallery-count').textContent(),'2 / 2');
    await page.locator('[data-gallery-index="0"]').focus(); await page.keyboard.press('Enter'); assert.equal(await page.locator('#gallery-count').textContent(),'1 / 2');
    await visit('/audiovisual/series/ep1'); await page.locator('[data-episode-next]').click(); assert.equal(new URL(page.url()).pathname,'/audiovisual/series/ep2');
    await page.locator('[data-play-video]').focus(); await page.keyboard.press('Enter'); assert.equal(await page.locator('.detail-video iframe').count(),1);
    await visit('/music'); await page.locator('#work-search').focus();
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:cache',{detail:{state:'invalidated'}})));
    await page.waitForTimeout(100);
    check(await page.locator('#work-search').evaluate(e=>e===document.activeElement),'Data refresh stole search focus');
    check(await page.locator('.site-view:not([hidden])').evaluate(e=>getComputedStyle(e).animationName==='none'),'Reduced motion does not disable view animation');
    await page.locator('[data-language=pt]').click();
    assert.equal(await page.locator('#collection-title').textContent(), 'Música');
    await page.reload();
    await page.waitForFunction(() => document.documentElement.lang === 'pt-BR' && document.querySelector('#profile-stats').textContent.includes('12 músicas'));
    assert.ok((await page.locator('#profile-stats').textContent()).includes('1 jogo'));
    await page.locator('[data-language=en]').click();
    assert.equal(await page.locator('#collection-title').textContent(), 'Music');
    assert.deepEqual(errors,[]);
    if (output) await fs.writeFile(path.join(output,'layout-results.json'),JSON.stringify({measurements,failures,errors},null,2));
    assert.deepEqual(failures,[]);
    console.log(`Layout browser regression: PASS (${measurements.length} route/viewport combinations; navigation, focus, contact, search/sort, gallery, episodes, player, refresh and reduced motion).`);
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
