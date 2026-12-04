const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageURL = value => /^(\/assets\/|\/uploads\/|https:\/\/)/.test(value || '') ? escapeHTML(value.replace(/^\//, '')) : 'assets/church.jpg';
const dateText = window.FoasContent.dateLabel;
const eventDate = post => post.date ? `<span class="dot"></span><time datetime="${escapeHTML(post.date)}">${dateText(post.date)}</time>` : ''; 
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let content;

function card(post) {
  return `<article class="post-card reveal"><a href="events/${escapeHTML(post.slug)}/index.html"><div class="post-image"><img src="${imageURL(post.image)}" alt="${escapeHTML(post.imageAlt)}" loading="lazy" width="600" height="450">${post.example ? '<span class="example-badge">Example story</span>' : ''}</div><div class="post-meta"><span>${escapeHTML(post.category)}</span>${eventDate(post)}</div><h3>${escapeHTML(post.title)}</h3><p class="excerpt">${escapeHTML(post.excerpt)}</p><span class="read-more">View event <span aria-hidden="true">↗</span></span></a></article>`;
}

function joinSection(site) {
  const contact = site.email ? `<a class="button outline" href="mailto:${escapeHTML(site.email)}?subject=Becoming%20a%20Friend%20of%20All%20Saints">Get in touch <span aria-hidden="true">&nbsp; ↗</span></a>` : (content?.about?.contacts?.length ? '<a class="button outline" href="about/index.html#contact">Contact the Friends ↗</a>' : '<p class="contact-pending">Contact details will be added here soon.</p>');
  return `<section class="join" id="friends"><div class="reveal"><p class="eyebrow">A warm welcome awaits</p><h2>${escapeHTML(site.joinTitle)}</h2><p>${escapeHTML(site.joinText)}</p>${contact}</div></section>`;
}

function home(site, posts) {
  document.body.classList.remove('inner-page');
  document.title = site.name;
  return `<section class="hero"><img class="hero-image" id="hero-image" src="${imageURL(site.heroImage)}" alt="${escapeHTML(site.heroAlt)}" fetchpriority="high" width="2048" height="1065"><div class="hero-content"><h1>${escapeHTML(site.heroTitle)}</h1><p class="hero-subtitle">${escapeHTML(site.heroSubtitle)}</p><div class="hero-actions"><a class="button olive" href="#friends">Become a Friend</a><a class="button outline" href="#story">Discover our story</a></div></div><a class="scroll-cue" href="#welcome">Scroll to explore<span aria-hidden="true"></span></a></section>
  <section class="intro wrap" id="welcome"><div class="reveal"><p class="eyebrow">${escapeHTML(site.welcomeLabel)}</p><h2>${escapeHTML(site.welcomeTitle)}</h2><p class="intro-text">${escapeHTML(site.welcomeText)}</p></div></section>
  <section class="story wrap" id="story"><div class="story-photo reveal"><img src="${imageURL(site.storyImage)}" alt="${escapeHTML(site.storyAlt)}" loading="lazy" width="650" height="800"></div><div class="story-copy reveal"><p class="eyebrow">${escapeHTML(site.storyLabel)}</p><h2>${escapeHTML(site.storyTitle)}</h2><p class="prose">${escapeHTML(site.storyText)}</p><a class="text-link" href="#friends">Find your place <span aria-hidden="true">↗</span></a></div></section>
  ${aboutTeaser(content.about)}
  <section class="journal-section"><div class="wrap"><div class="section-top reveal"><div><p class="eyebrow">Events</p><h2>${escapeHTML(site.journalTitle)}</h2><p class="section-description">${escapeHTML(site.journalText)}</p></div><div class="event-links"><a class="text-link" href="upcoming-events/index.html">Upcoming Events</a><a class="text-link" href="previous-events/index.html">Previous Events</a></div></div><div class="post-grid">${posts.slice(0,3).map(card).join('') || '<p class="empty">More events will be added here soon.</p>'}</div></div></section>${joinSection(site)}`;
}

function eventListing(site, posts, upcoming) {
  document.body.classList.add('inner-page');
  const title = upcoming ? 'Upcoming Events' : 'Previous Events';
  const empty = upcoming ? 'There are no upcoming events listed yet.' : 'Previous events will be added here soon.';
  document.title = `${title} | ${site.name}`;
  return `<section class="journal-heading wrap"><h1>${title}</h1><p class="section-description">${escapeHTML(site.journalText)}</p></section>
    <section class="journal-list wrap" aria-label="${title}">
      ${posts.length ? `<div class="post-grid">${posts.map(card).join('')}</div>` : `<p class="empty">${empty}</p>`}
    </section>${joinSection(site)}`;
}

// A deliberately small, safe text format: headings, paragraphs, quotes and lists.
// Text is escaped first; arbitrary HTML is never inserted from the editor.
function bodyHTML(text) {
  return text.replace(/\r/g,'').split(/\n\s*\n/).map(block => {
    if (block.startsWith('## ')) return `<h2>${escapeHTML(block.slice(3))}</h2>`;
    if (block.startsWith('### ')) return `<h3>${escapeHTML(block.slice(4))}</h3>`;
    if (block.startsWith('> ')) return `<blockquote>${escapeHTML(block.slice(2))}</blockquote>`;
    if (block.split('\n').every(line => line.startsWith('- '))) return `<ul>${block.split('\n').map(line => `<li>${escapeHTML(line.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${escapeHTML(block).replace(/\n/g,'<br>')}</p>`;
  }).join('');
}

function article(site, posts, slug, upcoming) {
  document.body.classList.add('inner-page');
  const post = posts.find(p => p.slug === slug);
  if (!post) {
    document.title = `Event not found | ${site.name}`;
    return '<section class="not-found"><p class="eyebrow">Events</p><h1>This event isn’t here.</h1><p>It may have moved or has not been published yet.</p><a class="button olive" href="previous-events/index.html">Previous Events</a></section>';
  }
  document.title = `${post.title} | ${site.name}`;
  $('meta[name="description"]').content = post.excerpt;
  const listPath = upcoming ? 'upcoming-events/index.html' : 'previous-events/index.html';
  const listTitle = upcoming ? 'Upcoming Events' : 'Previous Events';
  const next = posts[posts.indexOf(post) + 1];
  return `<article><header class="article-header wrap"><a class="eyebrow" href="${listPath}">← ${listTitle}</a><h1>${escapeHTML(post.title)}</h1><div class="post-meta"><span>${escapeHTML(post.category)}</span>${eventDate(post)}</div><p class="excerpt">${escapeHTML(post.excerpt)}</p></header>${post.gallery?.length ? eventGallery(post) : `<div class="wrap"><img class="article-image${upcoming ? ' event-poster' : ''}" src="${imageURL(post.image)}" alt="${escapeHTML(post.imageAlt)}" width="1240" height="520"></div>`}<div class="article-body">${post.example ? '<aside class="article-note">This is an example story to demonstrate events layout. You can replace it with your own content in the website editor.</aside>' : ''}${post.sourceNote ? `<aside class="article-note">${escapeHTML(post.sourceNote)}</aside>` : ''}${bodyHTML(post.body)}<nav class="article-bottom" aria-label="More events"><a href="${listPath}">← ${listTitle}</a>${next ? `<a href="events/${escapeHTML(next.slug)}/index.html">${escapeHTML(next.title)} →</a>` : ''}</nav></div></article>`;
}

function eventGallery(post) {
  const photos = [{image:post.image,imageAlt:post.imageAlt}, ...(post.gallery || [])];
  return `<section class="photo-carousel wrap" aria-label="Event photographs" aria-roledescription="carousel">
    <button class="photo-stage" aria-label="Enlarge photograph"><img src="${imageURL(photos[0].image)}" alt="${escapeHTML(photos[0].imageAlt)}" width="900" height="900"></button>
    <div class="photo-controls"><button data-step="-1" aria-label="Previous photograph">←</button><p class="photo-count" aria-live="polite"></p><button data-step="1" aria-label="Next photograph">→</button></div>
    <div class="photo-thumbnails">${photos.map((p,i)=>`<button data-photo="${i}" aria-label="Show photograph ${i+1}: ${escapeHTML(p.imageAlt)}"><img src="${imageURL(p.image)}" alt="" loading="lazy" width="90" height="90"></button>`).join('')}</div>
    <dialog class="photo-lightbox" aria-label="Enlarged event photograph"><button class="photo-close" aria-label="Close enlarged photograph">Close ×</button><img alt="" width="900" height="900"><div class="photo-controls"><button data-step="-1" aria-label="Previous enlarged photograph">←</button><p class="photo-count" aria-live="polite"></p><button data-step="1" aria-label="Next enlarged photograph">→</button></div></dialog>
  </section>`;
}

function activateCarousels() {
  document.querySelectorAll('.photo-carousel').forEach(carousel => {
    const thumbs = [...carousel.querySelectorAll('[data-photo]')];
    const stage = carousel.querySelector('.photo-stage');
    const dialog = carousel.querySelector('dialog');
    let current = 0;
    function show(index) {
      current = (index + thumbs.length) % thumbs.length;
      const photo = thumbs[current].querySelector('img');
      for (const img of [stage.querySelector('img'),dialog.querySelector('img')]) {
        img.src = photo.src;
        img.alt = thumbs[current].getAttribute('aria-label').replace(/^Show photograph \d+: /,'');
      }
      carousel.querySelectorAll('.photo-count').forEach(el=>el.textContent=`${current+1} / ${thumbs.length}`);
      thumbs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===current)));
    }
    thumbs.forEach((el,i)=>el.addEventListener('click',()=>show(i)));
    carousel.querySelectorAll('[data-step]').forEach(el=>el.addEventListener('click',()=>show(current+Number(el.dataset.step))));
    stage.addEventListener('click',()=>{dialog.showModal();document.body.style.overflow='hidden';});
    dialog.querySelector('.photo-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{document.body.style.overflow='';stage.focus();});
    carousel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));}});
    let touchX;
    for(const el of [stage,dialog.querySelector('img')]) {
      el.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;},{passive:true});
      el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)show(current+(dx<0?1:-1));},{passive:true});
    }
    show(0);
  });
}

function aboutTeaser(about) {
  if (!about) return '';
  return `<section class="about-teaser wrap reveal" id="about"><div><p class="eyebrow">About the Friends</p><h2>The people behind the friendship.</h2><p>${escapeHTML(about.intro)}</p><a class="text-link" href="about/index.html">Meet the Friends <span aria-hidden="true">↗</span></a></div><div class="about-faces" aria-hidden="true">${about.members.slice(0,3).map(m=>`<div class="member-photo ${m.image==='/assets/newsletter/rosemary-towers.jpg'?'pdf-rosemary':''}"><img src="${imageURL(m.image)}" alt="" loading="lazy"></div>`).join('')}</div></section>`;
}

function aboutPage(site, about) {
  document.body.classList.add('inner-page');
  document.title = `About the Friends | ${site.name}`;
  if (!about) return '<section class="not-found"><h1>About the Friends</h1><p>Our introduction will be added soon.</p></section>';
  return `<section class="about-heading wrap"><p class="eyebrow">Friendship. Heritage. Community.</p><h1>${escapeHTML(about.title)}</h1><p class="about-intro">${escapeHTML(about.intro)}</p><p class="about-source">${escapeHTML(about.sourceNote)}</p></section><section class="committee wrap" aria-label="Meet the committee">${about.members.map(m=>`<article class="committee-member reveal"><div class="member-photo ${m.image==='/assets/newsletter/rosemary-towers.jpg'?'pdf-rosemary':''}"><img src="${imageURL(m.image)}" alt="${escapeHTML(m.imageAlt)}" loading="lazy"></div><h2>${escapeHTML(m.name)}</h2><p>${escapeHTML(m.bio)}</p></article>`).join('')}</section><section class="about-contact wrap" id="contact"><p class="eyebrow">To contact us, please email</p><div class="contact-grid">${about.contacts.map(c=>`<div><h2>${escapeHTML(c.name)}</h2><a href="mailto:${escapeHTML(c.email)}">${escapeHTML(c.email)}</a></div>`).join('')}</div></section>${joinSection(site)}`;
}

function activateMotion() {
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    document.body.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {threshold:.08,rootMargin:'0px 0px -35px 0px'});
    reveals.forEach(el => observer.observe(el));
  } else reveals.forEach(el => el.classList.add('visible'));
}

let tick = false;
function scrollEffects() {
  const y = window.scrollY;
  $('#header').classList.toggle('scrolled', y > 55);
  const hero = $('#hero-image');
  if (hero && !reducedMotion.matches && y < window.innerHeight + 100) hero.style.transform = `translate3d(0,${y*.19}px,0)`;
  tick = false;
}
window.addEventListener('scroll', () => { if (!tick) {tick = true;requestAnimationFrame(scrollEffects);} }, {passive:true});
reducedMotion.addEventListener('change', () => {const hero=$('#hero-image');if(hero)hero.style.transform='';document.body.classList.remove('motion-ready');});

const menu = $('#menu');
function closeMenu() {menu.close();$('#menu-button').setAttribute('aria-expanded','false');document.body.style.overflow='';}
$('#menu-button').addEventListener('click', () => {menu.showModal();$('#menu-button').setAttribute('aria-expanded','true');document.body.style.overflow='hidden';});
$('#menu-close').addEventListener('click',closeMenu);
menu.addEventListener('close', () => {$('#menu-button').setAttribute('aria-expanded','false');document.body.style.overflow='';});
menu.addEventListener('click', event => {if (event.target.closest('a')) closeMenu();if(event.target === menu && event.clientX < menu.getBoundingClientRect().left)closeMenu();});

function activateChristmasTheme(path) {
  if (path !== '/events/christmas-extravaganza-2026') return;
  document.body.classList.add('christmas-page');
  const snow = document.createElement('div');
  snow.className = 'christmas-snow';
  snow.setAttribute('aria-hidden', 'true');
  snow.innerHTML = '<span></span>'.repeat(120);
  document.body.append(snow);
  const update = () => snow.classList.toggle('paused', reducedMotion.matches);
  reducedMotion.addEventListener('change', update);
  update();
}

async function start() {
  try {
    content = window.FoasStaticContent;
    const {site} = content;
    const {upcoming, previous} = window.FoasContent.groupEvents(content.posts);
    $('#brand-logo').src = imageURL(site.logo);
    $('#brand-name').textContent = site.name;
    $('.brand').setAttribute('aria-label',`${site.name} home`);
    const path = document.documentElement.dataset.route;
    if (path === '/') {
      $('#main').innerHTML = home(site, [...upcoming, ...previous]);
    } else if (path === '/about') {
      $('#main').innerHTML = aboutPage(site, content.about);
    } else if (path === '/upcoming-events' || path === '/previous-events' || path === '/events') {
      const isUpcoming = path === '/upcoming-events';
      $('#main').innerHTML = eventListing(site, isUpcoming ? upcoming : previous, isUpcoming);
    } else {
      const slug = path.split('/')[2];
      const isUpcoming = upcoming.some(post => post.slug === slug);
      $('#main').innerHTML = article(site, isUpcoming ? upcoming : previous, slug, isUpcoming);
    }
    $('#footer').innerHTML = `<div class="footer-top"><div><a class="footer-name" href="index.html">${escapeHTML(site.name)}</a><p class="footer-tagline">${escapeHTML(site.footerText)}</p></div><nav class="footer-nav" aria-label="Footer"><a href="index.html">Home</a><a href="about/index.html">About the Friends</a><a href="upcoming-events/index.html">Upcoming Events</a><a href="previous-events/index.html">Previous Events</a><a href="index.html#friends">Become a Friend</a></nav></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ${escapeHTML(site.name)}</span></div>`;
    activateChristmasTheme(path);
    activateCarousels();
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      const href = new URL(location.href);
      href.hash = link.getAttribute('href');
      link.href = href.href;
    });
    activateMotion();scrollEffects();
    if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  } catch (error) {
    $('#main').innerHTML = '<div class="error-message"><h1>We’ll be back in a moment.</h1><p>The website content could not be loaded. Please try again.</p><button class="button olive" id="retry">Try again</button></div>';
    $('#retry').addEventListener('click',start);
  }
}
start();
