# 60 Seconds Duel
## Struttura
- public/js/domain: regole, numeri italiani, cronometri (nessun accesso al browser)
- public/js/services: microfono e suoni
- public/js/ui: disegno dello schermo
- public/js/controller: stati della partita (countdown, gioco, pausa, fine)
- public/js/main.js: collega i pulsanti; tests/: test automatici

## Avvio in locale (Ubuntu su Windows)
    cd 60-seconds-duel
    python3 -m http.server 8000 -d public
Apri http://localhost:8000 in **Chrome su Windows** (non fare doppio clic su index.html).
Test (Node 20+): `node --test`

## Pubblicazione su Render
1. Carica la cartella su un repository GitHub.
2. Render > New > Static Site > scegli il repository.
3. Build Command: vuoto. Publish Directory: `public`.
Render usa HTTPS, richiesto per il microfono.

## Browser
Consigliato Google Chrome aggiornato su PC. Gli altri browser non sono garantiti.

## Limiti del riconoscimento vocale
- Chrome invia l'audio a un servizio online: serve Internet.
- Il risultato arriva con un piccolo ritardo, che scorre sul cronometro.
- Non distingue le voci: l'avversario deve stare in silenzio.
- Rumore e pronuncia possono causare errori.
- Durante le brevi riattivazioni il cronometro è fermo e la voce può non essere colta: ripetere.

## Prova manuale (con microfono vero)
Risposta giusta e sbagliata, silenzio per 15 s, pausa, microfono bloccato, Internet staccato, fine del tempo.
