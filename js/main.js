/* ═══════════════════════════════════════════════════════════════
   Portafolio — animaciones y scroll
   GSAP (animaciones) + ScrollTrigger (atadas al scroll) + Lenis (scroll suave)
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const C = window.PORTAFOLIO;

  // Calidad de video (se cambia en el panel). En «hd» se usan las versiones 1080p de los
  // videos que la tienen; en celular la vista previa sigue siendo la liviana para que no se trabe.
  (() => {
    const HD = new Set(window.PORTAFOLIO_HD || []);
    // ?calidad=hd o ?calidad=normal en la dirección permite probar sin guardar
    const calidad = new URLSearchParams(location.search).get('calidad') || C.calidadVideo;
    if (calidad !== 'hd' || !HD.size) return;
    const movil = matchMedia('(max-width: 767px)').matches;
    Object.values(C).forEach((lista) => Array.isArray(lista) && lista.forEach((it) => {
      if (!it || typeof it.video !== 'string') return;
      const b = it.video.replace(/\.mp4$/, '');
      if (!HD.has(b)) return;
      it.video = b + '-hd.mp4';
      if (!movil) it.preview = b + '-hd-preview.mp4';
    }));
  })();
  // Lo que marcaste como oculto en el panel no sale en la página
  Object.keys(C).forEach((k) => { if (Array.isArray(C[k])) C[k] = C[k].filter((x) => !(x && x.oculto)); });
  const { gsap, ScrollTrigger, Lenis } = window;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const movil = matchMedia('(max-width: 700px)').matches; // en celular se aligeran videos y desenfoques
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const muestra = window.flyerMuestra;
  const imgVertical = (f, i) => f.imagen || (muestra ? muestra.vertical(f, i) : '');
  const imgHorizontal = (f, i) => f.imagen || (muestra ? muestra.horizontal(f, i) : '');

  /* ───────── 1. Pintar el contenido desde config.js ───────── */

  document.documentElement.style.setProperty('--accent', C.colores.acento);
  document.documentElement.style.setProperty('--accent2', C.colores.acento2);
  $$('[data-name]').forEach((el) => (el.textContent = C.nombre));
  $$('[data-apellido]').forEach((el) => (el.textContent = C.apellido));
  $$('[data-rol]').forEach((el) => (el.textContent = C.rol));
  $$('[data-ciudad]').forEach((el) => (el.textContent = C.ciudad));
  $$('[data-frase]').forEach((el) => (el.textContent = C.frase));
  $$('[data-sobre]').forEach((el) => (el.textContent = C.sobreMi));
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  $$('[data-wa]').forEach((a) => (a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent('Hola, quiero cotizar un flyer')}`));
  $$('[data-ig]').forEach((a) => (a.href = `https://instagram.com/${C.instagram}`));
  $$('[data-mail]').forEach((a) => (a.href = `mailto:${C.email}`));

  // Números
  $('.stats').innerHTML = C.numeros
    .map((n) => `<div class="stat"><div class="stat__num"><span data-count="${n.valor}">0</span><small>${esc(n.sufijo)}</small></div><div class="stat__txt">${esc(n.texto)}</div></div>`)
    .join('');

  // Flyers flotando en el fondo del inicio
  const FLOTANTES = [[5, 12, -9, 1.5], [80, 9, 8, 0.8], [87, 55, -6, 1.3], [3, 58, 7, 1], [20, 76, -4, 1.7], [66, 74, 5, 1.1]];
  $('.hero__bg').innerHTML = FLOTANTES.map(([x, y, r, s], i) => {
    const src = C.fondoInicio?.length ? C.fondoInicio[i % C.fondoInicio.length] : imgVertical(C.flyersDiscoteca[i % C.flyersDiscoteca.length], i);
    return `<div class="hero__float" style="left:${x}%;top:${y}%;rotate:${r}deg" data-speed="${s}"><img src="${src}" alt=""></div>`;
  }).join('');

  // Carrusel de discotecas
  // Con pocos flyers el arco se ve vacío: se repiten hasta tener al menos 7 tarjetas
  const disco = [];
  while (disco.length < Math.max(7, C.flyersDiscoteca.length)) disco.push(...C.flyersDiscoteca.map((f, i) => ({ f, i })));
  $('.carousel').innerHTML = disco
    .map(({ f, i }) => `<div class="card" data-i="${i}"><img src="${imgVertical(f, i)}" alt="Flyer ${esc(f.titulo)} — ${esc(f.cliente)}" draggable="false"></div>`)
    .join('');

  // Streams
  $('.streams__track').innerHTML = C.flyersStream
    .map((f, i) => `<article class="stream-card" data-cursor="Ver">
      <span class="stream-card__num">${String(i + 1).padStart(2, '0')}</span>
      <div class="stream-card__media"><img src="${f.imagen || imgHorizontal(f, i)}" alt="Flyer de stream ${esc(f.titulo)}" loading="lazy"></div>
      <div class="stream-card__meta"><strong>${esc(f.titulo)}</strong><span>${esc(f.cliente)}</span></div>
    </article>`)
    .join('');
  // Al final del deslizamiento: el botón para ver todos
  $('.streams__track').insertAdjacentHTML('beforeend', `<div class="stream-end">
    <button class="stream-end__btn" data-cursor="Ver todos" aria-label="Ver todos los flyers de stream">
      <small>${C.flyersStream.length} flyers</small>
      <strong>Ver todos<br>los flyers</strong>
      <div class="stream-end__stack">${C.flyersStream.slice(0, 3).map((f, i) => `<img src="${f.imagen || imgHorizontal(f, i)}" alt="" style="transform: rotate(${(i - 1) * 8}deg) translate(${i * 10}px, ${i * 14}px)">`).join('')}</div>
      <span class="arrow">→</span>
    </button>
  </div>`);
  $('.galeria__grid').innerHTML = C.flyersStream
    .map((f, i) => `<button class="galeria__item" data-cursor="Ver"><div class="media"><img src="${f.imagen || imgHorizontal(f, i)}" alt="Flyer de stream ${esc(f.titulo)}" loading="lazy"></div>
      <strong>${esc(f.titulo)}</strong><span>${esc(f.cliente)}</span></button>`)
    .join('');

  // Una pieza puede ser imagen o video: el video se ve en la página en su versión liviana y sin sonido
  const mediaHTML = (d, fallback, cls = '') =>
    d.video
      ? `<video${cls} data-src="${esc(d.preview || d.video)}" muted loop playsinline preload="none"${d.poster ? ` poster="${esc(d.poster)}"` : ''}></video>`
      : `<img${cls} src="${d.imagen || fallback}" alt="" loading="lazy">`;
  // Las que pasan del límite quedan escondidas hasta tocar "Ver todos"
  const limite = C.mostrarAlInicio || 4;
  const extra = (i) => (i >= limite ? ' is-extra' : '');

  // Marcas
  $('.marcas__grid').innerHTML = (C.disenosMarcas || [])
    .map((d, i) => `<button class="marca-card${extra(i)}" data-cursor="Ver" data-i="${i}" aria-label="Ver diseño de ${esc(d.marca)}">
      <span class="marca-card__tag">${esc(d.marca)}</span>
      <div class="marca-card__media">${mediaHTML(d, muestra ? muestra.vertical({ titulo: d.titulo, cliente: d.marca, fecha: 'PROMO' }, i + 4) : '')}</div>
      <div class="marca-card__meta"><strong>${esc(d.titulo)}</strong><span>${esc(d.marca)}</span></div>
    </button>`)
    .join('');

  // Animados
  $('.animados__grid').innerHTML = C.flyersAnimados
    .map((f, i) => {
      const sample = !f.video && !f.imagen;
      return `<div class="anim-card${extra(i)}"><button class="anim-card__inner${sample ? ' is-sample' : ''}" data-cursor="Ver" data-i="${i}" aria-label="Ver ${esc(f.titulo)}">
        ${mediaHTML(f, imgVertical(f, i + 2), sample ? ' class="is-sample"' : '')}<span class="anim-card__badge"><span class="dot"></span>ANIMADO</span>
      </button><div class="anim-card__meta"><strong>${esc(f.titulo)}</strong><span>${[f.cliente, f.fecha].filter(Boolean).map(esc).join(' · ')}</span></div></div>`;
    })
    .join('');

  // Videos con IA: una pantalla grande y la lista debajo
  const ia = C.videosIA || [];
  const iaPoster = (v, i) => v.poster || v.imagen || (muestra ? muestra.horizontal({ titulo: v.titulo, cliente: 'Video con IA', fecha: 'IA' }, i + 3) : '');
  if (!ia.length) $('#ia').remove();
  else $('.ia__list').innerHTML = ia.map((v, i) => `<button class="ia-item${i ? '' : ' on'}" data-i="${i}" aria-label="Ver ${esc(v.titulo)}">
      <div class="ia-item__media">${v.video ? `<video data-src="${esc(v.preview || v.video)}" muted loop playsinline preload="none" poster="${esc(iaPoster(v, i))}"></video>` : `<img src="${iaPoster(v, i)}" alt="" loading="lazy">`}</div>
      <strong>${esc(v.titulo)}</strong><span>${esc(v.detalle || '')}</span></button>`).join('');

  // Reels con IA (verticales): se ven 5 y el resto con "Ver todos"
  const reels = C.reelsIA || [];
  const limiteReels = matchMedia('(max-width: 640px)').matches ? 6 : 5; // filas completas también en celular
  if (!reels.length) $('#ia-reels')?.remove();
  else {
    $('.reels__grid').innerHTML = reels.map((r, i) => `<button class="reel${i >= limiteReels ? ' is-extra' : ''}" data-i="${i}" data-cursor="Ver" aria-label="Ver ${esc(r.titulo)}">
        ${r.video ? `<video data-src="${esc(r.preview || r.video)}" muted loop playsinline preload="none" ${r.poster ? `poster="${esc(r.poster)}"` : ''}></video>` : `<img src="${esc(r.poster || r.imagen || '')}" alt="" loading="lazy">`}
        <span class="reel__play" aria-hidden="true">▶</span>
        <span class="reel__info">${r.detalle ? `<span class="reel__brand">${esc(r.detalle)}</span>` : ''}<strong>${esc(r.titulo)}</strong></span>
      </button>`).join('');
    $('[data-ver-todos="ia-reels"]').dataset.total = reels.length;
    $$('.reel').forEach((b) => b.addEventListener('click', () => {
      const r = reels[+b.dataset.i];
      if (r.video) openViewer(`<video src="${esc(r.video)}" autoplay controls playsinline></video>`);
    }));
  }

  // Miniaturas
  $('.miniaturas__grid').style.setProperty('--cols', Math.min(3, (C.miniaturas || []).length || 1));
  $('.miniaturas__grid').innerHTML = (C.miniaturas || [])
    .map((m, i) => `<button class="mini" data-cursor="Ver" aria-label="Ver miniatura ${esc(m.titulo)}">
      <div class="mini__thumb"><img src="${m.imagen || (muestra ? muestra.horizontal({ titulo: m.titulo, cliente: m.canal, fecha: 'NUEVO VIDEO' }, i + 1) : '')}" alt="Miniatura: ${esc(m.titulo)}" loading="lazy">${m.duracion ? `<span class="mini__time">${esc(m.duracion)}</span>` : ''}<span class="mini__bar"></span></div>
      <div class="mini__info"><span class="mini__avatar">${esc((m.canal || '?').trim()[0].toUpperCase())}</span><div><strong>${esc(m.titulo)}</strong><span>${esc(m.canal)}</span></div></div>
    </button>`)
    .join('');

  // Clientes
  // Cada marca: su logo (si lo tiene) o su nombre. Los logos se igualan por área para que ninguno se vea más grande
  $('.clientes').classList.toggle('clientes--blanco', C.logosEstilo === 'blanco');
  $('.clientes__track').innerHTML = C.clientes.map((c) => {
    const m = typeof c === 'string' ? { nombre: c } : c;
    if (!m.logo) return `<span class="cliente cliente--txt">${esc(m.nombre)}</span><span class="cliente__sep" aria-hidden="true">✦</span>`;
    const r = (m.w || 1) / (m.h || 1);
    const h = Math.min(84, Math.sqrt(6400 / r));
    const tam = `width="${Math.round(h * r)}" height="${Math.round(h)}" style="--w:${Math.round(h * r)}px;--h:${Math.round(h)}px"`;
    // En modo blanco va la versión blanca encima y la de color debajo (aparece al pasar el mouse)
    const blanco = C.logosEstilo === 'blanco' ? `<img class="cliente__blanco" src="${esc(m.logo.replace(/\.webp$/, '-blanco.webp'))}" alt="" ${tam}>` : '';
    return `<span class="cliente" title="${esc(m.nombre)}"><img class="cliente__color" src="${esc(m.logo)}" alt="${esc(m.nombre)}" ${tam}>${blanco}</span><span class="cliente__sep" aria-hidden="true">✦</span>`;
  }).join('');

  // Servicios
  const ICONOS = {
    disco: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="32" y1="2" x2="32" y2="14"/><circle cx="32" cy="36" r="20"/><path d="M12 36h40M32 16v40M16 26h32M16 46h32M24 18c-4 10-4 26 0 36M40 18c4 10 4 26 0 36"/></svg>',
    stream: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><rect x="4" y="10" width="56" height="36" rx="4"/><path d="M27 20l12 8-12 8z"/><path d="M20 56h24M32 46v10"/></svg>',
    anim: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><rect x="16" y="4" width="32" height="56" rx="4"/><path d="M16 14h32M16 50h32"/><path d="M28 24l10 8-10 8z"/><path d="M6 20v24M58 20v24"/></svg>',
    marca: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M8 24l6-14h36l6 14"/><path d="M8 24h48v6a8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0z"/><path d="M12 36v20h40V36"/><path d="M26 56V44h12v12"/></svg>',
    thumb: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><rect x="4" y="12" width="56" height="40" rx="10"/><path d="M27 24l12 8-12 8z"/></svg>',
    pack: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M32 6l26 13-26 13L6 19z"/><path d="M6 32l26 13 26-13"/><path d="M6 45l26 13 26-13"/></svg>',
  };
  $('.servicios__list').insertAdjacentHTML('beforeend', C.servicios
    .map((s, i) => `<article class="servicio"><span class="servicio__num">${String(i + 1).padStart(2, '0')}</span>
      <div class="servicio__icon">${ICONOS[s.icono] || ICONOS.pack}</div><h3>${esc(s.titulo)}</h3><p>${esc(s.texto)}</p></article>`)
    .join(''));

  // FAQ
  $('.faq__list').innerHTML = C.faq
    .map((q) => `<details class="faq__item"><summary>${esc(q.p)}<span class="faq__plus" aria-hidden="true"></span></summary><div class="faq__a"><p>${esc(q.r)}</p></div></details>`)
    .join('');

  /* Si las librerías no cargan (sin internet), la página se ve igual, solo sin animaciones */
  if (!gsap || !ScrollTrigger || !Lenis) {
    $('.loader')?.remove();
    document.documentElement.classList.remove('is-loading');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ───────── 2. Partir textos en letras / palabras ───────── */

  function splitChars(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const wrap = document.createElement('span');
            wrap.className = 'char-wrap';
            [...part].forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'char';
              c.textContent = ch;
              wrap.append(c);
            });
            frag.append(wrap);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
    return $$('.char', el);
  }

  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map((w) => `<span class="word${/discoteca|streamer|flyer|grande|llenarse|evento/i.test(w) ? ' is-accent' : ''}">${esc(w)}</span>`)
      .join(' ');
    return $$('.word', el);
  }

  /* ───────── 3. Scroll suave (Lenis) conectado a ScrollTrigger ───────── */

  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  window.scrollTo(0, 0);

  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.5 });
    })
  );

  /* ───────── 4. Barra superior: se esconde al bajar, aparece al subir, marca la sección ───────── */

  const nav = $('.nav');
  lenis.on('scroll', ({ scroll, direction }) => {
    nav.classList.toggle('is-scrolled', scroll > 40);
    nav.classList.toggle('is-hidden', direction === 1 && scroll > 300);
  });
  const spy = new IntersectionObserver(
    (entries) => entries.forEach(({ target, isIntersecting }) => {
      $$(`.nav__links a[href="#${target.id}"], .menu__links a[href="#${target.id}"]`).forEach((link) =>
        isIntersecting ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'));
    }),
    { rootMargin: '-50% 0px -50% 0px' }
  );
  $$('.nav__links a').forEach((a) => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  // Menú de celular: baja como cortina, bloquea el scroll y se cierra al escoger una sección
  const menu = $('#menu'), boton = $('.nav__toggle');
  const abrirMenu = (abrir) => {
    document.documentElement.classList.toggle('menu-open', abrir);
    boton.setAttribute('aria-expanded', abrir);
    boton.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    menu.inert = !abrir;
    abrir ? lenis.stop() : lenis.start();
  };
  boton.addEventListener('click', () => abrirMenu(!document.documentElement.classList.contains('menu-open')));
  // en captura: el scroll se desbloquea antes de que el enlace empiece a moverlo
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); }, true);
  $('.nav__logo').addEventListener('click', () => abrirMenu(false), true);
  $('.nav .btn').addEventListener('click', () => abrirMenu(false), true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.inert) { abrirMenu(false); boton.focus(); } });
  matchMedia('(min-width: 1181px)').addEventListener('change', (e) => { if (e.matches && !menu.inert) abrirMenu(false); });

  /* ───────── 5. Cursor personalizado ───────── */

  if (!isTouch) {
    const ring = $('.cursor'), dot = $('.cursor-dot'), label = $('.cursor__label');
    const pos = { x: innerWidth / 2, y: innerHeight / 2 }, ringPos = { ...pos };
    addEventListener('pointermove', (e) => { pos.x = e.clientX; pos.y = e.clientY; gsap.set(dot, { x: pos.x, y: pos.y }); });
    gsap.ticker.add(() => {
      const k = 1 - Math.pow(0.82, gsap.ticker.deltaRatio());
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      gsap.set(ring, { x: ringPos.x, y: ringPos.y });
    });
    document.addEventListener('pointerover', (e) => {
      const big = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, summary');
      ring.classList.toggle('is-big', !!big);
      ring.classList.toggle('is-link', !big && !!link);
      label.textContent = big ? big.dataset.cursor : '';
    });
  }

  /* ───────── 6. Botones magnéticos ───────── */

  if (!isTouch) {
    $$('.magnetic').forEach((btn) => {
      const inner = btn.querySelector('span');
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left - gsap.getProperty(btn, 'x') + r.width / 2);
        const dy = e.clientY - (r.top - gsap.getProperty(btn, 'y') + r.height / 2);
        gsap.to(btn, { x: dx * 0.35, y: dy * 0.35, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(inner, { x: dx * 0.15, y: dy * 0.15, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
      });
      btn.addEventListener('pointerleave', () =>
        gsap.to([btn, inner], { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.4)', overwrite: 'auto' })
      );
    });
  }

  /* ───────── 7. Pantalla de carga → entrada del inicio ───────── */

  const heroChars = $$('.hero .split').flatMap(splitChars);
  const floats = $$('.hero__float');
  gsap.set(heroChars, { yPercent: 115 });
  gsap.set(floats, { opacity: 0, scale: 0.6, y: 80 });
  gsap.set(['.hero__kicker', '.hero__sub', '.hero__cue', '.nav'], { opacity: 0, y: 30 });

  function heroIntro() {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to(heroChars, { yPercent: 0, duration: 1.4, stagger: 0.05 }, 0)
      .to(floats, { opacity: 0.55, scale: 1, y: 0, duration: 1.8, stagger: 0.08 }, 0.15)
      .to(['.hero__kicker', '.hero__sub', '.nav', '.hero__cue'], { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, clearProps: 'transform' }, 0.5);
  }

  document.fonts.ready.then(() => {
    const count = { v: 0 };
    // El logo aparece tenue y se va llenando de abajo hacia arriba con el porcentaje; al final da un golpe
    gsap.timeline()
      .from('.loader__logo', { scale: 0.6, opacity: 0, duration: 0.9, ease: 'back.out(1.8)' }, 0)
      .to('.loader__logo-fill', { clipPath: 'inset(0% 0 0 0)', duration: 1.8, ease: 'power2.inOut' }, 0.1)
      .to(count, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => ($('.loader__count span').textContent = Math.round(count.v)) }, 0.1)
      .to('.loader__bar span', { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, 0.1)
      .to('.loader__logo', { scale: 1.12, duration: 0.18, ease: 'power2.out' }, 1.95)
      .to('.loader__logo', { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, 2.13)
      .to('.loader', {
        clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'power4.inOut',
        onStart: heroIntro,
        onComplete: () => {
          $('.loader').remove();
          document.documentElement.classList.remove('is-loading');
          lenis.start();
          ScrollTrigger.refresh();
        },
      }, 2.6);
  });

  /* ───────── 8. Inicio al hacer scroll: el título se aleja, los flyers flotan a distinta velocidad ───────── */

  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__content', { yPercent: 35, scale: 0.86, opacity: 0, ease: 'none' }, 0)
    .to('.hero__glow', movil ? { opacity: 0, ease: 'none' } : { scale: 1.6, opacity: 0, ease: 'none' }, 0)
    // en celular los flyers solo suben, todos en una misma animación: es lo más barato para el teléfono
    .to(movil ? floats : [], { y: (i, f) => -70 * f.dataset.speed, ease: 'none', force3D: true, immediateRender: false }, 0);
  if (!movil) floats.forEach((f) => {
    gsap.to(f, { yPercent: -120 * f.dataset.speed, rotate: `+=${f.dataset.speed * 10}`, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  // …y se inclinan con el mouse
  if (!isTouch) {
    const movers = floats.map((f) => ({ x: gsap.quickTo(f, 'x', { duration: 1.2, ease: 'power3.out' }), y: gsap.quickTo(f, 'y', { duration: 1.2, ease: 'power3.out' }), s: +f.dataset.speed }));
    $('.hero').addEventListener('pointermove', (e) => {
      const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
      movers.forEach((m) => { m.x(-mx * 60 * m.s); m.y(-my * 60 * m.s); });
    });
  }

  /* ───────── 9. Filas de texto infinitas que aceleran (y cambian de sentido) con el scroll ───────── */

  const loops = [];
  function infiniteRow(track, dir, duration) {
    const unit = track.innerHTML;
    while (track.scrollWidth < innerWidth * 1.2) track.insertAdjacentHTML('beforeend', unit);
    track.innerHTML += track.innerHTML;
    const tween = gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration, ease: 'none', repeat: -1 });
    tween.totalTime(duration * 500); // margen para poder ir hacia atrás
    loops.push(tween);
    new IntersectionObserver(([e]) => tween.paused(!e.isIntersecting), { rootMargin: '100px' }).observe(track.parentElement);
  }
  $$('.marquee__row').forEach((row) => infiniteRow($('.marquee__track', row), +row.dataset.dir, 28));
  infiniteRow($('.clientes__track'), -1, 32);

  let lastDir = 1;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const v = self.getVelocity();
      if (movil) return; // en celular van a velocidad constante
      if (self.direction) lastDir = self.direction;
      const speed = (1 + Math.min(Math.abs(v) / 220, 7)) * lastDir;
      loops.forEach((t) => gsap.to(t, { timeScale: speed, duration: 0.2, overwrite: true, onComplete: () => gsap.to(t, { timeScale: lastDir, duration: 1, overwrite: true }) }));
    },
  });

  /* ───────── 10. Títulos de sección: las letras suben al aparecer ───────── */

  $$('.split-chars').forEach((title) => {
    const chars = splitChars(title);
    gsap.from(chars, {
      yPercent: 115, rotate: 8, duration: 1.1, ease: 'expo.out', stagger: 0.025,
      scrollTrigger: { trigger: title, start: 'top 85%' },
    });
  });
  $$('.eyebrow').forEach((el) => gsap.from(el, { opacity: 0, x: -30, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  /* ───────── 11. Sobre mí: las palabras se encienden mientras bajas ───────── */

  const words = splitWords($('.reveal-words'));
  gsap.to(words, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.reveal-words', start: 'top 80%', end: 'bottom 50%', scrub: true },
  });
  $$('[data-count]').forEach((el) => {
    const obj = { v: 0 };
    gsap.to(obj, {
      v: +el.dataset.count, duration: 2, ease: 'power3.out',
      onUpdate: () => (el.textContent = Math.round(obj.v)),
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });
  gsap.from('.stat', { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });

  /* ───────── 12. Carrusel 3D de discotecas ───────── */

  (function carousel() {
    const reel = $('.carousel');
    const cards = $$('.card', reel);
    const n = cards.length;
    const ambient = $('.disco__ambient');
    const capT = $('.carousel__caption strong'), capS = $('.carousel__caption span');
    const state = { phase: 0 };
    const mod = (x) => ((x % n) + n) % n;
    const small = () => innerWidth <= 760;
    let active = -1, tween = null, lastManual = 0, paused = new Set(), drag = null, suppressClick = 0;
    reel.dataset.cursor = 'Arrastra';

    function render() {
      const H = small() ? Math.min(380, innerHeight * 0.48) : Math.min(560, innerHeight * 0.62);
      const W = H * 0.706;
      reel.style.perspective = (small() ? 900 : 1300) + 'px';
      cards.forEach((card, i) => {
        let d = mod(i - state.phase);
        if (d > n / 2) d -= n;
        const a = Math.abs(d), s = Math.sign(d);
        const spread = small() ? 0.6 : 0.8;
        const x = s * (a <= 1 ? a * W * spread : W * spread + (a - 1) * W * spread * 0.62);
        const z = -Math.pow(a, 1.4) * (small() ? 120 : 180);
        const rot = -s * Math.min(a * 32, 62);
        card.style.width = W + 'px';
        card.style.transform = `translate(-50%,-50%) translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg)`;
        card.style.opacity = Math.max(0, Math.min(1, (3.2 - a) * 1.4));
        card.style.filter = `brightness(${Math.max(0.35, 1 - a * 0.28)})${movil ? '' : ` blur(${Math.max(0, a - 0.55) * 1.6}px)`}`;
        card.style.zIndex = Math.round(100 - a * 10);
      });
      const now = mod(Math.round(state.phase));
      if (now !== active) {
        active = now;
        cards.forEach((c, i) => c.classList.toggle('is-active', i === active));
        const f = C.flyersDiscoteca[+cards[active].dataset.i];
        capT.textContent = f.titulo;
        capS.textContent = [f.cliente, f.fecha].filter(Boolean).join(' · ');
        ambient.style.backgroundImage = `url("${cards[active].querySelector('img').src}")`;
      }
    }

    function go(index) {
      lastManual = performance.now();
      let dist = mod(index) - mod(Math.round(state.phase));
      if (dist > n / 2) dist -= n;
      if (dist < -n / 2) dist += n;
      tween?.kill();
      tween = gsap.to(state, { phase: Math.round(state.phase) + dist, duration: 0.8, ease: 'power3.out', onUpdate: render, onComplete: () => (tween = null) });
    }

    // Avanza solo, se pausa con el mouse encima, al arrastrar o fuera de pantalla
    gsap.ticker.add((t, dt) => {
      if (paused.size || tween || drag || performance.now() - lastManual < 2500) return;
      state.phase += dt * 0.00028;
      render();
    });
    reel.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && paused.add('hover'));
    reel.addEventListener('pointerleave', () => paused.delete('hover'));
    new IntersectionObserver(([e]) => (e.isIntersecting ? paused.delete('off') : paused.add('off'))).observe(reel);

    // Arrastrar
    reel.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      tween?.kill(); tween = null;
      drag = { x: e.clientX, y: e.clientY, phase: state.phase, on: false, id: e.pointerId };
    });
    addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        if (Math.abs(dx) < 8) return;
        drag.on = true; reel.classList.add('is-dragging');
      }
      state.phase = drag.phase - dx / (small() ? 160 : 260);
      render();
    });
    const end = () => {
      if (!drag) return;
      if (drag.on) { suppressClick = performance.now() + 400; go(Math.round(state.phase)); }
      drag = null; reel.classList.remove('is-dragging');
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);

    // Clic: si es la del centro se abre en grande, si no, se trae al centro
    cards.forEach((card, i) => card.addEventListener('click', () => {
      if (performance.now() < suppressClick) return;
      if (i === active) openViewer(`<img src="${card.querySelector('img').src}" alt="">`);
      else go(i);
    }));
    $$('.arrow').forEach((b) => b.addEventListener('click', () => go(active + +b.dataset.dir)));
    reel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(active + 1);
      if (e.key === 'ArrowLeft') go(active - 1);
    });
    addEventListener('resize', render);
    render();

    // Entrada: el carrusel se abre como abanico al llegar
    gsap.from(reel, { opacity: 0, y: 140, scale: 0.85, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: reel, start: 'top 85%' } });
  })();

  /* ───────── 13. Streams: bajas y la galería se mueve de lado ───────── */

  (function streams() {
    const track = $('.streams__track');
    const distance = () => Math.max(0, track.scrollWidth - innerWidth);
    const horizontal = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: '.streams', start: 'top top', end: () => '+=' + distance(),
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: (s) => gsap.set('.streams__progress span', { scaleX: s.progress }),
      },
    });
    $$('.stream-card').forEach((card) => {
      const img = $('img', card);
      if (!movil) gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: horizontal, start: 'left right', end: 'right left', scrub: true } });
      if (!movil) gsap.from(card, { rotate: 4, y: 60, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: horizontal, start: 'left 105%', end: 'left 60%', scrub: true } });
      card.addEventListener('click', () => openViewer(`<img src="${img.src}" alt="">`));
    });
    // Las imágenes se cargan todas al acercarse, para que ninguna salga en negro al deslizar
    const cerca = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      $$('img', track).forEach((i) => (i.loading = 'eager'));
      cerca.disconnect();
    }, { rootMargin: '1200px 0px' });
    cerca.observe($('.streams'));
    // Si el ancho de la fila cambia, se recalcula el recorrido para llegar siempre hasta el final
    let anchoFila = track.offsetWidth;
    new ResizeObserver(() => {
      if (Math.abs(track.offsetWidth - anchoFila) < 2) return;
      anchoFila = track.offsetWidth;
      ScrollTrigger.refresh();
    }).observe(track);
    // La tarjeta final entra girando un poco más fuerte, como cierre
    const end = $('.stream-end');
    gsap.from(end, { rotate: 8, y: 90, scale: 0.85, opacity: 0, ease: 'none', scrollTrigger: { trigger: end, containerAnimation: horizontal, start: 'left 105%', end: 'left 80%', scrub: true } });

    // Galería completa
    const galeria = $('.galeria');
    $('.stream-end__btn').addEventListener('click', () => {
      galeria.showModal();
      galeria.scrollTop = 0;
      lenis.stop();
      gsap.fromTo($$('.galeria__item', galeria), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.04, clearProps: 'transform,opacity' });
    });
    $('.galeria__close').addEventListener('click', () => galeria.close());
    galeria.addEventListener('close', () => lenis.start());
    $$('.galeria__item', galeria).forEach((it) => it.addEventListener('click', () => openViewer(`<img src="${$('img', it).src}" alt="">`)));
  })();

  /* ───────── 13b. Marcas: llegan apiladas en el centro y se reparten a su lugar mientras bajas ───────── */

  (function marcas() {
    const grid = $('.marcas__grid');
    const all = $$('.marca-card', grid);
    const cards = all.filter((c) => !c.classList.contains('is-extra'));
    if (!cards.length) return;
    // Se mide con offsetLeft/Top (sin las transformaciones) para que el cálculo no dependa de la animación
    const offset = (card) => ({
      x: grid.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2),
      y: grid.clientHeight / 2 - (card.offsetTop + card.offsetHeight / 2),
    });
    const tilts = cards.map((_, i) => (i % 2 ? 1 : -1) * (6 + (i * 7) % 12));
    gsap.timeline({
      scrollTrigger: { trigger: grid, start: 'top 85%', end: 'center 55%', scrub: 1, invalidateOnRefresh: true },
    }).fromTo(cards, {
      x: (i, el) => offset(el).x,
      y: (i, el) => offset(el).y,
      rotate: (i) => tilts[i],
      scale: 0.72,
    }, { x: 0, y: 0, rotate: 0, scale: 1, ease: 'power2.out', stagger: 0.04 });
    all.forEach((card) => card.addEventListener('click', () => openViewer(fullMedia(C.disenosMarcas[+card.dataset.i], card))));
  })();

  /* ───────── 13d. "Ver todos": despliega el resto con una entrada escalonada; "Ver menos" las vuelve a esconder ───────── */

  $$('[data-ver-todos]').forEach((btn) => {
    const seccion = $('#' + btn.dataset.verTodos);
    const extras = $$('.is-extra', seccion);
    if (!extras.length) { btn.parentElement.hidden = true; return; }
    const label = $('span', btn);
    const total = `Ver todos (${btn.dataset.total || extras.length + limite})`;
    label.textContent = total;
    let abierto = false;
    btn.addEventListener('click', () => {
      abierto = !abierto;
      if (abierto) {
        extras.forEach((el) => el.classList.remove('is-extra'));
        gsap.fromTo(extras, { opacity: 0, y: 80, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'expo.out', stagger: 0.06, clearProps: 'transform,opacity' });
        label.textContent = 'Ver menos';
      } else {
        extras.forEach((el) => el.classList.add('is-extra'));
        label.textContent = total;
        lenis.scrollTo(seccion, { duration: 1.2 });
      }
      ScrollTrigger.refresh();
    });
  });

  /* ───────── 13e. Videos con IA: la pantalla crece y se endereza como un cine; abajo se escoge el video ───────── */

  (function videosIA() {
    if (!$('#ia') || !C.videosIA?.length) return;
    const lista = C.videosIA;
    const media = $('.ia__media');
    const rail = $('.ia__list');
    let actualIA = 0;
    // Desvanecer los bordes solo cuando hay más videos de ese lado
    const bordes = () => {
      rail.classList.toggle('hay-izq', rail.scrollLeft > 4);
      rail.classList.toggle('hay-der', rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 4);
    };
    rail.addEventListener('scroll', bordes, { passive: true });
    addEventListener('resize', bordes);
    function mostrar(i, animar) {
      actualIA = i;
      const v = lista[i];
      const poster = v.poster || v.imagen || $('.ia-item[data-i="' + i + '"] img')?.src || '';
      media.innerHTML = v.video
        ? `${matchMedia('(max-width: 700px)').matches ? '' : `<video class="ia__blur" src="${esc(v.preview || v.video)}" muted loop playsinline autoplay></video>`}<video src="${esc(v.preview || v.video)}" muted loop playsinline autoplay ${poster ? `poster="${esc(poster)}"` : ''}></video>`
        : `<img class="ia__blur" src="${poster}" alt=""><img src="${poster}" alt="">`;
      $('.ia__title').textContent = v.titulo || '';
      $('.ia__detail').textContent = v.detalle || '';
      $('.ia__sound').style.display = v.video ? '' : 'none';
      $$('.ia-item').forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
      // La lista se desplaza sola para dejar el video elegido en el centro
      const item = $('.ia-item[data-i="' + i + '"]');
      if (item) rail.scrollTo({ left: item.offsetLeft - (rail.clientWidth - item.offsetWidth) / 2, behavior: animar ? 'smooth' : 'auto' });
      $('.ia__nav--prev').disabled = i === 0;
      $('.ia__nav--next').disabled = i === lista.length - 1;
      if (animar) gsap.fromTo(media, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out' });
    }
    mostrar(0);
    $$('.ia-item').forEach((b) => b.addEventListener('click', () => mostrar(+b.dataset.i, true)));
    $('.ia__nav--prev').addEventListener('click', () => actualIA > 0 && mostrar(actualIA - 1, true));
    $('.ia__nav--next').addEventListener('click', () => actualIA < lista.length - 1 && mostrar(actualIA + 1, true));
    bordes();
    $('.ia__sound').addEventListener('click', () => {
      const v = lista[actualIA];
      if (v.video) openViewer(`<video src="${esc(v.video)}" autoplay controls playsinline></video>`);
    });
    // La pantalla llega pequeña e inclinada y se abre mientras bajas
    gsap.fromTo('.ia__screen', { scale: 0.72, rotateX: 18, borderRadius: 60, transformPerspective: 1200 }, { scale: 1, rotateX: 0, borderRadius: 28, ease: 'none', scrollTrigger: { trigger: '.ia__stage', start: 'top 95%', end: 'top 20%', scrub: 1 } });
    gsap.from('.ia-item', { y: 60, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.ia__list', start: 'top 95%', toggleActions: 'play none none none' }, clearProps: 'transform' });
    // Solo corre mientras se ve
    new IntersectionObserver(([e]) => $$('video', media).forEach((v) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()))).observe(media);
  })();

  /* ───────── 13f. Reels con IA: suben en abanico, como cartas que se reparten ───────── */

  if ($('.reels__grid')) {
    const visibles = $$('.reel:not(.is-extra)');
    gsap.from(visibles, {
      y: 140, rotate: (i) => (i - (visibles.length - 1) / 2) * 5, scale: 0.88, opacity: 0,
      transformOrigin: '50% 100%', duration: 1.3, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: '.reels__grid', start: 'top 88%', toggleActions: 'play none none none' }, clearProps: 'transform,opacity',
    });
    gsap.from('.reels__title', { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.reels__head', start: 'top 90%' } });
  }

  /* ───────── 13c. Miniaturas: el muro llega inclinado en 3D y se endereza mientras bajas ───────── */

  (function miniaturas() {
    const grid = $('.miniaturas__grid');
    const items = $$('.mini', grid);
    if (!items.length) return;
    // en celular es una fila que se desliza con el dedo: no se inclina
    if (!matchMedia('(max-width: 560px)').matches) gsap.fromTo(grid,
      { rotateX: 38, rotateZ: -7, scale: 0.86, yPercent: 6 },
      { rotateX: 0, rotateZ: 0, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.miniaturas__stage', start: 'top 95%', end: 'top 25%', scrub: 1 } });
    gsap.from(items, { opacity: 0, y: 60, duration: 1, ease: 'expo.out', stagger: { each: 0.07, from: 'center' }, scrollTrigger: { trigger: grid, start: 'top 85%' } });
    items.forEach((it) => it.addEventListener('click', () => openViewer(`<img src="${$('img', it).src}" alt="">`)));
  })();

  /* ───────── 14. Animados: se destapan de abajo hacia arriba, se inclinan con el mouse ───────── */

  (function animados() {
    const inners = $$('.anim-card__inner');
    gsap.from($$('.anim-card:not(.is-extra) .anim-card__inner'), {
      clipPath: 'inset(100% 0% 0% 0% round 14px)', y: 100, duration: 1.4, ease: 'expo.out', stagger: 0.12,
      scrollTrigger: { trigger: '.animados__grid', start: 'top 80%' },
    });

    // Los videos solo cargan y se reproducen cuando se ven
    const io = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    }), movil ? { threshold: 0.4 } : { rootMargin: '200px 0px' });
    // en celular solo se mueven los que se ven, y la lista de Videos IA se queda con su portada
    $$('video[data-src]').forEach((v) => { if (!(movil && v.closest('.ia-item'))) io.observe(v); });

    inners.forEach((el) => {
      if (!isTouch) {
        const rx = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3.out' });
        const ry = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3.out' });
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 16);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
        });
        el.addEventListener('pointerleave', () => { rx(0); ry(0); });
      }
      el.addEventListener('click', () => {
        openViewer(fullMedia(C.flyersAnimados[+el.dataset.i], el));
      });
    });
  })();

  /* ───────── 15. Servicios: una línea que se dibuja con el scroll y une cada servicio ───────── */

  (function servicios() {
    const list = $('.servicios__list');
    const svg = $('.servicios__line', list);
    const path = $('.servicios__path', list), bg = $('.servicios__path-bg', list);
    const items = $$('.servicio', list);
    let length = 0, progress = 0;

    function build() {
      const box = list.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      const pts = items.map((it) => {
        const icon = $('.servicio__icon', it).getBoundingClientRect();
        return [icon.left - box.left + icon.width / 2, icon.top - box.top + icon.height / 2];
      });
      let d = `M ${box.width / 2} -80`;
      let prev = [box.width / 2, -80];
      pts.forEach((p) => {
        const dy = p[1] - prev[1];
        d += ` C ${prev[0]} ${prev[1] + dy * 0.6}, ${p[0]} ${p[1] - dy * 0.6}, ${p[0]} ${p[1]}`;
        prev = p;
      });
      path.setAttribute('d', d);
      bg.setAttribute('d', d);
      length = path.getTotalLength();
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length * (1 - progress);
    }
    build();
    ScrollTrigger.addEventListener('refresh', build);

    ScrollTrigger.create({
      trigger: list, start: 'top 70%', end: 'bottom 60%', scrub: 0.6,
      onUpdate: (s) => { progress = s.progress; path.style.strokeDashoffset = length * (1 - progress); },
    });

    items.forEach((it, i) => {
      const fromLeft = i % 2 === 1;
      gsap.timeline({ scrollTrigger: { trigger: it, start: 'top 78%' } })
        .from(it, { x: fromLeft ? -90 : 90, opacity: 0, duration: 1.1, ease: 'expo.out' })
        .from($('.servicio__icon', it), { scale: 0.3, rotate: -25, opacity: 0, duration: 1, ease: 'back.out(2.5)' }, 0.15);
    });
    gsap.to('.servicios__bgword', { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.servicios', start: 'top bottom', end: 'bottom top', scrub: true } });
  })();

  /* ───────── 16. Contacto: el brillo sigue al mouse ───────── */

  (function contacto() {
    const sec = $('.contacto'), glow = $('.contacto__glow');
    const gx = gsap.quickTo(glow, 'x', { duration: 1.4, ease: 'power3.out' });
    const gy = gsap.quickTo(glow, 'y', { duration: 1.4, ease: 'power3.out' });
    gsap.set(glow, { x: innerWidth / 2, y: sec.offsetHeight / 2 });
    sec.addEventListener('pointermove', (e) => { const r = sec.getBoundingClientRect(); gx(e.clientX - r.left); gy(e.clientY - r.top); });
    gsap.from(['.contacto__sub', '.contacto__btns .btn'], { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.contacto__sub', start: 'top 90%' } });
  })();

  /* ───────── 17. FAQ: las respuestas se despliegan suaves ───────── */

  $$('.faq__item').forEach((item) => {
    const a = $('.faq__a', item);
    $('summary', item).addEventListener('click', (e) => {
      e.preventDefault();
      const opening = !item.classList.contains('is-open');
      item.classList.toggle('is-open', opening);
      if (opening) {
        item.open = true;
        gsap.fromTo(a, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true, onComplete: () => { gsap.set(a, { clearProps: 'height,opacity' }); ScrollTrigger.refresh(); } });
      } else {
        gsap.to(a, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.inOut', overwrite: true, onComplete: () => { item.open = false; gsap.set(a, { clearProps: 'height,opacity' }); ScrollTrigger.refresh(); } });
      }
    });
  });
  gsap.from('.faq__item', { y: 40, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.faq__list', start: 'top 85%' } });

  /* ───────── 18. Visor a pantalla completa ───────── */

  const viewer = $('.viewer'), stage = $('.viewer__stage');
  // En grande: el video completo, con sonido y controles; si es imagen, la imagen
  function fullMedia(d, el) {
    if (d?.video) return `<video src="${esc(d.video)}" autoplay loop controls playsinline></video>`;
    return `<img src="${$('img', el).src}" alt="">`;
  }
  function openViewer(html) {
    stage.innerHTML = html;
    viewer.showModal();
    lenis.stop();
    gsap.fromTo(stage.firstElementChild, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
  }
  $('.viewer__close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => (e.target === viewer || e.target === stage) && viewer.close());
  viewer.addEventListener('close', () => { stage.innerHTML = ''; if (!$('.galeria').open) lenis.start(); });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
