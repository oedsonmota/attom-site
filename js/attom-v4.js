/* Attom® studio · v4: manifesto que acende, nav que some, luz do CTA, orbes que seguem o mouse */
(function(){
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = matchMedia('(hover: none)').matches;

  /* Manifesto: palavras acendem conforme a rolagem */
  var ac = document.querySelector('[data-acende]');
  var palavras = [];
  if (ac) {
    var nos = [].slice.call(ac.childNodes); ac.textContent = '';
    nos.forEach(function(n){
      var forte = n.nodeType === 1, txt = n.textContent;
      txt.split(/([ \t\n\r]+)/).forEach(function(p){
        if (!p) return;
        if (/^[ \t\n\r]+$/.test(p)) { ac.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span'); s.className = 'w' + (forte ? ' forte' : ''); s.textContent = p;
        ac.appendChild(s); palavras.push(s);
      });
    });
    if (reduz) palavras.forEach(function(w){ w.classList.add('on'); });
  }

  var nav = document.querySelector('.nav'), ultimo = 0;
  function rolar(){
    if (ac && !reduz) {
      var r = ac.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (r.height + innerHeight * .3)));
      var n = Math.round(p * palavras.length);
      palavras.forEach(function(w, i){ w.classList.toggle('on', i < n); });
    }
    if (nav) {
      var y = scrollY;
      nav.classList.toggle('escondida', y > 400 && y > ultimo + 4);
      if (y < ultimo - 4 || y < 400) nav.classList.remove('escondida');
      ultimo = y;
    }
  }
  addEventListener('scroll', rolar, { passive: true }); rolar();

  if (toque || reduz) return;

  /* Luz que segue o mouse no bloco amarelo */
  var cta = document.querySelector('.cta');
  if (cta) cta.addEventListener('pointermove', function(e){
    var r = cta.getBoundingClientRect();
    cta.style.setProperty('--x', (e.clientX - r.left) + 'px'); cta.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });

  /* Orbes do fundo reagem levemente ao mouse */
  var orbes = [].slice.call(document.querySelectorAll('.fundo-luz .orbe'));
  var luz = document.querySelector('.fundo-luz');
  addEventListener('pointermove', function(e){
    var dx = (e.clientX / innerWidth - .5), dy = (e.clientY / innerHeight - .5);
    if (luz) luz.style.transform = 'translate(' + (dx * -40) + 'px,' + (dy * -30) + 'px)';
  }, { passive: true });

  /* Cartões flutuantes de vidro com leve paralaxe */
  var vf = [].slice.call(document.querySelectorAll('.vidro--flutua'));
  addEventListener('pointermove', function(e){
    var dx = (e.clientX / innerWidth - .5), dy = (e.clientY / innerHeight - .5);
    vf.forEach(function(v, i){ var k = i ? -18 : 22; v.style.translate = (dx * k) + 'px ' + (dy * k) + 'px'; });
  }, { passive: true });
})();
/* barra fixa aparece depois do hero e some no CTA final */
(function(){
  var b = document.querySelector('.barra-fixa'), hero = document.querySelector('.hero'), cta = document.querySelector('.cta-sec');
  if (!b) return;
  function f(){ var passou = hero ? hero.getBoundingClientRect().bottom < 0 : scrollY > 600; var noCta = cta ? cta.getBoundingClientRect().top < innerHeight * .8 : false; b.classList.toggle('on', passou && !noCta); }
  addEventListener('scroll', f, { passive: true }); f();
})();

