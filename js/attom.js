/* Attom® studio · interações do site */
(function(){
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = matchMedia('(hover: none)').matches;

  /* Títulos que sobem palavra por palavra */
  document.querySelectorAll('[data-split]').forEach(function(el){
    var i = 0;
    function quebra(no){
      [].slice.call(no.childNodes).forEach(function(n){
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r]+)/).forEach(function(p){
            if (!p) return;
            if (/^[ \t\n\r]+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement('span'); w.className = 'pal';
            var s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          no.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('pal')) {
          if (n.children.length === 0 && n.textContent.trim().split(/\s+/).length === 1) {
            var w2 = document.createElement('span'); w2.className = 'pal'; n.parentNode.insertBefore(w2, n);
            var s2 = document.createElement('span'); s2.style.setProperty('--i', i++); s2.appendChild(n); w2.appendChild(s2);
          } else quebra(n);
        }
      });
    }
    quebra(el); el.classList.add('split');
  });

  /* Entrada ao rolar */
  var alvos = [].slice.call(document.querySelectorAll('[data-rev],[data-split],.manifesto,.port'));
  function conta(el){
    var fim = +el.dataset.conta; if (reduz || !fim) return;
    var t0 = null; el.textContent = '0';
    function passo(t){ if (!t0) t0 = t; var p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); }
    requestAnimationFrame(passo);
  }
  if (!('IntersectionObserver' in window) || reduz) alvos.forEach(function(a){ a.classList.add('visivel'); });
  else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        e.target.classList.add('visivel');
        e.target.querySelectorAll('[data-conta]').forEach(conta);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    alvos.forEach(function(a){ io.observe(a); });
  }

  /* Barra de progresso, linha do método e nome do rodapé */
  var barra = document.querySelector('.progresso');
  var tempo = document.querySelector('.tempo');
  var passos = tempo ? [].slice.call(tempo.querySelectorAll('.passo')) : [];
  var nome = document.querySelector('.rodape-nome');
  function rolar(){
    var h = document.documentElement.scrollHeight - innerHeight;
    if (barra) barra.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    if (tempo) {
      var r = tempo.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height + innerHeight * .25)));
      tempo.style.setProperty('--p', p.toFixed(3));
      passos.forEach(function(s, k){ s.classList.toggle('feito', p >= k / passos.length); });
    }
    if (nome) {
      var rn = nome.getBoundingClientRect();
      var q = Math.min(1, Math.max(0, (innerHeight - rn.top) / rn.height));
      nome.style.setProperty('--sobe', (30 - 30 * q).toFixed(1) + '%');
    }
  }
  if (!reduz) { addEventListener('scroll', rolar, { passive: true }); rolar(); }

  /* Cursor e botões magnéticos */
  if (!toque && !reduz) {
    var cur = document.querySelector('.cursor'), cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener('pointermove', function(e){ tx = e.clientX; ty = e.clientY; if (cur) cur.style.opacity = 1; });
    (function anda(){ cx += (tx - cx) * .2; cy += (ty - cy) * .2; if (cur) cur.style.transform = 'translate(' + (cx - 6) + 'px,' + (cy - 6) + 'px)'; requestAnimationFrame(anda); })();
    document.querySelectorAll('a,button,summary').forEach(function(a){
      a.addEventListener('pointerenter', function(){ cur && cur.classList.add('grande'); });
      a.addEventListener('pointerleave', function(){ cur && cur.classList.remove('grande'); });
    });
    document.querySelectorAll('.cartao').forEach(function(c){
      c.addEventListener('pointermove', function(e){ var r = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - r.left) + 'px'); c.style.setProperty('--y', (e.clientY - r.top) + 'px'); });
    });
  }

  /* Carrossel curvo */
  var anel = document.querySelector('.anel');
  if (anel) {
    var itens = [].slice.call(anel.children), n = itens.length, passo = 360 / n, ang = 0, alvo = 0;
    var raio = function(){ return Math.max(360, Math.min(900, innerWidth * .62)); };
    var trilho = document.querySelector('.palco-ctrl .trilho b');
    function posiciona(){ var R = raio(); itens.forEach(function(f, k){ f.style.transform = 'rotateY(' + (k * passo) + 'deg) translateZ(' + R + 'px)'; }); }
    posiciona(); addEventListener('resize', posiciona);
    function gira(){
      ang += (alvo - ang) * .06;
      anel.style.transform = 'translateZ(' + (-raio()) + 'px) rotateY(' + ang + 'deg)';
      if (trilho) { var k = ((Math.round(-ang / passo) % n) + n) % n; trilho.style.width = (100 / n) + '%'; trilho.style.transform = 'translateX(' + (k * 100) + '%)'; }
      requestAnimationFrame(gira);
    }
    gira();
    var auto = reduz ? null : setInterval(function(){ alvo -= passo; }, 2600);
    var ctrl = function(d){ alvo += d * passo; clearInterval(auto); auto = null; };
    var ant = document.querySelector('[data-c-volta]'), prox = document.querySelector('[data-c-vai]');
    if (ant) ant.addEventListener('click', function(){ ctrl(1); });
    if (prox) prox.addEventListener('click', function(){ ctrl(-1); });
  }

  /* Portfólio: lista, grade, prévia que segue o cursor e case em tela cheia */
  var P = window.ATTOM_P || [], G = window.ATTOM_G || {};
  var porSlug = {}; P.forEach(function(p, i){ p.i = i; porSlug[p.slug] = p; });
  function fotos(p){ var a = []; for (var k = 1; k <= p.n; k++) a.push('img/' + p.img + '-' + k + '.webp'); return a; }
  var obras = document.getElementById('obras');
  document.querySelectorAll('[data-vista]').forEach(function(b){
    b.addEventListener('click', function(){
      document.querySelectorAll('[data-vista]').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (obras) obras.classList.toggle('modo-grade', b.getAttribute('data-vista') === 'grade');
    });
  });
  var prev = document.querySelector('.preview');
  if (prev && !toque) {
    var mx = 0, my = 0, px = 0, py = 0, rodando = false, atual = null, troca = null, k = 0, vel = 0;
    var montar = function(p){
      clearInterval(troca);
      var tag = prev.querySelector('.tag');
      var velhas = [].slice.call(prev.querySelectorAll('img'));
      var novas = fotos(p).map(function(src){ var im = document.createElement('img'); im.src = src; im.alt = ''; prev.insertBefore(im, tag); return im; });
      var liga = function(){
        if (atual !== p) return;
        novas[0].classList.add('vis');
        velhas.forEach(function(v){ v.classList.remove('vis'); setTimeout(function(){ v.remove(); }, 380); });
        k = 0;
        troca = setInterval(function(){ novas[k % novas.length].classList.remove('vis'); k++; novas[k % novas.length].classList.add('vis'); }, 700);
      };
      if (novas[0].complete) liga(); else { novas[0].onload = liga; novas[0].onerror = liga; }
    };
    var anim = function(){
      var dx = mx - px; px += dx * .16; py += (my - py) * .16;
      vel += (dx * .04 - vel) * .2;
      var rot = Math.max(-12, Math.min(12, vel));
      prev.style.transform = 'translate(' + (px - prev.offsetWidth / 2) + 'px,' + (py - prev.offsetHeight / 2) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + (atual ? 1 : .6) + ')';
      if (rodando) requestAnimationFrame(anim);
    };
    prev.style.left = '0'; prev.style.top = '0'; prev.style.transition = 'opacity .3s';
    document.querySelectorAll('.linha').forEach(function(l){
      l.addEventListener('mouseenter', function(e){
        var p = porSlug[l.getAttribute('data-slug')]; var mudou = atual !== p;
        atual = p; mx = e.clientX; my = e.clientY;
        if (mudou) montar(p);
        if (!prev.classList.contains('on')) { px = mx; py = my; }
        prev.classList.add('on');
        if (!rodando && !reduz) { rodando = true; anim(); }
      });
      l.addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; });
    });
    var lista = document.querySelector('.lista');
    if (lista) lista.addEventListener('mouseleave', function(){ prev.classList.remove('on'); atual = null; clearInterval(troca); setTimeout(function(){ if (!atual) rodando = false; }, 400); });
  }

  var caso = document.querySelector('.case');
  if (caso && P.length) {
    var ultimoFoco = null, idx = 0;
    var q = function(s){ return caso.querySelector(s); };
    var midia = function(m, nome, j, prioridade){
      var el;
      if (m.v) { el = document.createElement('video'); el.src = m.v; el.poster = m.p; el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.setAttribute('aria-label', nome + ', animação ' + j); }
      else { el = document.createElement('img'); el.src = m.s; el.alt = nome + ', imagem ' + (j + 1); if (!prioridade) el.loading = 'lazy'; el.decoding = 'async'; }
      el.width = m.w; el.height = m.h; return el;
    };
    var ioG = ('IntersectionObserver' in window && !reduz) ? new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.remove('fora'); ioG.unobserve(e.target); } }); }, { root: caso, threshold: .12 }) : null;
    var paragrafos = function(el, arr){ el.innerHTML = ''; arr.forEach(function(t){ var pp = document.createElement('p'); pp.textContent = t; el.appendChild(pp); }); };
    var preencher = function(p){
      idx = p.i;
      caso.style.setProperty('--cor', p.cor); caso.style.setProperty('--cor-txt', p.txt);
      q('[data-c-cont]').textContent = String(p.i + 1).padStart(2, '0') + ' / ' + String(P.length).padStart(2, '0');
      q('[data-c-seg]').textContent = p.seg; q('[data-c-nome]').textContent = p.nome;
      var gal = G[p.img] || [];
      var hero = q('.case-hero-img'); hero.innerHTML = '';
      if (gal[0]) hero.appendChild(midia(gal[0], p.nome, 0, true));
      paragrafos(q('[data-c-desafio]'), p.desafio); paragrafos(q('[data-c-resposta]'), p.solucao);
      var g = q('[data-c-galeria]'); g.innerHTML = '';
      gal.slice(1).forEach(function(m, j){ g.appendChild(midia(m, p.nome, j + 1, false)); });
      if (ioG) [].slice.call(g.children).forEach(function(el){ el.classList.add('fora'); ioG.observe(el); });
      q('[data-c-cred]').textContent = p.cred.replace('Attom Studio', 'Attom® studio');
      q('[data-c-seguinte-nome]').textContent = P[(p.i + 1) % P.length].nome;
      caso.scrollTop = 0;
    };
    var abrir = function(slug, semHash){
      var p = porSlug[slug]; if (!p) return;
      if (!caso.classList.contains('aberto')) ultimoFoco = document.activeElement;
      preencher(p);
      if (window.emEvento) window.emEvento('ViewContent', { content_name: p.nome, content_category: 'Case' });
      caso.classList.add('aberto'); document.body.style.overflow = 'hidden';
      if (!semHash && location.hash !== '#' + slug) location.hash = slug;
      setTimeout(function(){ q('[data-c-fechar]').focus({ preventScroll: true }); }, 60);
    };
    var fechar = function(){
      caso.querySelectorAll('video').forEach(function(v){ v.pause(); });
      caso.classList.remove('aberto'); document.body.style.overflow = '';
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
    };
    document.querySelectorAll('[data-slug]').forEach(function(b){ b.addEventListener('click', function(){ abrir(b.getAttribute('data-slug')); }); });
    q('[data-c-fechar]').addEventListener('click', fechar);
    q('[data-c-prox]').addEventListener('click', function(){ abrir(P[(idx + 1) % P.length].slug); });
    q('[data-c-ant]').addEventListener('click', function(){ abrir(P[(idx + P.length - 1) % P.length].slug); });
    q('[data-c-seguinte]').addEventListener('click', function(){ abrir(P[(idx + 1) % P.length].slug); });
    document.addEventListener('keydown', function(e){
      if (!caso.classList.contains('aberto')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') abrir(P[(idx + 1) % P.length].slug);
      if (e.key === 'ArrowLeft') abrir(P[(idx + P.length - 1) % P.length].slug);
    });
    var peloHash = function(){ var h = location.hash.replace('#', ''); if (porSlug[h]) abrir(h, true); else if (caso.classList.contains('aberto') && !h) fechar(); };
    addEventListener('hashchange', peloHash); peloHash();
  }
})();
