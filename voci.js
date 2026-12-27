/* LE VOCI DEL CLUB (2026-12-25)
   Interviste video su YouTube, mostrate nella home (tutte) e nella pagina del Business Show a cui si riferiscono.
   Per aggiungere un'intervista: una riga nella lista VOCI qui sotto + l'anteprima verticale "voce-nome-cognome.jpg"
   (540x960) accanto a questo file. Ricordarsi anche il blocco VideoObject (dati per Google) nelle pagine.
   - id:      il codice del video YouTube (la parte dopo /shorts/ o dopo watch?v=)
   - nome:    nome e cognome dell'intervistato
   - ruolo:   ruolo e azienda (se vuoto non compare)
   - evento:  data dell'evento AAAA-MM-GG: la pagina dell'evento mostra solo le sue interviste
   - quando:  testo che compare sotto il nome
   - foto:    anteprima verticale
   - presentazione: true = video di presentazione del Club (Carlo, fondatore). NON compare tra le interviste,
                    salvo nei riquadri con data-con-presentazione (pagina generale Business Show), dove viene per primo.
                    Il riquadro <div data-presentazione> (home) mostra solo i video di presentazione.
   - inizio:  (facoltativo) secondo da cui far partire il video nei riquadri con data-con-presentazione
              (es. la parte in cui Carlo parla del Business Show). Vuoto = dall'inizio.
   La pagina indica cosa mostrare con <div data-voci> (tutte) o <div data-voci="2026-11-27"> (solo quell'evento).
   Il video di YouTube si carica solo quando si preme play: la pagina resta leggera. */
var VOCI = [
  { id: 'ZmZ0YRHxOIw', nome: 'Carlo Partipilo Papalia', ruolo: 'Fondatore di OSM Business Club Bologna', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-carlo-partipilo-papalia.jpg', presentazione: true, inizio: 0 },
  { id: 'SxHHR5RD6YA', nome: 'Isabella Mainenti', ruolo: 'Socia e agente immobiliare, Le Chiavi di Casa', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-isabella-mainenti.jpg' },
  { id: 'uOm6I5b7W-0', nome: 'Ludovica Nosari', ruolo: 'Gestoria Fabbricati', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-ludovica-nosari.jpg' },
  { id: 'tWUYlwhCqBo', nome: 'Vittorio Pasello', ruolo: 'Pasello Trattamenti Termici S.r.l.', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-vittorio-pasello.jpg' }
];

(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function scheda(v, inizio) {
    return '<figure class="voce' + (v.presentazione ? ' voce-presentazione' : '') + '">' +
        '<button type="button" class="voce-play" data-yt="' + esc(v.id) + '" data-inizio="' + esc(inizio || 0) + '" data-titolo="' + esc((v.presentazione ? 'Presentazione del Club: ' : 'Intervista a ') + v.nome) + '" aria-label="' + esc((v.presentazione ? 'Guarda la presentazione del Club di ' : 'Guarda l\'intervista a ') + v.nome) + '">' +
          '<img src="' + esc(v.foto) + '" alt="' + esc(v.nome) + '" width="540" height="960" loading="lazy" decoding="async">' +
          '<span class="voce-icona" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>' +
        '</button>' +
        '<figcaption><b>' + esc(v.nome) + '</b>' + (v.ruolo ? '<span>' + esc(v.ruolo) + '</span>' : '') + '<small>' + esc(v.quando) + '</small></figcaption>' +
      '</figure>';
  }

  /* interviste: <div data-voci> (tutte) o data-voci="AAAA-MM-GG" (solo quell'evento);
     la presentazione del Club entra (per prima) solo dove c'è data-con-presentazione */
  document.querySelectorAll('[data-voci]').forEach(function (box) {
    var filtro = box.getAttribute('data-voci');
    var conPres = box.hasAttribute('data-con-presentazione');
    var lista = VOCI.filter(function (v) { return (!filtro || v.evento === filtro) && (!v.presentazione || conPres); });
    lista.sort(function (a, b) { return (b.presentazione ? 1 : 0) - (a.presentazione ? 1 : 0); });
    var sezione = box.closest('section');
    if (!lista.length) { if (sezione) sezione.hidden = true; return; }
    box.innerHTML = lista.map(function (v) { return scheda(v, conPres && v.presentazione ? v.inizio : 0); }).join('');
  });

  /* presentazione del Club (home): <div data-presentazione> */
  document.querySelectorAll('[data-presentazione]').forEach(function (box) {
    var lista = VOCI.filter(function (v) { return v.presentazione; });
    var sezione = box.closest('section');
    if (!lista.length) { if (sezione) sezione.hidden = true; return; }
    box.innerHTML = lista.map(function (v) { return scheda(v, 0); }).join('');
  });

  /* al clic l'anteprima diventa il video YouTube */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.voce-play');
    if (!b) return;
    var id = encodeURIComponent(b.getAttribute('data-yt'));
    /* pagina aperta dal PC (file://): YouTube rifiuta il player incorporato (errore 153, manca l'indirizzo del sito),
       quindi il video si apre direttamente su YouTube. Online il video parte dentro la pagina. */
    if (location.protocol === 'file:') { window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); return; }
    var f = document.createElement('iframe');
    var inizio = parseInt(b.getAttribute('data-inizio'), 10) || 0;
    f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1' + (inizio ? '&start=' + inizio : '') + '&origin=' + encodeURIComponent(location.origin);
    f.title = b.getAttribute('data-titolo');
    f.referrerPolicy = 'strict-origin-when-cross-origin';   /* YouTube vuole sapere da che sito viene il video, altrimenti errore 153 */
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
    f.allowFullscreen = true;
    f.className = 'voce-video';
    b.replaceWith(f);
  });
})();