/* ===== seção e-commerce: pontos de contato + painel ===== */
(function(){
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = matchMedia('(hover: none)').matches;

  /* pontos de contato: um acende de cada vez */
  var itens = [].slice.call(document.querySelectorAll('[data-ponto]')), atual = 0, ciclo = null;
  function liga(k){ atual = k; itens.forEach(function(li, j){ li.classList.toggle('on', j === k); }); }
  itens.forEach(function(li, j){ li.addEventListener('mouseenter', function(){ clearInterval(ciclo); liga(j); }); li.addEventListener('click', function(){ clearInterval(ciclo); liga(j); }); });
  var lista = document.querySelector('.pontos');
  if (lista && !reduz) new IntersectionObserver(function(es){
    if (es[0].isIntersecting && !ciclo) ciclo = setInterval(function(){ liga((atual + 1) % itens.length); }, 2400);
    else if (!es[0].isIntersecting) { clearInterval(ciclo); ciclo = null; }
  }).observe(lista);

  /* painel: tendência só mídia x marca + mídia (sem números absolutos) */
  var dados = {
    midia: { roas: ['caindo', 30], rec: ['baixa', 18], tic: ['parado', 40], cup: ['alto', 72], serie: [60, 58, 63, 55, 57, 52, 54, 49, 51, 47, 48, 45] },
    marca: { roas: ['↑ subindo', 78], rec: ['↑ crescendo', 66], tic: ['↑ maior', 74], cup: ['↓ menor', 22], serie: [60, 57, 55, 50, 46, 41, 37, 33, 29, 24, 20, 15] }
  };
  function caminho(sr){ return 'M' + sr.map(function(v, i){ return (i * (400 / (sr.length - 1))).toFixed(1) + ' ' + (v * 1.6 - 10).toFixed(1); }).join(' L'); }
  function aplica(modo){
    var d = dados[modo];
    ['roas', 'rec', 'tic', 'cup'].forEach(function(m){
      var b = document.querySelector('[data-met="' + m + '"]'), bar = document.querySelector('[data-bar="' + m + '"]');
      if (b) b.textContent = d[m][0]; if (bar) bar.style.width = d[m][1] + '%';
    });
    var l = caminho(d.serie), ln = document.querySelector('[data-linha]'), ar = document.querySelector('[data-area]');
    if (ln) { ln.setAttribute('d', l); ln.style.d = 'path("' + l + '")'; }
    if (ar) { var a = l + ' L400 120 L0 120 Z'; ar.setAttribute('d', a); ar.style.d = 'path("' + a + '")'; }
  }
  var botoes = document.querySelectorAll('[data-modo]'), mexeu = false;
  botoes.forEach(function(b){ b.addEventListener('click', function(ev){ if (ev.isTrusted) mexeu = true; botoes.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); aplica(b.getAttribute('data-modo')); }); });
  aplica('midia');
  var painel = document.querySelector('.painel');
  if (painel && !reduz) new IntersectionObserver(function(es, o){ if (es[0].isIntersecting) { o.disconnect(); setTimeout(function(){ var b = document.querySelector('[data-modo="marca"]'); if (b && !mexeu) b.click(); }, 1400); } }, { threshold: .5 }).observe(painel);

})();

/* ===== menu: indicador que desliza, seção ativa, menu do celular ===== */
(function(){
  var ul = document.querySelector('.nav-links'), ind = document.querySelector('.nav-ind');
  var links = ul ? [].slice.call(ul.querySelectorAll('a')) : [];
  function poe(a, fixo){ if (!ind || !a) return; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = 'translateX(' + a.offsetLeft + 'px)'; ind.classList.toggle('fixo', !!fixo); }
  var ativo = null;
  links.forEach(function(a){ a.addEventListener('mouseenter', function(){ poe(a, true); }); });
  if (ul) ul.addEventListener('mouseleave', function(){ if (ativo) poe(ativo, true); else if (ind) ind.classList.remove('fixo'); });
  var secoes = links.map(function(a){ return document.querySelector(a.getAttribute('href')); });
  var nav = document.querySelector('.nav');
  function rola(){
    if (nav) nav.classList.toggle('compacta', scrollY > 80);
    var atual = null;
    secoes.forEach(function(s, i){ if (s && s.getBoundingClientRect().top < innerHeight * .4) atual = links[i]; });
    if (atual !== ativo) { links.forEach(function(a){ a.classList.toggle('ativo', a === atual); }); ativo = atual; if (ul && !ul.matches(':hover')) { if (ativo) poe(ativo, true); else if (ind) ind.classList.remove('fixo'); } }
  }
  addEventListener('scroll', rola, { passive: true }); addEventListener('resize', function(){ if (ativo) poe(ativo, true); }); rola();

  var bt = document.querySelector('[data-menu]'), mm = document.getElementById('menu-movel');
  if (bt && mm) {
    bt.addEventListener('click', function(){ var abre = mm.hidden; mm.hidden = !abre; bt.setAttribute('aria-expanded', abre ? 'true' : 'false'); });
    mm.querySelectorAll('[data-fecha]').forEach(function(a){ a.addEventListener('click', function(){ mm.hidden = true; bt.setAttribute('aria-expanded', 'false'); }); });
  }
})();

