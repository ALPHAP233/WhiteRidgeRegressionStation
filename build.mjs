import { mkdir, writeFile } from 'node:fs/promises';

const output = new URL('./dist/', import.meta.url);
const stationName = '白岭回归站';
const englishName = 'White Ridge Regression Station';

const groups = [
  {
    slug: 'transmit', label: 'TRANSMIT', name: '发射室',
    description: '这里收录白岭回归站发送出去的作品。',
    entries: [
      { slug: 'drawing', label: 'DRAWING', name: '绘画', description: '留给绘画、草图和创作过程的档案。' },
      { slug: 'graphic-design', label: 'GRAPHIC DESIGN', name: '平面设计', description: '留给海报、版式和其他平面设计作品的档案。' },
      { slug: 'photography', label: 'PHOTOGRAPHY WORKS', name: '摄影作品', description: '留给摄影系列和单幅照片的档案。' },
    ],
  },
  {
    slug: 'receiving', label: 'RECEIVING', name: '接收室',
    description: '这里记录白岭回归站从外界收到的信号。',
    entries: [
      { slug: 'books', label: 'BOOKS', name: '书籍', description: '留给读过的书和阅读笔记的档案。' },
      { slug: 'games', label: 'GAMES', name: '游戏', description: '留给玩过的游戏和游玩感想的档案。' },
      { slug: 'tv-works', label: 'TV WORKS', name: '电视作品', description: '留给看过的电视作品和观看感想的档案。' },
    ],
  },
];

const channels = ['home', ...groups.flatMap(group => [group.slug, ...group.entries.map(entry => entry.slug)])];

function navigation(activeSlug, prefix) {
  const navLink = (entry) => `<a href="${prefix}${entry.slug}/index.html" ${entry.slug === activeSlug ? 'aria-current="page"' : ''} lang="en">${entry.label}</a>`;

  return `<nav class="navigation" aria-label="站点导航">
    ${groups.map(group => `<div class="navigation-group">
      ${navLink(group)}
      <ul>${group.entries.map(entry => `<li>${navLink(entry)}</li>`).join('')}</ul>
    </div>`).join('')}
  </nav>`;
}

function frequencyDial(activeSlug) {
  const channel = channels.indexOf(activeSlug ?? 'home');
  const intervalsPerChannel = 16;
  const tickCount = (channels.length - 1) * intervalsPerChannel + 1;
  const ticks = Array.from({ length: tickCount }, (_, index) => {
    if (index % intervalsPerChannel === 0) return '<span class="tuner-tick major"></span>';
    if (index % (intervalsPerChannel / 2) === 0) return '<span class="tuner-tick middle"></span>';
    return '<span class="tuner-tick"></span>';
  }).join('');
  const position = 100 * channel / (channels.length - 1);

  return `<div class="frequency-dial" aria-hidden="true">
    <div class="tuner-scale">${ticks}<span class="tuner-needle" style="left: ${position}%"></span></div>
  </div>`;
}

function layout({ title, description, prefix, activeSlug, isHome = false, content }) {
  return `<!doctype html>
<html lang="zh-CN"${isHome ? ' class="home-page"' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#ffffff">
  <title>${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;650;700&display=swap">
  <link rel="stylesheet" href="${prefix}assets/site.css">
</head>
<body>
  <a href="#main" class="skip-link">跳到正文</a>
  <header class="site-header">
    <div class="station-bar">
      <a href="${prefix}index.html" class="station" ${activeSlug ? '' : 'aria-current="page"'}>
        <span class="station-mark" aria-hidden="true"></span>
        <span class="station-wordmark">
          <span class="station-name">${stationName}</span>
          <span class="station-english" lang="en">White Ridge<br> Regression Station</span>
        </span>
      </a>
      <div class="desktop-navigation">${navigation(activeSlug, prefix)}</div>
      <details class="mobile-navigation">
        <summary>栏目</summary>
        ${navigation(activeSlug, prefix)}
      </details>
    </div>
    ${frequencyDial(activeSlug)}
  </header>
  <script src="${prefix}assets/tuner.js"></script>
  <main class="${isHome ? 'home-main' : 'main'}" id="main" tabindex="-1">${content}</main>
</body>
</html>
`;
}

const home = layout({
  title: `${stationName} · ${englishName}`,
  description: '一座位于白岭的虚构通讯站，用来记录自己的创作与从外界收到的信号。',
  prefix: './',
  isHome: true,
  content: `
    <figure class="ridge-panorama">
      <img src="./assets/white-ridge-panorama.webp" width="1672" height="941" alt="低云下，白岭雪峰环绕着雾气浮动的针叶林。" fetchpriority="high">
    </figure>
    <div class="home-copy">
      <h1 class="home-headline" lang="en">IT’S IN OUR NATURE TO EXPLORE</h1>
      <section class="home-about" id="about" aria-label="关于白岭回归站">
        <p>白岭回归站是一座虚构的山间通讯站，也是我的私人档案馆。这里收录我的绘画、设计与摄影，也记下读过的书、玩过的游戏和看过的电视作品。</p>
      </section>
    </div>
  `,
});

await mkdir(output, { recursive: true });
await writeFile(new URL('index.html', output), home);

for (const group of groups) {
  for (const page of [group, ...group.entries]) {
    const prefix = '../';
    const sectionContent = page.entries
      ? `<ul class="archive-list">${page.entries.map(entry => `<li>
          <a href="${prefix}${entry.slug}/index.html"><span lang="en">${entry.label}</span><span>${entry.name}</span><span class="arrow" aria-hidden="true">↗</span></a>
        </li>`).join('')}</ul>`
      : '<p class="empty-state">暂无记录。</p>';
    const html = layout({
      title: `${page.name} · ${stationName}`,
      description: page.description,
      prefix,
      activeSlug: page.slug,
      content: `
        <header class="section-header">
          <a href="${prefix}index.html" class="section-back"><span aria-hidden="true">←</span> 返回首页</a>
        </header>
        <article class="archive">
          <p class="archive-label" lang="en">${page.label}</p>
          <h1>${page.name}</h1>
          <p class="archive-description">${page.description}</p>
          ${sectionContent}
        </article>
      `,
    });
    const directory = new URL(`${page.slug}/`, output);
    await mkdir(directory, { recursive: true });
    await writeFile(new URL('index.html', directory), html);
  }
}
