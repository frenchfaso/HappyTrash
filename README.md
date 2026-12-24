# Happy Trash

[Gioca su GitHub Pages](https://frenchfaso.github.io/HappyTrash/)

Apri [HappyTrash.html](./HappyTrash.html) in un browser moderno. Grafica, font e audio sono inclusi e funzionano offline. Su telefono gioca in orizzontale. Con WebGL 2 sono disponibili i modelli 3D. In sua assenza il gioco usa una grafica semplificata.

## Installazione e gioco offline

Apri il link HTTPS con una connessione attiva e lascia completare il primo caricamento. Su iPhone e iPad usa Safari, Condividi e Aggiungi alla schermata Home. Su Chrome usa Installa app o Aggiungi a schermata Home. Avvia il gioco dall’icona e provalo in modalità aereo. Il browser può liberare lo spazio offline se il dispositivo è pieno. I progressi sono locali e separati da quelli del server Wi-Fi e del file HTML.

Ogni push su main esegue i test e pubblica solo dist con GitHub Actions. La build genera le icone dal bidone giallo, il manifest e il service worker di Google Workbox. I file del gioco, i font, il worker MIDI, il SoundFont e gli ambienti sono disponibili offline. Gli aggiornamenti entrano in uso dopo la chiusura delle finestre della versione precedente. Per provare la PWA in locale usa npm run build e poi npx vite preview su localhost. L’indirizzo HTTP della LAN resta utile per partite online.

## Comandi

Trascina verso sinistra e in basso, poi rilascia. Puoi cominciare il gesto in qualsiasi punto libero dello schermo. Con la tastiera usa le frecce per mirare, Maiusc per regolare la precisione, spazio per lanciare ed Esc per la pausa. Durante la pausa puoi consultare la guida ai rifiuti o tornare alla mappa. Il mirino con la scintilla indica un tiro preciso, indipendentemente dal tipo di rifiuto. Riporta il dito al punto di partenza per annullare il tiro. Se l’obiettivo diventa irraggiungibile, puoi riprovare subito con la freccia circolare o completare i tiri come allenamento.

L'audio si attiva al primo gesto. Il pulsante con la sigla della lingua apre il selettore per inglese, italiano, tedesco, spagnolo, francese, russo e cinese semplificato. La modalità automatica sceglie la prima lingua disponibile fra quelle del browser, con l’inglese come ripiego. La selezione manuale rimane attiva finché non scegli di nuovo la modalità automatica. Il gioco conserva stelle, foglie, record e preferenze nella memoria locale del browser quando disponibile. Le regole di raccolta riprendono il cartello del lungolago fornito come riferimento.

## Cinque tappe, 15 livelli

Scegli una località sulla mappa e poi uno dei tre livelli. Il bersaglio su ogni pulsante indica quanti centri servono sui tiri disponibili. Gioca riparte dal primo livello incompleto. Ogni livello ha un record, una foglia e tre stelle, per un totale di 15 foglie e 45 stelle. I progressi della versione a cinque livelli vengono trasferiti alla prima sfida della località corrispondente. Le località già accessibili restano aperte e il salvataggio originale è conservato.

| Tappa | Livelli | Centri / tiri | Sfida |
| --- | --- | --- | --- |
| Lungolago | 1–3 | 2/3 · 3/4 · 3/4 | Distanza, secondo bidone e primo palo |
| Porto vecchio | 4–6 | 3/4 · 4/6 · 4/6 | Pedane, boa e doppio ormeggio |
| Spiaggia del surf | 7–9 | 4/6 · 5/7 · 5/7 | Tavola, vela e salvagente |
| Prato sul lago | 10–12 | 5/7 · 6/8 · 6/8 | Quattro bidoni e l’arrivo dell’aquilone |
| Baia al tramonto | 13–15 | 6/8 · 7/9 · 8/9 | Cinque bidoni e fino a tre ostacoli insieme |

Le ambientazioni 3D riprendono il pavé della [passeggiata di Torbole](https://www.garda-see.com/it/localita/torbole-nago), la banchina e la Casa del Dazio del [porticciolo](https://www.gardatrentino.it/it/info/il-porticciolo-di-torbole-_13656), i ciottoli e il prato di [Al Cor](https://www.camping-al-cor.it/de). La quinta tappa si gioca su un pontile al tramonto. Sul lago passa anche una tavola da pump foil senza vela. Ciclista, anatre e cigno possono coprire per un attimo la visuale senza deviare i lanci.

La colonna sonora comprende sei temi originali di ispirazione caraibica, con steelpan, basso e accordi in levare. Il menu usa `midi/0.mid` e le cinque località usano i file da `midi/1.mid` a `midi/5.mid`. Ogni tema dura 16 battute a 112 BPM. Al cambio di scena la nuova traccia entra sul battito con una dissolvenza incrociata a potenza costante di due battiti (1,07 secondi). I vecchi MP3 in `music/` restano in archivio e sono esclusi dalla build.

Le registrazioni di Sound sono state trascritte in MIDI con Basic Pitch e analisi degli attacchi. [SpessaSynth Core](https://github.com/spessasus/spessasynth_core) esegue ciascun MIDI in un Web Worker al cambio di scena. Web Audio ripete il risultato in stereo. Il banco compresso `midi/Garda.sf3` contiene una selezione di strumenti di [GeneralUser GS 2.0.3](https://github.com/mrbumpy409/GeneralUser-GS) di S. Christian Collins. Nella [licenza](./midi/LICENSE.txt) l’autore segnala che l’origine di alcuni campioni non è interamente documentata.

Ogni località ha un ambiente sonoro distinto di 19 secondi in stereo nei file Ogg Vorbis in `ambience/`. Le onde del lungolago, gli ormeggi del porto, gli spruzzi sulla spiaggia, il vento sul prato e l’acqua sotto il pontile seguono il comando degli effetti sonori. Disattiva solo la musica per giocare con i suoni del lago. Gli ambienti e le musiche sono stati generati con Sound e adattati per la riproduzione continua.

Il catalogo riprende i 24 disegni sopra i bidoni del cartello, comprese le due varianti di bottiglia in vetro e le due lattine. I sacchi domestici barrati sono esclusi.

Gli oggetti escono in ordine casuale. Quando compare un nuovo bidone, il primo rifiuto appartiene alla sua categoria. Rigiocando subito si ripete la stessa sequenza. Un impatto elimina un ostacolo fisso al costo di un tiro.

- Dal terzo livello puoi toccare la pallina o premere B per caricarla al posto del rifiuto. Tocca di nuovo per annullare. La pallina si consuma al lancio anche se manchi il bersaglio. Può eliminare un solo ostacolo, anche l’aquilone in movimento, lascia intatti serie e tiri e non raccoglie la foglia. Se completi il livello senza usarla ricevi 150 punti extra. Le stelle dipendono solo dai tiri con i rifiuti.
- Un bidone sbagliato risputa il rifiuto e il tiro è perso.
- Ogni rifiuto nel bidone giusto vale 100 punti, con altri 50 per un centro preciso.
- Dal secondo centro consecutivo il bonus serie aumenta di 25 punti per tiro, fino a 100.
- Attraversa la foglia dorata e centra il bidone corretto nello stesso tiro per 200 punti extra, una volta per livello. Completa il livello per conservarla sulla mappa.
- Se raggiungi l'obiettivo ottieni tre stelle senza errori, due con un errore e una con due errori.

## Prova in Wi-Fi

Sul Mac usa `npm run lan` e apri su iPad l’indirizzo indicato, con entrambi i dispositivi sulla stessa rete. Dopo `npm run build` il server usa la versione web in `dist/`. Il browser scarica il motore audio al primo utilizzo e l’ambiente di ciascun livello solo quando serve. Se manca la build web, il server usa il file autonomo HappyTrash.html. Premi Ctrl+C per fermarlo.

Con FFmpeg installato, `npm run lan` prepara anche sei MP3 di riserva dai MIDI e dallo stesso SoundFont. Restano nella cache locale `tools/.runs/lan-audio/`. Se il sintetizzatore restituisce silenzio, segnala un errore o impiega più di cinque secondi, il browser richiede la traccia di riserva al Mac. Il file offline e la cartella statica `dist/` non includono questi MP3.

Per provare direttamente la riproduzione di riserva, aggiungi `?audio=compat` all'indirizzo Wi-Fi. Con `?meter` puoi vedere il picco del solo canale musicale dopo il primo tocco. Per provare entrambi usa `?audio=compat&meter`. Il misuratore usa il segnale del gioco e non accede al microfono.

## Sviluppo

Usa Node 22.12+ e npm. Esegui `npm ci` e `npm run dev`. Con `npm test` controlli la raggiungibilità di bersagli e bonus con gli ostacoli presenti, il margine di mira su tre formati touch, il punteggio, le sequenze di rifiuti, la costruzione dei modelli e la riproduzione dei sei MIDI, dei cinque ambienti e delle dissolvenze. Con `npm run build` generi sia la cartella statica dist sia il file autonomo HappyTrash.html con le licenze delle librerie, dei font e del banco sonoro.

La simulazione su XY mantiene Z costante. Anteprima e lancio condividono la stessa parabola. Il gioco calcola direttamente l’istante di contatto con il terreno e i bidoni. Per foglie e ostacoli campiona solo il tratto vicino all’oggetto a 240 passi al secondo, poi affina il primo contatto per bisezione. I rimbalzi successivi sono visivi e non assegnano altri punti. Three.js gestisce camera prospettica, materiali toon e scena 3D. Il gioco rispetta la preferenza di sistema per la riduzione del movimento della camera.

## Confronto delle prestazioni

I confronti richiedono il commit locale originale `ca8e08d`. Non cambiano il branch attivo o i salvataggi.

- `npm run bench` confronta il tempo per le traiettorie dei 15 livelli, con due prove di riscaldamento e la mediana delle cinque successive.
- `npm run bench:render` prepara le due versioni per il confronto grafico. Esegui `npm run dev` e apri `/tools/compare.html` sul server Vite. Ricarica dopo un cambio di dimensioni. Sotto i 1000 pixel di larghezza la densità di rendering è 2, altrimenti 1. Ripeti la preparazione se modifichi i sorgenti.

Il test grafico riproduce gli stessi 72 fotogrammi nelle configurazioni originali 3 e 5. Mostra le mediane del tempo di invio dei comandi e dell’intervallo tra fotogrammi, le medie delle chiamate e dei triangoli, i MiB dei buffer geometrici visibili e lo scarto assoluto medio RGBA dell’ultimo fotogramma WebGL. I MiB escludono texture e render target. La colonna `burst ms` misura il tempo per fotogramma in cinque serie da 12 render con lettura finale dalla GPU. Questo dato varia con il carico della macchina. La simulazione dello schermo mobile usa la GPU del computer.
