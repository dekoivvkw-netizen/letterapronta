# LetteraPronta

Lettere formali in italiano (disdetta, reclamo, rimborso volo, recesso 14 giorni, diffida, sollecito, GDPR) generate dall'AI in 30 secondi, gratis e senza registrazione. Mobile-first.

## Perché
Ogni mese migliaia di persone cercano su Google "fac simile lettera disdetta palestra", "lettera reclamo bolletta", "rimborso volo ritardo". LetteraPronta dà subito una lettera personalizzata e pronta per PEC o raccomandata. Ogni tipo di lettera ha la sua pagina indicizzabile (`/disdetta-palestra`, `/rimborso-volo`, ...) e c'è una `sitemap.xml`.

## Modello di ricavo (previsto)
- Free: 15 lettere al giorno per IP.
- Pro (presto): 4,90 €/mese o 2,90 € a lettera: PDF impaginato, archivio, promemoria e invio PEC dal sito.
- In seguito: affiliazioni con provider PEC e raccomandata online.

## Tecnica
- Node.js ≥ 20, **zero dipendenze** (`node:http` + `fetch`), nessun database, nessun dato salvato.
- AI: Gemini (`GEMINI_API_KEY` come variabile d'ambiente, mai nel repo). Modelli di riserva in `GEMINI_MODELS`.
- Sicurezza: validazione dell'input (whitelist dei tipi, lunghezze massime, body ≤ 8 KB), controllo dell'Origin, CSP rigida (niente script inline), rate limit per IP (5 ogni 10 minuti, 15 al giorno) più un tetto globale giornaliero (`GLOBAL_DAILY_CAP`, default 300) per proteggere la chiave gratuita, prompt con protezione dalla prompt injection. Nessun endpoint admin.

## Variabili d'ambiente
| Nome | Note |
|---|---|
| GEMINI_API_KEY | obbligatoria per la generazione |
| SITE_URL | URL pubblico (canonical/sitemap/controllo Origin) |
| GLOBAL_DAILY_CAP | facoltativa, default 300 |
| GEMINI_MODELS | facoltativa, lista separata da virgole |

## Sviluppo
```
GEMINI_API_KEY=... npm start   # http://localhost:10000
npm test
```

## Deploy
Render free, runtime Node: build `npm install`, start `npm start`, health check `/healthz`.
