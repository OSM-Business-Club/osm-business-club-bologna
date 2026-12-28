/* =====================================================================
   ELENCO DELLE GUIDE DEL CLUB — unico posto da aggiornare quando esce una guida nuova.
   Lo leggono la home ("La Guida del mese"), guide.html, la pagina di ogni guida E lo script Google
   (che da qui prende titolo e PDF per la mail): per una guida nuova NON serve ripubblicare lo script.

   Per aggiungere una guida:
   1. salvare accanto a questo file il PDF, l'immagine del libro (mockup) e la pagina dedicata;
   2. aggiungere qui sotto un blocco tra parentesi graffe, separato da una virgola;
   3. aggiungere la pagina in sitemap.xml e llms.txt.
   La guida con la data più recente diventa da sola "La Guida del mese"; con una data futura resta nascosta fino a quel giorno.
   ATTENZIONE: usare solo virgolette doppie "così", senza commenti dentro l'elenco (lo script Google lo legge come dati).
   - scheda: nome della scheda nel foglio Google in cui finiscono i contatti di questa guida
   ===================================================================== */
var GUIDE = [
  {
    "id": "scelta-consulente-2027",
    "data": "2026-12-27",
    "tema": "Consulenza",
    "titolo": "A chi affideresti il futuro della tua azienda?",
    "sottotitolo": "20 principi per scegliere il consulente aziendale giusto e ottenere il massimo dalla consulenza.",
    "autore": "Carlo Partipilo Papalia",
    "pagine": 28,
    "punti": ["Come riconoscere un consulente competente", "Le 10 domande da fare prima di firmare", "Una scheda per valutare e confrontare i consulenti", "Quando è giusto cambiare consulente"],
    "pagina": "guida-scelta-consulente-2027.html",
    "file": "guida-scelta-consulente-2027.pdf",
    "nomeAllegato": "Guida alla scelta del consulente 2027.pdf",
    "copertina": "guida-scelta-consulente-2027-mockup.webp",
    "scheda": "Guida consulente 2027"
  }
];
