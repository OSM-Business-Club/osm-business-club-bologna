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
   La pagina indica cosa mostrare con <div data-voci> (tutte) o <div data-voci="2026-11-27"> (solo quell'evento).
   Il video di YouTube si carica solo quando si preme play: la pagina resta leggera. */
var VOCI = [
  { id: 'SxHHR5RD6YA', nome: 'Isabella Mainenti', ruolo: 'Socia e agente immobiliare, Le Chiavi di Casa', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-isabella-mainenti.jpg' },
  { id: 'uOm6I5b7W-0', nome: 'Ludovica Nosari', ruolo: 'Gestoria Fabbricati', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-ludovica-nosari.jpg' },
  { id: 'tWUYlwhCqBo', nome: 'Vittorio Pasello', ruolo: 'Pasello Trattamenti Termici S.r.l.', evento: '2026-11-27', quando: 'Business Show · 27 novembre 2026', foto: 'voce-vittorio-pasello.jpg' }
];

(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  document.querySelectorAll('[data-voci]').forEach(function (box) {
    var filtro = box.getAttribute('data-voci');
    var lista = VOCI.filter(function (v) { return !filtro || v.evento === filtro; });
    var sezione = box.closest('section');
    if (!lista.length) { if (sezione) sezione.hidden = true; return; }
    box.innerHTML = lista.map(function (v) {
      return '<figure class="voce">' +
        '<button type="button" class="voce-play" data-yt="' + esc(v.id) + '" data-titolo="' + esc('Intervista a ' + v.nome) + '" aria-label="' + esc('Guarda l\'intervista a ' + v.nome) + '">' +
          '<img src="' + esc(v.foto) + '" alt="' + esc(v.nome) + '" width="540" height="960" loading="lazy" decoding="async">' +
          '<span class="voce-icona" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>' +
        '</button>' +
        '<figcaption><b>' + esc(v.nome) + '</b>' + (v.ruolo ? '<span>' + esc(v.ruolo) + '</span>' : '') + '<small>' + esc(v.quando) + '</small></figcaption>' +
      '</figure>';
    }).join('');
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
    f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&origin=' + encodeURIComponent(location.origin);
    f.title = b.getAttribute('data-titolo');
    f.referrerPolicy = 'strict-origin-when-cross-origin';   /* YouTube vuole sapere da che sito viene il video, altrimenti errore 153 */
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
    f.allowFullscreen = true;
    f.className = 'voce-video';
    b.replaceWith(f);
  });
})();