/* ===== portfólio: nome ativo troca a tela; fotos do case giram sozinhas ===== */
(function(){
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pjs = [].slice.call(document.querySelectorAll('.pj')), telas = [].slice.call(document.querySelectorAll('.tela'));
  var visor = document.querySelector('[data-visor]'); if (!visor || !pjs.length) return;
  var cont = document.querySelector('[data-pj-cont]'), seg = document.querySelector('[data-pj-seg]'), barra = document.querySelector('[data-pj-barra]');
  var atual = -1, foto = 0, giro = null, auto = null, mexeu = false;
  function mostra(k){
    if (k === atual) return; atual = k; foto = 0;
    pjs.forEach(function(p, i){ p.classList.toggle('on', i === k); });
    telas.forEach(function(t, i){ t.classList.toggle('on', i === k); [].slice.call(t.querySelectorAll('img')).forEach(function(im, j){ im.classList.toggle('vis', i === k && j === 0); }); });
    if (cont) cont.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(pjs.length).padStart(2, '0');
    if (seg) seg.textContent = pjs[k].querySelector('.pj-seg').textContent;
    visor.setAttribute('data-slug', pjs[k].getAttribute('data-slug'));
    if (barra) { barra.classList.remove('anda'); void barra.offsetWidth; if (!reduz) barra.classList.add('anda'); }
    clearInterval(giro);
    if (!reduz) giro = setInterval(function(){ var ims = telas[atual].querySelectorAll('img'); ims[foto].classList.remove('vis'); foto = (foto + 1) % ims.length; ims[foto].classList.add('vis'); }, 1400);
  }
  pjs.forEach(function(p, i){ p.addEventListener('mouseenter', function(){ mexeu = true; mostra(i); }); p.addEventListener('focus', function(){ mostra(i); }); });
  visor.addEventListener('click', function(){ var s = visor.getAttribute('data-slug'); var b = document.querySelector('.pj[data-slug="' + s + '"]'); if (b) b.click(); });
  mostra(0);
  /* sem mouse em cima, passa sozinho de case em case */
  var sec = document.getElementById('projetos');
  if (!reduz && sec) new IntersectionObserver(function(es){
    if (es[0].isIntersecting && !auto) auto = setInterval(function(){ if (!mexeu && !document.querySelector('.projetos:hover')) mostra((atual + 1) % pjs.length); mexeu = false; }, 4200);
    else if (!es[0].isIntersecting) { clearInterval(auto); auto = null; }
  }, { threshold: .3 }).observe(sec);
})();

/* depoimentos: troca a fala a cada 6s ou ao clicar na pessoa */
(function(){
  var qs = [].slice.call(document.querySelectorAll('.dq')), ps = [].slice.call(document.querySelectorAll('.dpe'));
  if (!qs.length) return;
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, k = 0, t = null;
  function vai(i){ k = i; qs.forEach(function(q, j){ q.classList.toggle('on', j === i); }); ps.forEach(function(p, j){ p.classList.remove('on'); if (j === i) { void p.offsetWidth; p.classList.add('on'); } }); }
  function liga(){ clearInterval(t); if (!reduz) t = setInterval(function(){ vai((k + 1) % qs.length); }, 6000); }
  ps.forEach(function(p, i){ p.addEventListener('click', function(){ vai(i); liga(); }); });
  liga();
})();

