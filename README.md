# CardioCare

CardioCare is a React + Spring Boot + MySQL + FastAPI research application for cardiovascular health education and model-based record classification.

> **Model status: integration pending.** The supplied Colab URL currently redirects to Google sign-in, and no notebook, saved estimator, or preprocessing artifacts were present in the workspace. The FastAPI service therefore returns HTTP 503 for every valid prediction request. No prediction is fabricated or stored. The UI and Spring API are ready for the exact training pipeline once its files are supplied.

> **Not for clinical use.** This platform is for educational and research purposes. Its output is not a diagnosis or validated future-risk estimate. A negative class does not mean a person is healthy or free from cardiovascular disease. For urgent symptoms, contact local emergency services.

## Project layout

- `frontend/` — responsive React/Vite application, React Router, Axios, Tailwind, Lucide icons, and Recharts dashboard
- `backend/` — Java 21 / Spring Boot REST API, JPA entities, BCrypt, stateless JWT authentication, role checks, and MySQL persistence
- `ml-service/` — Python FastAPI validation and deliberately disabled inference placeholder
- `database/schema.sql` — MySQL 8 schema reference
- `docker-compose.yml` — local MySQL, Spring API, FastAPI, and Nginx/React services
- `render.yaml` — Render blueprint for the web app and private services; a separate MySQL provider is required

## Run everything locally (Windows / PowerShell)

Prerequisites: Docker Desktop with Compose, Node.js 20+, and an internet connection for the first container builds.

1. Create the local environment file and replace all password/secret placeholders:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

   Generate a 32-byte-or-longer secret and paste the Base64 output into `JWT_SECRET`:

   ```powershell
   python -c "import base64,secrets; print(base64.b64encode(secrets.token_bytes(32)).decode())"
   ```

2. Build and start the services:

   ```powershell
   docker compose --env-file .env up --build -d
   docker compose ps
   ```

3. Open [http://localhost](http://localhost). The Nginx container serves the frontend and proxies API requests to Spring Boot. The database data is kept in the `mysql_data` Docker volume.

4. Inspect service logs or stop the services:

   ```powershell
   docker compose logs -f frontend backend ml-service
   docker compose down
   ```

   `docker compose down` retains the database volume. Do not remove the volume unless you intend to erase local database data.

The app currently supports registration/login, profile editing/deletion, protected dashboard/history APIs, and admin-only endpoints. Until the original model pipeline is supplied, submitting a valid assessment produces a visible service-unavailable error and does not create a prediction record.

## Run individual services for development

Start MySQL from the project root after creating `.env`:

```powershell
docker compose --env-file .env up -d mysql
```

In a separate terminal, install and start FastAPI:

```powershell
python -m venv .\ml-service\.venv
.\ml-service\.venv\Scripts\python.exe -m pip install -r .\ml-service\requirements.txt
.\ml-service\.venv\Scripts\python.exe -m uvicorn main:app --app-dir .\ml-service --host 0.0.0.0 --port 8000
```

In another terminal, load `.env`, select Java 21, and start Spring Boot:

```powershell
. .\scripts\load-env.ps1
$env:JAVA_HOME = 'C:\Path\To\JDK-21'
$env:PORT = '8080'
$env:DB_URL = 'jdbc:mysql://localhost:3306/cardiocare_db?serverTimezone=UTC'
$env:ML_SERVICE_URL = 'http://localhost:8000'
$env:CORS_ALLOWED_ORIGINS = 'http://localhost:5173'
.\backend\mvnw.cmd -f .\backend\pom.xml spring-boot:run
```

In another terminal, start Vite:

```powershell
npm --prefix .\frontend install
npm --prefix .\frontend run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Vite proxies `/api` to Spring Boot on port 8080.

## Tests and builds

```powershell
npm --prefix .\frontend run lint
npm --prefix .\frontend run build

$env:JAVA_HOME = 'C:\Path\To\JDK-21'
.\backend\mvnw.cmd -f .\backend\pom.xml test

.\ml-service\.venv\Scripts\python.exe -m pip install -r .\ml-service\requirements-dev.txt
.\ml-service\.venv\Scripts\python.exe -m pytest .\ml-service\test_main.py -q
```

## API overview

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Users and predictions (JWT required):

- `GET/PUT /api/users/profile`
- `DELETE /api/users/account`
- `POST /api/predictions`
- `GET /api/predictions/history`
- `GET/DELETE /api/predictions/{id}`

Dashboard and administration:

- `GET /api/dashboard/summary`
- `GET /api/dashboard/activity`
- `GET /api/admin/users` (ADMIN only)
- `GET /api/admin/predictions` (ADMIN only)

FastAPI exposes `GET /health` and `POST /predict`. The latter validates all 11 fields, then returns 503 until the original trained model and preprocessing are installed. Spring persists a prediction only after receiving and validating a real class (`0` or `1`) and model version from FastAPI.

## Database and administrator

`docker-compose.yml` creates `cardiocare_db` in MySQL 8.4. Spring Boot manages the local schema using JPA. `database/schema.sql` is provided for manual MySQL setup or schema review.

New registrations always receive the `USER` role. To grant admin access locally, update a specific registered account using a privileged database connection:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
```

Do not expose administrator credentials or database ports publicly.

## Trained-model integration still required

The current Colab link is not publicly readable, and the workspace did not contain model files. To complete real inference without retraining or guessing:

1. Provide a public notebook export (`.ipynb` or `.py`) and the original saved model/preprocessing artifacts, or add them to this workspace.
2. Include the exact feature order, categorical mappings, fitted preprocessing objects, and the meaning of classes 0 and 1 as established by the training code.
3. Confirm the notebook's required Python and scikit-learn versions. Pin those exact compatible versions before loading the artifact.
4. The integration will call the original fitted pipeline and preserve its transformations. No BMI, pulse-pressure, age-unit conversion, class meaning, or probability will be invented.

The supplied Colab URL currently requires Google sign-in. The UI reference image also needs to be added to the workspace before matching its exact layout and spacing.

## Persistent deployment on Render

`render.yaml` provisions the frontend and private API/ML services. Render does not provide a managed MySQL service in this configuration, so provision an external MySQL 8 provider first. In Render, connect this repository/branch through **New → Blueprint**, then provide the `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and a newly generated `JWT_SECRET` when prompted. Set the JDBC URL to the database provider's TLS-enabled endpoint. Keep all secrets in Render's environment settings, never in source control.

The frontend is routed through its Nginx service to the private Spring API; the API calls the private FastAPI service. After deploying, use the Render web-service URL as the persistent website link. Closing VS Code does not stop Render services.

**There is no live deployment URL yet.** This workspace has no Render account authorization, connected Git remote/repository, external MySQL instance, or model artifact. Do not use this prototype with real patient information until the model integration, deployment secrets, privacy controls, and security review are complete. The current model endpoint intentionally remains disabled.
