/* medicao.js · attomstudio.com · v1
   Carregar em TODAS as páginas, no <head>, depois do Pixel da Attom e do gtag, SEM defer/async.
   Implementa window.emEvento, window.emPessoa e window.emOrigem, que o js/aplicar.js
   e o js/attom.js já chamam. Esvazia a fila window.__emq se o stub tiver rodado antes.

   Não use este arquivo no edsonmota.com nem no vitrinereal.com.br.
   Não coloque aqui o Pixel de Edson Mota nem o do Vitrine Real. */
(function () {
  var CHAVE = 'attom_origem';
  var CHAVE_BOTAO = 'attom_botao';
  var DIAS = 90;
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var META_PADRAO = { Lead: 1, ViewContent: 1, PageView: 1, CompleteRegistration: 1, Contact: 1 };

  function lerURL() {
    var q = new URLSearchParams(window.location.search), o = {}, tem = false;
    PARAMS.forEach(function (p) { var v = q.get(p); if (v) { o[p] = v; tem = true; } });
    return tem ? o : null;
  }
  function pelaReferencia() {
    var r = document.referrer, h;
    if (!r) return { utm_source: 'direto', utm_medium: 'nenhum' };
    try { h = new URL(r).hostname.replace(/^www\./, ''); } catch (e) { return { utm_source: 'direto', utm_medium: 'nenhum' }; }
    if (h === window.location.hostname.replace(/^www\./, '')) return null;
    if (/(^|\.)google\./.test(h)) return { utm_source: 'google', utm_medium: 'organic' };
    if (/(^|\.)(bing|duckduckgo|yahoo)\./.test(h)) return { utm_source: h.split('.')[0], utm_medium: 'organic' };
    if (/instagram\.com$/.test(h)) return { utm_source: 'instagram', utm_medium: 'social' };
    if (/facebook\.com$|fb\.com$/.test(h)) return { utm_source: 'facebook', utm_medium: 'social' };
    if (/linkedin\.com$|lnkd\.in$/.test(h)) return { utm_source: 'linkedin', utm_medium: 'social' };
    return { utm_source: h, utm_medium: 'referral' };
  }
  function salvar(o) { o._t = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch (e) {} }
  function ler() {
    try {
      var o = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (o && Date.now() - o._t < DIAS * 864e5) return o;
    } catch (e) {}
    return null;
  }

  var daURL = lerURL();
  if (daURL) salvar(daURL);
  else if (!ler()) { var ref = pelaReferencia(); if (ref) salvar(ref); }

  window.emOrigem = function () {
    var o = ler() || pelaReferencia() || { utm_source: 'direto', utm_medium: 'nenhum' }, c = {};
    PARAMS.forEach(function (p) { if (o[p]) c[p] = o[p]; });
    return c;
  };

  window.emBotao = function () {
    try { return sessionStorage.getItem(CHAVE_BOTAO) || 'entrada-direta'; } catch (e) { return 'entrada-direta'; }
  };

  window.emNovoId = function (prefixo) {
    var p = prefixo || 'aplicacao';
    var uuid = '';
    if (window.crypto && crypto.randomUUID) uuid = crypto.randomUUID();
    else uuid = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    return p + '_' + uuid;
  };

  function ga(nome, params) { if (window.gtag) window.gtag('event', nome, params || {}); }
  function guardarBotao(local) { try { sessionStorage.setItem(CHAVE_BOTAO, local); } catch (e) {} }

  function soEvento(params) {
    var o = {}, k;
    for (k in (params || {})) {
      if (Object.prototype.hasOwnProperty.call(params, k) && k !== 'event_id' && k !== 'eventID') o[k] = params[k];
    }
    return o;
  }
  function idDoEvento(params) {
    if (!params) return null;
    return params.event_id || params.eventID || null;
  }
  function primeiraVez(chave) {
    try { if (localStorage.getItem(chave)) return false; localStorage.setItem(chave, '1'); } catch (e) {}
    return true;
  }
  function digitosTel(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (!d) return undefined;
    if (d.slice(0, 2) !== '55' && (d.length === 10 || d.length === 11)) d = '55' + d;
    return d;
  }

  /* Advanced Matching da Meta. Não envia PII ao GA4. */
  window.emPessoa = function (p) {
    if (!p || !window.fbq) return;
    var dados = {};
    if (p.email) dados.em = String(p.email).trim().toLowerCase();
    if (p.whatsapp || p.phone || p.tel) dados.ph = digitosTel(p.whatsapp || p.phone || p.tel);
    if (p.nome) dados.fn = String(p.nome).trim().split(/\s+/)[0].toLowerCase();
    var pid = window.ATTOM_PIXEL_ID;
    if (pid && pid !== 'PIXEL_ID_ATTOM' && (dados.em || dados.ph)) window.fbq('init', pid, dados);
  };

  /* API já usada pelo site:
     emEvento('Lead', {content_name, event_id})
     emEvento('AbriuAplicacao', {}, true)
     emEvento('EtapaFormulario', {etapa: '1 de 3'}, true)
     emEvento('ViewContent', {content_name, content_category})
     O 3º argumento (true) marca evento customizado na Meta; Lead e ViewContent vão como padrão. */
  window.emEvento = function (nome, params, custom) {
    if (!nome) return;
    params = params || {};
    var eid = idDoEvento(params);
    var payload = soEvento(params);
    var metaCustom = !!custom && !META_PADRAO[nome];

    if (nome === 'Lead') {
      if (!eid) eid = window.emNovoId('aplicacao');
      if (!primeiraVez('attom_env_' + eid)) return;
      payload.content_name = payload.content_name || 'Aplicação para projeto';
      if (window.fbq) window.fbq('track', 'Lead', payload, { eventID: eid });
      ga('generate_lead', {
        form_name: 'aplicacao',
        content_name: payload.content_name,
        event_id: eid,
        local: window.emBotao()
      });
      return eid;
    }

    if (nome === 'ViewContent') {
      if (window.fbq) window.fbq('track', 'ViewContent', payload);
      ga('view_item', { item_name: payload.content_name, item_category: payload.content_category || 'Case' });
      return;
    }

    if (nome === 'AbriuAplicacao') {
      if (window.fbq) window.fbq('trackCustom', 'AbriuAplicacao', payload);
      ga('inicio_aplicacao', { local: window.emBotao() });
      return;
    }

    if (nome === 'EtapaFormulario') {
      if (window.fbq) window.fbq('trackCustom', 'EtapaFormulario', payload);
      ga('etapa_formulario', { etapa: payload.etapa });
      return;
    }

    if (window.fbq) {
      if (metaCustom || !META_PADRAO[nome]) window.fbq('trackCustom', nome, payload);
      else window.fbq('track', nome, payload, eid ? { eventID: eid } : undefined);
    }
    ga(nome, payload);
  };

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href], [data-aplicar]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var eAplicar = a.hasAttribute('data-aplicar') || /(#aplicar)(\?|$)/.test(href) || /index\.html#aplicar/.test(href);
    if (!eAplicar) return;
    var sec = a.closest('section[id], header, footer, .barra-fixa, .menu-movel, .cta-sec');
    var local = a.getAttribute('data-local') || (sec && (sec.id || (sec.classList && sec.classList.contains('barra-fixa') && 'barra-fixa') || (sec.classList && sec.classList.contains('menu-movel') && 'menu-movel') || (sec.classList && sec.classList.contains('cta-sec') && 'cta-final') || sec.tagName.toLowerCase())) || 'sem-local';
    guardarBotao(local);
    var params = { local: local, pagina: window.location.pathname };
    ga('click_aplicar', params);
    if (window.fbq) window.fbq('trackCustom', 'CliqueAplicar', params);
  }, true);

  /* Esvazia a fila do stub: window.emEvento = function(){ (__emq||[]).push(arguments) } */
  if (window.__emq && window.__emq.length) {
    window.__emq.forEach(function (args) { window.emEvento.apply(null, args); });
    window.__emq = [];
  }
})();
