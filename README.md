# Partypics

Fotos und Videos einer Hochzeit oder Feier sammeln, per QR-Code teilen und live auf die Leinwand bringen. Die App läuft mit Node.js, einer SQLite-Datei und einem S3-kompatiblen Speicher. Lokal ist das MinIO, später zum Beispiel Hetzner Object Storage oder Cloudflare R2.

## Start

Voraussetzungen: Node.js 22 oder neuer. Für den lokalen Speicher Docker.

```bash
copy .env.example .env
```

In der `.env` ein eigenes `ADMIN_PASSWORD` setzen. Für Handys im WLAN `APP_URL` auf die Adresse dieses Rechners stellen, zum Beispiel `http://192.168.1.20:3000`. `localhost` funktioniert nur auf dem Rechner selbst.

```bash
docker compose up -d
npm install
npx prisma migrate dev
npm run storage:init
npm run dev
```

Admin: [http://localhost:3000/admin](http://localhost:3000/admin)

Die MinIO-Konsole liegt auf Port 9001. Die Zugangsdaten stehen in `docker-compose.yml` und passen zu den Vorgaben in `.env.example`. Vor dem Einsatz im Netz Passwort und S3-Schlüssel ändern. Wenn das MinIO-Image nicht mehr verfügbar ist, trägt ihr in dieselben `S3_`-Variablen einen anderen S3-kompatiblen Dienst ein.

Falls `prisma generate` die Engines nicht lädt, die Install-Skripte einmal erlauben:

```bash
npm install-scripts approve prisma @prisma/client @prisma/engines sharp
```

## Ablauf

1. Im Admin ein Album anlegen.
2. QR-Code drucken oder als PNG speichern. Der Code zeigt auf `/album/[slug]`.
3. Gäste laden ohne Konto Fotos und Videos hoch. Originale gehen per Presigned URL direkt in den Speicher, der Server baut daraus ein WebP-Vorschaubild.
4. Die Diashow unter `/album/[slug]/live` holt neue Bilder alle paar Sekunden und zeigt den QR-Code in der Ecke.
5. Im Admin liegen alle Originale als ZIP.

Der Album-Link ist der Zugang für Gäste. Wer ihn hat, kann hochladen.

## Debian-Container

Auf dem Server Node.js 22, Git und die üblichen Build-Werkzeuge installieren. Die `.env` nicht aus dem Repository nehmen, sondern von diesem Rechner kopieren. `APP_URL` ist die Adresse, die Gäste und der QR-Code benutzen. Der S3-Server muss vom Container und von den Handys erreichbar sein.

```bash
sudo apt update
sudo apt install -y ca-certificates curl git build-essential
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
git clone https://github.com/Boede89/partypics.git
cd partypics
cp .env.example .env
nano .env
npm install
npm install-scripts approve prisma @prisma/client @prisma/engines sharp
npx prisma migrate deploy
npm run build
npm start
```

Die App hört danach auf Port 3000. Die SQLite-Datei liegt unter `prisma/dev.db` und sollte erhalten bleiben, wenn der Container neu aufgesetzt wird.

## Umzug in die Cloud

Die Datenbank ist die Datei `prisma/dev.db`. Den Ordner und die `.env` mitnehmen, dann:

```bash
npm install
npx prisma migrate deploy
npm run build
npm start
```

Für den Speicher nur die Variablen `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET` und `S3_FORCE_PATH_STYLE` tauschen. Der Bucket bleibt privat. CORS muss `PUT` und `GET` vom Browser aus erlauben; `npm run storage:init` versucht das zu setzen. `APP_URL` wird die öffentliche Adresse, damit gedruckte QR-Codes stimmen.

SQLite reicht für ein Fest auf einem Rechner. Mehrere App-Server brauchen später Postgres; das Schema ist dafür klein gehalten.
