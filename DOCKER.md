# Local development with Docker Compose

Docker Compose starts the app and its local dependencies: MongoDB, Redis, and MinIO. From the repository root, create the Docker environment file:

```sh
cp .env.docker.example .env.docker
```

The file is required by Compose even if you leave the payment credentials blank. To test payments, configure Kashier's sandbox credentials in `.env.docker`.
Edit `.env.docker` and fill in the Kashier values; the other local settings are supplied by Compose.

## Configure Kashier test environment

### Configure Kashier test credentials

Sign up or log in at the [Kashier Merchant Dashboard](https://merchant.kashier.io/) and turn **It's live data** off to use Test Mode. Find the Merchant ID under your dashboard username, the Payment API Key under **Developers → Integrations → API Keys**, and create a Secret Key under **Developers → Integrations → Secret Keys**.

When creating the Secret Key, grant **Payment Sessions: Write** to create payment sessions. Grant **Transactions: Read** only if you need transaction lookups; leave other permissions disabled unless required.

Set the values in `.env.docker`:

```dotenv
KASHIER_MODE=test
KASHIER_CURRENCY=EGP
KASHIER_MERCHANT_ID=MID-XXXXXXXX
KASHIER_API_KEY=your_test_payment_api_key
KASHIER_SECRET_KEY=ksk_test_your_secret_key
```

Replace the example values with your test credentials. Keep the secret key in this backend-only environment file, never commit `.env.docker`, and use separate credentials for production.

### Sandbox test cards

Use these card details to exercise the documented sandbox responses:

| Result | Card number | Cardholder | Expiry | CVV |
|---|---|---|---|---|
| Approved | `5123450000000008` | John Doe | `06/25` | `100` |
| Declined | `5123450000000008` | John Doe | `05/25` | `100` |

The supplied sandbox instructions describe expiry dates as response triggers; use these exact dates even though they are in the past. Kashier's test-card behavior can change, so consult its [developer documentation](https://developers.kashier.io/) if these outcomes no longer apply.

## Run locally

Start the app without optional profiles:

```sh
docker compose up -d
```

Open [http://localhost:5173](http://localhost:5173).
Omit `-d` to keep the containers attached to your terminal and see their logs.

The local MinIO console is available at [http://localhost:9001](http://localhost:9001) with username `minioadmin` and password `minioadmin`. Product images are stored in this local service rather than AWS S3.

## Run with a public tunnel

The `tunnel` profile starts Cloudflare Quick Tunnel, which can make the app reachable externally (for example, for payment webhook testing):

```sh
USE_TUNNEL=true docker compose --profile tunnel up -d
docker compose logs backend | grep "Tunnel URL"      # shows the tunnel URL
docker compose logs -f --tail 50 backend             # live backend logs (Ctrl+C leaves containers running)
```

The URL changes when the tunnel starts again. Open the tunnel URL shown in the backend logs and use it to sign in; cookies are specific to each address. With localhost as the app URL, Kashier checkout can still return to the app, but no webhook URL is registered because Kashier cannot reach localhost. The public tunnel allows webhook testing.

If tunnel startup is rate-limited (HTTP `429`), wait a few minutes and retry.

Stop the app and tunnel with:

```sh
docker compose --profile tunnel down
```

The named volumes preserve your database and uploaded local files when you stop the containers.

## Optional observability profile

The `observability` profile starts the local Grafana and OpenTelemetry stack. Set `OTEL_SDK_DISABLED=false` to enable backend telemetry:

```sh
OTEL_SDK_DISABLED=false docker compose --profile observability up -d
```

Open Grafana at [http://localhost:3000](http://localhost:3000) and sign in with `admin` / `admin`. To run both optional profiles together:

```sh
USE_TUNNEL=true OTEL_SDK_DISABLED=false docker compose --profile tunnel --profile observability up -d
```

Stop the observability stack with `docker compose --profile observability down`.

## Local admin account

The backend creates a local admin account automatically when it starts, if one does not already exist:

- Email: `admin@local.dev`
- Password: `admin123`

These are local-development defaults; do not use them in a publicly exposed or production environment.

## Removing local data

`docker compose down` stops and removes the containers but keeps the named data volumes. To also delete the local database, uploaded files, and dependency volumes, run:

```sh
docker compose down -v
```
