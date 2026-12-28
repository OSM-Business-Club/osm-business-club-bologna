/* =====================================================================
   GUIDE DEL CLUB (2026-12-28) — elenco in guide-dati.js, stile in guide.css
   - home: "La Guida del mese" (la più recente) nel riquadro [data-guida-mese]
   - guide.html: tutte le guide in [data-guide]
   - pagina di ogni guida: modulo [data-guida-form="id della guida"], con TUTTI i campi facoltativi (richiesta di Carlo e Lorenzo):
     il PDF si scarica sempre; la mail parte solo se la persona ha scritto il suo indirizzo.
   RISERVA: se lo script Google non risponde, i dati arrivano al Club via Web3Forms e la guida va mandata a mano.
   ===================================================================== */
(function () {
  var MESI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mese(g) { var p = g.data.split('-'); return MESI[+p[1] - 1] + ' ' + p[0]; }
  var ora = new Date(), oggi = ora.getFullYear() + '-' + ('0' + (ora.getMonth() + 1)).slice(-2) + '-' + ('0' + ora.getDate()).slice(-2);
  var uscite = GUIDE.filter(function (g) { return g.data <= oggi; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  if (!uscite.length) return;

  function inEvidenza(g, h) {
    return '<a class="libro" href="' + esc(g.pagina) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(g.copertina) + '" alt="" width="735" height="1200"></a>' +
      '<div class="testo"><p class="eyebrow">La Guida del mese</p>' +
      '<' + h + '>' + esc(g.titolo) + '</' + h + '>' +
      '<p class="lead">' + esc(g.sottotitolo) + '</p><p class="autore">di ' + esc(g.autore) + '</p>' +
      '<ul>' + g.punti.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '<div class="azioni"><a class="btn btn-dark" href="' + esc(g.pagina) + '">Scarica la guida</a>' +
      (h === 'h2' ? '<a class="btn btn-outline" href="guide.html">Tutte le guide</a>' : '') + '</div>' +
      '<p class="nota">Gratuita, ' + g.pagine + ' pagine in PDF. Non serve registrarsi.</p></div>';
  }

  var home = document.querySelector('[data-guida-mese]');
  if (home) home.innerHTML = inEvidenza(uscite[0], 'h2');

  /* ---------- guide.html ---------- */
  var elenco = document.querySelector('[data-guide]');
  if (elenco) {
    elenco.innerHTML = '<article class="mese">' + inEvidenza(uscite[0], 'h3') + '</article>';
    var altre = document.querySelector('[data-guide-altre]');
    altre.hidden = uscite.length < 2;
    altre.querySelector('.griglia').innerHTML = uscite.slice(1).map(function (g) {
      return '<article class="gcard"><a class="libro" href="' + esc(g.pagina) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(g.copertina) + '" alt="" width="735" height="1200" loading="lazy"></a>' +
        '<div><p class="quando">' + esc(g.tema) + ' · ' + mese(g) + '</p><h3>' + esc(g.titolo) + '</h3><p>' + esc(g.sottotitolo) + '</p><p class="autore">di ' + esc(g.autore) + '</p>' +
        '<a class="btn btn-outline" href="' + esc(g.pagina) + '">Scarica la guida</a></div></article>';
    }).join('');
  }

  /* ---------- modulo nella pagina della guida ---------- */
  var f = document.querySelector('[data-guida-form]');
  if (!f) return;
  var G = GUIDE.filter(function (g) { return g.id === f.getAttribute('data-guida-form'); })[0];
  var msg = f.querySelector('.msg'), btn = f.querySelector('button[type="submit"]');
  var linkPdf = '<a href="' + esc(G.file) + '" download="' + esc(G.nomeAllegato) + '">scaricala da qui</a>';

  function mostra(tipo, html, campo) {
    msg.className = 'msg ' + tipo; msg.innerHTML = html;
    if (campo) campo.focus(); else msg.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  function scarica() {
    var a = document.createElement('a');
    a.href = G.file; a.download = G.nomeAllegato;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function posta(url, dati, tipo) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': tipo, 'Accept': 'application/json' }, body: JSON.stringify(dati) }).then(function (r) { return r.json(); });
  }
  function conRiserva(dati) {
    var d = { access_key: WEB3FORMS_KEY, subject: (dati.Email ? 'DA INVIARE A MANO: guida "' : 'Nuovo contatto dalla guida "') + G.titolo + '"', from_name: 'Sito OSM Business Club Bologna' };
    Object.keys(dati).forEach(function (k) { d[k] = dati[k]; });
    return posta('https://api.web3forms.com/submit', d, 'application/json').then(function (r) {
      if (String(r.success) !== 'true') throw new Error(r.message);
      return 'guida-registrata';
    });
  }

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var dati = {}, finito = 'Il download è partito: buona lettura! Se non si apre, ' + linkPdf + '.';
    new FormData(f).forEach(function (v, k) { v = String(v).trim(); if (v) dati[k] = v; });
    if (dati.botcheck) return;                       // compilato solo dai programmi automatici
    if (!Object.keys(dati).length) { scarica(); return mostra('ok', finito); }

    // da qui in poi la persona ha scelto di lasciare qualche dato
    if (dati.Email && !f.elements.Email.checkValidity()) return mostra('err', "Controlla l'indirizzo email: sembra incompleto.", f.elements.Email);
    if (dati.Telefono && dati.Telefono.replace(/\D/g, '').length < 6) return mostra('err', 'Controlla il numero di telefono: sembra incompleto.', f.elements.Telefono);
    var ok = f.querySelector('.check input');
    if (!ok.checked) return mostra('err', "Per lasciarci i tuoi dati serve il consenso all'informativa privacy. Se preferisci non lasciarli, " + linkPdf + '.', ok);

    scarica();
    btn.disabled = true; btn.textContent = 'Invio in corso…';
    posta(CONFERMA_URL, Object.assign({}, dati, { azione: 'guida', sede: 'bologna', guida: G.id }), 'text/plain;charset=utf-8').then(function (r) {
      if (!r.ok || (r.messaggio !== 'guida-inviata' && r.messaggio !== 'guida-registrata')) throw new Error(r.messaggio);
      return r.messaggio;
    }).catch(function () { return conRiserva(dati); }).then(function (esito) {
      f.reset();
      mostra('ok', finito + (dati.Email ? (esito === 'guida-inviata' ? '<br>Te l\'abbiamo mandata anche a ' + esc(dati.Email) + ': se non la trovi, controlla nella posta indesiderata.' : '<br>Te la manderemo anche via email appena possibile.') : ''));
    }).catch(function () {
      mostra('err', 'La guida è tua: se il download non è partito, ' + linkPdf + '. Non siamo però riusciti a registrare i tuoi dati: se vuoi parlarci, scrivi a <a href="mailto:info@osmbusinessclubbologna.it">info@osmbusinessclubbologna.it</a>.');
    }).then(function () { btn.disabled = false; btn.textContent = 'Scarica la guida'; });
  });
})();
