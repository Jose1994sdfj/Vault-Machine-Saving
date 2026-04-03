# VAULT — Reto de Ahorro 100 Días

PWA para registrar tu reto de ahorro diario. Funciona offline, instálable en Android e iOS.

## Stack
- HTML / CSS / JS vanilla — sin frameworks
- Chart.js para gráficas
- PWA (Service Worker + Web App Manifest)
- Deploy en Vercel

## Estructura
```
vault/
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── data.js
│   ├── sw.js
│   ├── manifest.json
│   ├── favicon.ico
│   └── icons/
│       ├── icon-72.png
│       ├── icon-96.png
│       ├── icon-128.png
│       ├── icon-144.png
│       ├── icon-152.png
│       ├── icon-192.png
│       ├── icon-384.png
│       └── icon-512.png
└── vercel.json
```

## Deploy en Vercel

### Opción 1 — Vercel CLI
```bash
npm i -g vercel
vercel --prod
```
Cuando pregunte el directorio raíz escribe: `public`

### Opción 2 — GitHub + Vercel (recomendado)
1. Sube este repo a GitHub
2. Entra a vercel.com → New Project → importa el repo
3. En **Root Directory** pon `public`
4. Framework Preset: `Other`
5. Click en Deploy

## Instalar como app nativa

### Android (Chrome)
1. Abre la URL en Chrome
2. Menú → "Añadir a pantalla de inicio"
3. Confirmar — aparece como app nativa

### iOS (Safari)
1. Abre la URL en Safari
2. Botón compartir → "Añadir a pantalla de inicio"
3. Confirmar — aparece como app nativa

## Paleta de colores
| Token | Hex | Uso |
|-------|-----|-----|
| `--ink` | `#0021B2` | Fondo base |
| `--ink2` | `#002BE7` | Superficies / cards |
| `--slate` | `#2E3F4D` | Superficies alternativas |
| `--cyan` | `#00F0FF` | Acento primario / CTAs |
| `--green` | `#00E676` | Éxito / días completados |
| `--blue-light` | `#71B8F2` | Texto secundario / muted |

Todos los combos son AA o AAA certificados (WCAG 2.1).
