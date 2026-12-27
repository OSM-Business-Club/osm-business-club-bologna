/* =====================================================================
   BUSINESS CHECK-UP (2026-12-27) — questionario di Carlo Partipilo Papalia dentro la home (#check-up).
   Domande, risposte, punteggi e consigli sono quelli del file originale "Business_Checkup.html":
   non modificarli senza il suo ok. Lo stile è in strumenti.css.
   Prima delle domande si compilano i dati di base (nome, cognome, telefono, email) e, volendo, quelli facoltativi.
   Alla fine dati e risultato vanno insieme nella scheda "Business Check-up" del foglio iscrizioni
   (azione 'checkup' dello script Google). Se cambiano le domande, aggiornare anche CHECKUP_GRUPPI nel file .gs.
   ===================================================================== */
(function () {
/* ---------- contenuti originali di Carlo ---------- */
const groups=[['Strategia e visione', ['Hai definito per iscritto quali risultati vuoi raggiungere nei prossimi tre anni?','Predisponi ogni anno un piano aziendale con obiettivi economici e operativi?','I tuoi principali collaboratori conoscono gli obiettivi aziendali?','Hai individuato le caratteristiche che rendono la tua azienda preferibile ai concorrenti?','Dedichi periodicamente tempo alla pianificazione strategica?']],['Controllo economico e finanziario',['Con quale frequenza conosci il risultato economico aziendale?','Predisponi un budget economico annuale suddiviso per mese?','Confronti mensilmente i risultati effettivi con il budget?','Conosci il fatturato minimo necessario per coprire tutti i costi?','Conosci la marginalità delle principali linee di prodotto o servizio?','Disponi di un piano finanziario previsionale aggiornato per almeno tre mesi?','Monitori sistematicamente crediti scaduti e tempi di incasso?','Valuti preventivamente ritorno economico e impatto finanziario degli investimenti?','Se da domani non incassassi più nulla, per quanto tempo riusciresti a far fronte a tutti gli impegni finanziari con la liquidità attualmente disponibile?']],['Vendite',['Hai definito obiettivi commerciali misurabili?','Disponi di un sistema per monitorare le trattative in corso?','Conosci il tasso di conversione delle offerte in ordini?','Disponi di un metodo commerciale definito e replicabile?','Sviluppi sistematicamente nuovi clienti anche quando il lavoro non manca?']],['Marketing',['Hai identificato con precisione il cliente ideale?','Sai spiegare perché un cliente dovrebbe scegliere la tua azienda?','Svolgi attività di marketing con continuità?','Misuri le opportunità commerciali generate dal marketing?','Hai definito un budget di marketing e ne valuti i risultati?']],['Risorse umane',['Hai un metodo strutturato per selezionare collaboratori?','Ogni collaboratore conosce i risultati attesi?','Valuti periodicamente le prestazioni con criteri concreti?','Hai predisposto percorsi di formazione e crescita per le persone chiave?','Riesci ad attrarre e trattenere collaboratori di valore?']],['Organizzazione e produttività',['Hai definito un organigramma con ruoli e responsabilità chiari?','I principali processi sono descritti e condivisi?','Misuri la produttività delle principali attività operative?','Analizzi sistematicamente le cause degli errori ricorrenti?','Le riunioni si concludono con decisioni, responsabilità e scadenze?']],['Leadership',['Dedichi regolarmente tempo al confronto individuale con i principali collaboratori?','Riconosci e valorizzi i risultati positivi?','Affronti tempestivamente comportamenti e prestazioni inadeguate?','Quando un collaboratore sbaglia, valuti anche il tuo contributo alla situazione?','I collaboratori si sentono liberi di segnalare problemi e proporre soluzioni?']],['Autonomia dall’imprenditore',['Puoi assentarti per due settimane senza conseguenze operative significative?','I collaboratori possono prendere decisioni importanti senza continue autorizzazioni?','La maggior parte dei problemi operativi viene risolta senza il tuo intervento?','Esistono persone capaci di svolgere le principali funzioni che ricopri?','Dedichi una parte significativa del tempo allo sviluppo futuro anziché alla gestione quotidiana?']],['Risultati aziendali',['Il fatturato è cresciuto negli ultimi dodici mesi?','L’azienda produce utili soddisfacenti?','Rispetta regolarmente le scadenze finanziarie?','Il numero di clienti attivi sta aumentando?','Sei soddisfatto della qualità della tua vita da imprenditore?']]];
const qs=groups.flatMap(([g,arr],gi)=>arr.map((q,j)=>({g,gi,j,q})));
const generic=['No, per niente','In minima parte','Parzialmente','In buona parte','Sì, completamente'];const opts=x=>x.gi===1&&x.j===0?['Solo al bilancio annuale','Occasionalmente','Trimestralmente','Mensilmente, con ritardo','Mensilmente, entro il giorno 20']:x.gi===1&&x.j===8?['Meno di 15 giorni','Da 15 giorni a meno di un mese','Da uno a meno di due mesi','Da due a meno di tre mesi','Almeno tre mesi']:generic;
const actions=['Definisci tre obiettivi misurabili e condividili con i responsabili.','Introduci un cruscotto economico mensile e una previsione di cassa a 13 settimane.','Misura trattative, conversioni e attività di acquisizione ogni settimana.','Definisci il cliente ideale e misura le opportunità generate per canale.','Chiarisci risultati attesi e organizza colloqui periodici di sviluppo.','Mappa un processo critico e assegna responsabilità e indicatori.','Programma colloqui individuali e verifica gli impegni concordati.','Individua attività ricorrenti da delegare con criteri di verifica.'];
const status=s=>s<25?'Fortemente carente':s<50?'Prioritaria':s<70?'In sviluppo':s<85?'Ben strutturata':'Elevata maturità';
const color=s=>s<50?'#bd514a':s<70?'#b99a42':'#32865c';

/* ---------- pagina ---------- */
const app = document.getElementById('checkup-app');
if (!app) return;
const sezione = document.getElementById('check-up');
const answers = Array(qs.length).fill(null);
let i = 0, ultimoInvio = '', persona = null, riservaUsata = false;
const idCheckup = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

function mostra(html, report) {
  sezione.classList.toggle('con-report', !!report);
  app.innerHTML = html;
}
/* La pagina resta dov'è: si sposta solo se l'inizio del riquadro è uscito dallo schermo */
function allinea(sempre) {
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const y = app.getBoundingClientRect().top;
  if (sempre || y < 90 || y > innerHeight * .7) scrollTo({ top: scrollY + y - 110, behavior: fermo ? 'instant' : 'smooth' });
  const t = app.querySelector('[data-titolo]');
  if (t) t.focus({ preventScroll: true });
}

function start() {
  mostra('<div class="ck-box"><h3>Scopri le tue priorità</h3>' +
    '<p>49 domande, circa 10–12 minuti. Rispondi pensando alla situazione reale, non a quella desiderata.</p>' +
    '<p>Il risultato è un’autovalutazione orientativa, non una diagnosi professionale. Al termine i tuoi dati e le risposte vengono salvati da OSM Business Club Bologna.</p>' +
    '<form class="f ck-dati" id="form-checkup" novalidate><div class="msg" id="ck-msg" role="alert"></div><div class="row">' +
      campo('nome', 'Nome', 'Nome', 'autocomplete="given-name" required') + campo('cognome', 'Cognome', 'Cognome', 'autocomplete="family-name" required') +
      campo('telefono', 'Numero di telefono', 'Telefono', 'type="tel" autocomplete="tel" required') + campo('email', 'Email', 'Email', 'type="email" autocomplete="email" required') +
    '</div><details class="altri"><summary>Aggiungi altri dati <span class="opt">(facoltativi)</span></summary><div class="row">' +
      campo('azienda', 'Azienda', 'Azienda', 'autocomplete="organization"') +
      scelta('ruolo', 'Ruolo in azienda', 'Ruolo', elenco('g-ruolo')) + scelta('collaboratori', 'Collaboratori in azienda', 'Collaboratori', elenco('g-collaboratori')) +
      scelta('consulente', 'Consulente che ti ha invitato', 'Consulente', elenco('consulente')) +
    '</div><div class="fld"><label for="ck-note">Messaggio</label><textarea id="ck-note" name="Messaggio"></textarea></div></details>' +
    '<input class="hp" type="text" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<label class="check"><input type="checkbox" id="ck-privacy" required><span>Ho letto l\'<a href="#" data-privacy>informativa privacy</a> e acconsento al trattamento dei miei dati e delle mie risposte per il Business Check-up.</span></label>' +
    '<label class="check"><input type="checkbox" name="Ricontatto" value="Sì"><span>Vorrei essere ricontattato da OSM Business Club Bologna. <span class="opt">(facoltativo)</span></span></label>' +
    '<button type="submit" class="btn btn-dark" id="ck-inizia">Inizia il check-up</button></form></div>');
}
function campo(id, etichetta, nome, attributi) {
  return '<div class="fld"><label for="ck-' + id + '">' + etichetta + '</label><input id="ck-' + id + '" name="' + nome + '" ' + attributi + '></div>';
}
function scelta(id, etichetta, nome, opzioni) {
  return '<div class="fld"><label for="ck-' + id + '">' + etichetta + '</label><select id="ck-' + id + '" name="' + nome + '">' + opzioni + '</select></div>';
}
/* stesse voci dei moduli già in pagina: si aggiornano in un posto solo */
function elenco(id) { const s = document.getElementById(id); return s ? s.innerHTML : '<option value="">Seleziona</option>'; }

app.addEventListener('submit', function (e) {
  e.preventDefault();
  const f = e.target, msg = document.getElementById('ck-msg');
  function errore(testo, c) { msg.className = 'msg err'; msg.textContent = testo; c.focus(); }
  const campi = [['Nome', 'il nome'], ['Cognome', 'il cognome'], ['Telefono', 'il numero di telefono'], ['Email', "l'indirizzo email"]];
  for (const [n, testo] of campi) if (!f.elements[n].value.trim()) return errore('Inserisci ' + testo + '.', f.elements[n]);
  if (f.elements.Telefono.value.replace(/\D/g, '').length < 6) return errore('Controlla il numero di telefono: sembra incompleto.', f.elements.Telefono);
  if (!f.elements.Email.checkValidity()) return errore("Controlla l'indirizzo email: sembra incompleto.", f.elements.Email);
  const ok = document.getElementById('ck-privacy');
  if (!ok.checked) return errore("Per iniziare serve il consenso all'informativa privacy.", ok);
  persona = {};
  new FormData(f).forEach(function (v, k) { persona[k] = String(v).trim(); });
  persona.Ricontatto = persona.Ricontatto || 'No';
  render(); allinea(true);
});

function render() {
  const x = qs[i];
  mostra('<div class="ck-box"><div class="ck-testa"><span>' + x.g + '</span><span>Domanda ' + (i + 1) + ' di ' + qs.length + '</span></div>' +
    '<progress max="' + qs.length + '" value="' + answers.filter(a => a !== null).length + '" aria-label="Domande completate"></progress>' +
    '<fieldset><legend tabindex="-1" data-titolo>' + x.q + '</legend>' +
    opts(x).map((o, j) => '<label class="ck-op"><input type="radio" name="ck" value="' + j + '"' + (answers[i] === j ? ' checked' : '') + '><span>' + o + '</span></label>').join('') +
    '</fieldset><div class="ck-nav"><button type="button" class="btn btn-outline" data-ck="indietro"' + (i === 0 ? ' disabled' : '') + '>Indietro</button>' +
    '<button type="button" class="btn btn-dark" data-ck="avanti"' + (answers[i] === null ? ' disabled' : '') + '>' + (i === qs.length - 1 ? 'Vedi il report' : 'Avanti') + '</button></div></div>');
}

function bar(n, s) {
  return '<div class="ck-riga"><div><span>' + n + '</span><b>' + s + '/100</b></div><div class="ck-barra"><i style="width:' + s + '%;background:' + color(s) + '"></i></div></div>';
}

function calcola() {
  const scores = groups.slice(0, 8).map(([g], gi) => {
    const a = answers.filter((_, k) => qs[k].gi === gi);
    return { g, gi, s: Math.round(a.reduce((a, b) => a + b, 0) / a.length * 25) };
  }).sort((a, b) => a.s - b.s);
  return { scores, total: Math.round(scores.reduce((a, b) => a + b.s, 0) / 8), cash: answers[qs.findIndex(x => x.gi === 1 && x.j === 8)] };
}

function report() {
  const { scores, total, cash } = calcola();
  mostra(
    '<div class="ck-box ck-indice"><div><h3 tabindex="-1" data-titolo>Indice di maturità gestionale: ' + total + '/100</h3><p class="ck-stato">' + status(total) + '</p>' +
      '<p class="ck-legenda">Rosso: sotto 50 · Oro: 50–69 · Verde: da 70</p></div><div>' + scores.map(x => bar(x.g, x.s)).join('') + '</div></div>' +
    (cash < 4 ? '<div class="ck-box ck-avviso"><h3>Attenzione alla liquidità</h3><p>La riserva dichiarata è inferiore al riferimento prudenziale di tre mesi. Verifica le scadenze e il fabbisogno di cassa indipendentemente dal punteggio medio.</p></div>' : '') +
    '<div class="ck-due"><div class="ck-box"><h3>Tre aree da approfondire</h3>' + scores.slice(0, 3).map(x => '<h4>' + x.g + ' · ' + x.s + '/100</h4><p>' + actions[x.gi] + '</p>').join('') + '</div>' +
    '<div class="ck-box"><h3>Le tre aree con punteggio più alto</h3>' + scores.slice(-3).reverse().map(x => '<h4>' + x.g + ' · ' + x.s + '/100</h4><p>' + status(x.s) + '</p>').join('') + '</div></div>' +
    '<div class="ck-box"><h3>Risultati aziendali dichiarati</h3>' + qs.map((x, k) => x.gi === 8 ? bar(x.q, answers[k] * 25) : '').join('') + '<p class="ck-legenda">Questi risultati non concorrono all’indice gestionale.</p></div>' +
    '<div class="ck-box"><h3>Piano di lavoro: 90 giorni</h3><div class="ck-piano">' + scores.slice(0, 3).map((x, j) => '<div><h4>Giorni ' + (j * 30 + 1) + '–' + ((j + 1) * 30) + '</h4><p>' + actions[x.gi] + ' Definisci un responsabile, una scadenza e una misura del risultato.</p></div>').join('') + '</div>' +
      '<p class="ck-legenda">Indicazioni automatiche orientative, da verificare nel contesto aziendale.</p>' +
      '<div class="ck-nav"><button type="button" class="btn btn-outline" data-ck="rivedi">Rivedi risposte</button><button type="button" class="btn btn-dark" data-ck="stampa">Stampa / salva PDF</button></div></div>', true);
  salva();
}

/* Dati e risultato nel foglio. Chi rivede le risposte aggiorna la propria riga (stesso id), non ne crea un'altra.
   Se l'invio non riesce il report si vede comunque.
   RISERVA: se lo script su Google non conferma di aver salvato i contatti (versione vecchia o errore),
   nome, contatti e punteggio arrivano al Club via mail con Web3Forms, una volta sola. */
function salva() {
  const r = answers.join('');
  if (persona.botcheck || r === ultimoInvio || typeof CONFERMA_URL === 'undefined' || !CONFERMA_URL) return;
  ultimoInvio = r;
  fetch(CONFERMA_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({}, persona, { azione: 'checkup', sede: 'bologna', id: idCheckup, risposte: answers }))
  }).then(function (x) { return x.json(); }).then(function (x) {
    if (!x.ok || x.url !== 'contatti') throw new Error(x.messaggio);
  }).catch(riserva);
}
function riserva() {
  ultimoInvio = '';
  if (riservaUsata) return;
  riservaUsata = true;
  const c = calcola(), d = { access_key: WEB3FORMS_KEY, subject: 'Business Check-up compilato: ' + persona.Nome + ' ' + persona.Cognome + ' (non salvato nel foglio)', from_name: 'Sito OSM Business Club Bologna' };
  Object.keys(persona).forEach(function (k) { if (k !== 'botcheck') d[k] = persona[k]; });
  d['Indice di maturità gestionale'] = c.total + '/100 · ' + status(c.total);
  c.scores.forEach(function (x) { d[x.g] = x.s + '/100'; });
  fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
    .catch(function () { riservaUsata = false; });
}

app.addEventListener('change', function (e) {
  if (e.target.name !== 'ck') return;
  answers[i] = Number(e.target.value);
  app.querySelector('[data-ck="avanti"]').disabled = false;
});
app.addEventListener('click', function (e) {
  const b = e.target.closest('[data-ck]');
  if (!b) return;
  const cosa = b.getAttribute('data-ck');
  if (cosa === 'stampa') return stampa();
  if (cosa === 'indietro' && i > 0) i--;
  if (cosa === 'rivedi') i = 48;
  if (cosa === 'avanti') {
    if (answers[i] === null) return;
    if (i === qs.length - 1) { report(); return allinea(true); }
    i++;
  }
  render(); allinea(cosa === 'rivedi');
});

/* Si stampa solo il report, non tutta la home */
function stampa() {
  document.body.classList.add('stampa-checkup');
  addEventListener('afterprint', function () { document.body.classList.remove('stampa-checkup'); }, { once: true });
  print();
}
start();
})();
