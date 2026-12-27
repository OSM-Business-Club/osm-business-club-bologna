/* =====================================================================
   GUIDA GRATUITA "A chi affideresti il futuro della tua azienda?" (2026-12-27) — modulo #guida della home.
   Lo script Google (azione 'guida') manda la guida via mail e salva i dati nella scheda
   "Guida consulente 2027" del foglio iscrizioni. "Inviata" compare solo se lo script lo conferma davvero.
   RISERVA: se lo script su Google non è aggiornato o non risponde, i dati arrivano al Club via Web3Forms
   (come il modulo di iscrizione) e la guida va mandata a mano.
   ===================================================================== */
(function () {
  var f = document.getElementById('form-guida');
  if (!f) return;
  var msg = document.getElementById('g-msg'), btn = document.getElementById('g-send');

  // stesso elenco consulenti del modulo di iscrizione: si aggiorna in un posto solo
  document.getElementById('g-consulente').innerHTML = document.getElementById('consulente').innerHTML;

  function errore(testo, campo) {
    msg.className = 'msg err'; msg.textContent = testo;
    if (campo) campo.focus();
  }

  function alloScript(dati) {
    return fetch(CONFERMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(dati)
    }).then(function (r) { return r.json(); });
  }

  // domanda di prova, non scrive e non manda nulla: solo lo script aggiornato risponde "check-up non valido"
  function conScript(dati) {
    return alloScript({ azione: 'checkup' }).then(function (r) {
      if (r.messaggio !== 'check-up non valido') throw new Error('script non aggiornato');
      return alloScript(dati);
    }).then(function (r) {
      if (!r.ok || (r.messaggio !== 'guida-inviata' && r.messaggio !== 'guida-registrata')) throw new Error(r.messaggio);
      return r.messaggio;
    });
  }

  function conRiserva(dati) {
    var d = { access_key: WEB3FORMS_KEY, subject: 'DA INVIARE A MANO: guida scelta del consulente 2027', from_name: 'Sito OSM Business Club Bologna' };
    Object.keys(dati).forEach(function (k) { if (k !== 'azione' && k !== 'sede') d[k] = dati[k]; });
    return fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(d)
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (String(r.success) !== 'true') throw new Error(r.message || 'invio non riuscito');
      return 'guida-registrata';
    });
  }

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    msg.className = 'msg';
    var campi = [['Nome', 'il nome'], ['Cognome', 'il cognome'], ['Telefono', 'il numero di telefono'], ['Email', "l'indirizzo email"]];
    for (var i = 0; i < campi.length; i++) {
      if (!f.elements[campi[i][0]].value.trim()) return errore('Inserisci ' + campi[i][1] + '.', f.elements[campi[i][0]]);
    }
    if (f.elements.Telefono.value.replace(/\D/g, '').length < 6) return errore('Controlla il numero di telefono: sembra incompleto.', f.elements.Telefono);
    if (!f.elements.Email.checkValidity()) return errore("Controlla l'indirizzo email: la guida arriva lì.", f.elements.Email);
    var ok = document.getElementById('g-privacy');
    if (!ok.checked) return errore("Per ricevere la guida serve il consenso all'informativa privacy.", ok);

    var dati = { azione: 'guida', sede: 'bologna' };
    new FormData(f).forEach(function (v, k) { dati[k] = v; });
    if (dati.botcheck) return;          // compilato solo dai programmi automatici
    delete dati.botcheck;

    btn.disabled = true; btn.textContent = 'Invio in corso…';
    conScript(dati).catch(function () { return conRiserva(dati); }).then(function (esito) {
      msg.className = 'msg ok';
      msg.textContent = esito === 'guida-inviata'
        ? 'Fatto! Ti abbiamo mandato la guida a ' + dati.Email.trim() + '. Se non la trovi, controlla nella posta indesiderata.'
        : 'Abbiamo registrato la tua richiesta: ti manderemo la guida via mail appena possibile.';
      f.reset();
    }).catch(function () {
      msg.className = 'msg err';
      msg.innerHTML = 'Non siamo riusciti a inviare la guida. Scrivici a <a href="mailto:info@osmbusinessclubbologna.it">info@osmbusinessclubbologna.it</a> o chiama il 331 320 5200.';
    }).then(function () {
      btn.disabled = false; btn.textContent = 'Ricevi la guida';
      msg.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  });
})();