/* ===== o que a gente faz: item ativo troca a imagem; calendário anima ===== */
(function(){
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bs = [].slice.call(document.querySelectorAll('.ofz')), ims = [].slice.call(document.querySelectorAll('[data-ofz-img]')), k = 0, t = null, mexeu = false;
  function vai(i){ k = i; bs.forEach(function(b, j){ b.classList.toggle('on', j === i); }); ims.forEach(function(m, j){ m.classList.toggle('on', j === i); }); }
  bs.forEach(function(b, i){ b.addEventListener('mouseenter', function(){ mexeu = true; vai(i); }); b.addEventListener('click', function(){ mexeu = true; vai(i); }); });
  var grade = document.querySelector('.ofz-grade');
  if (grade && !reduz) new IntersectionObserver(function(es){
    if (es[0].isIntersecting && !t) t = setInterval(function(){ if (!mexeu && !grade.matches(':hover')) vai((k + 1) % bs.length); }, 3200);
    else if (!es[0].isIntersecting) { clearInterval(t); t = null; }
  }, { threshold: .3 }).observe(grade);
  var cal = document.querySelector('[data-cal]');
  if (cal) { if (reduz || !('IntersectionObserver' in window)) cal.classList.add('visivel'); else new IntersectionObserver(function(es, o){ if (es[0].isIntersecting) { cal.classList.add('visivel'); o.disconnect(); } }, { threshold: .3 }).observe(cal); }
})();

/* títulos animados: as duas últimas palavras andam juntas (nunca palavra sozinha na linha) */
(function(){
  document.querySelectorAll('.split').forEach(function(el){
    var pals = [].slice.call(el.querySelectorAll('.pal')); if (pals.length < 3) return;
    var a = pals[pals.length - 2], b = pals[pals.length - 1];
    var j = document.createElement('span'); j.className = 'junto';
    a.parentNode.insertBefore(j, a);
    var n = a; var fim = b.nextSibling;
    while (n && n !== fim) { var prox = n.nextSibling; j.appendChild(n); n = prox; }
  });
})();

/* Vitrine Real: loja → toque na bolinha → story abre e toca → volta */
(function(){
  var t=document.querySelector('[data-vr-demo]'); if(!t) return;
  var v=t.querySelector('.vr-story video'), b=t.querySelector('.vl-b1'), timers=[], rodando=false;
  function pos(){var r=t.getBoundingClientRect(), q=b.getBoundingClientRect();var x=q.left+q.width/2-r.left, y=q.top+q.height/2-r.top;t.style.setProperty('--cx',x+'px');t.style.setProperty('--cy',y+'px');t.style.setProperty('--dx',x+'px');t.style.setProperty('--dy',y+'px');}
  function ciclo(){
    t.classList.remove('aberto','toque'); pos();
    timers.push(setTimeout(function(){t.classList.add('toque');},1600));
    timers.push(setTimeout(function(){t.classList.add('aberto');t.classList.remove('toque');try{v.currentTime=0;var p=v.play();if(p&&p.catch)p.catch(function(){});}catch(e){}},2400));
  }
  v.addEventListener('ended',function(){t.classList.remove('aberto');timers.push(setTimeout(ciclo,900));});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting&&!rodando){rodando=true;ciclo();}
    else if(!e.isIntersecting&&rodando){rodando=false;timers.forEach(clearTimeout);timers=[];v.pause();t.classList.remove('aberto','toque');}
  });},{threshold:.4});
  io.observe(t); window.addEventListener('resize',pos);
})();
