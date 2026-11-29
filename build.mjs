import { mkdir, writeFile } from 'node:fs/promises';

const output = new URL('./dist/', import.meta.url);
const stationName = '白岭回归站';
const englishName = 'White Ridge Regression Station';
const windowView = {
  src: './assets/white-ridge.webp',
  alt: '白岭的雪山、山谷薄雾和覆雪的针叶林。',
  // Disable this crop when replacing the original image with a landscape photo.
  fromOriginalCabin: true,
};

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

function navigation(activeSlug, prefix, label) {
  const navLink = (entry) => `<a href="${prefix}${entry.slug}/index.html" ${entry.slug === activeSlug ? 'aria-current="page"' : ''} lang="en">${entry.label}</a>`;

  return `<nav class="navigation" aria-label="${label}">
    ${groups.map(group => `<div class="navigation-group">
      ${navLink(group)}
      <ul>${group.entries.map(entry => `<li>${navLink(entry)}</li>`).join('')}</ul>
    </div>`).join('')}
  </nav>`;
}

function layout({ title, description, prefix, activeSlug, isHome = false, content }) {
  return `<!doctype html>
<html lang="zh-CN">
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
<body${isHome ? ' class="cabin-wall"' : ''}>
  <a href="#main" class="skip-link">跳到正文</a>
  <aside class="sidebar">
    <a href="${prefix}index.html" class="station" ${activeSlug ? '' : 'aria-current="page"'}>
      <span class="station-mark" aria-hidden="true"></span>
      <span class="station-wordmark">
        <span class="station-name">${stationName}</span>
        <span class="station-english" lang="en">White Ridge<br>Regression Station</span>
      </span>
    </a>
    <div class="desktop-navigation">${navigation(activeSlug, prefix, '站点导航')}</div>
    <details class="mobile-navigation" ${activeSlug ? 'open' : ''}>
      <summary>栏目</summary>
      ${navigation(activeSlug, prefix, '站点导航')}
    </details>${isHome ? '\n    <a href="#about" class="about-link wall-about-link">关于本站 <span aria-hidden="true">↘</span></a>' : ''}
  </aside>
  <main class="main" id="main" tabindex="-1">${content}</main>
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
    <h1 class="visually-hidden">白岭回归站 · 小屋</h1>
    <div class="cabin-room">
      <figure class="cabin-window">
        <div class="window-opening">
          <img class="window-view${windowView.fromOriginalCabin ? ' window-view--original' : ''}" src="${windowView.src}" alt="${windowView.alt}" fetchpriority="high">
        </div>
      </figure>
      <figure class="cabin-desk">
        <img src="./assets/oak-desk.webp" alt="浅色橡木桌上放着一台平板和一杯咖啡。">
      </figure>
    </div>
    <section class="about" id="about" aria-labelledby="about-title">
      <h2 id="about-title">关于白岭回归站</h2>
      <p>白岭回归站是一座虚构的山间通讯站，也是我的私人档案馆。这里收录我的绘画、设计与摄影，也记下读过的书、玩过的游戏和看过的电视作品。</p>
    </section>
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
        <header class="cabin-header">
          <a href="${prefix}index.html" class="about-link"><span aria-hidden="true">←</span> 返回小屋</a>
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
