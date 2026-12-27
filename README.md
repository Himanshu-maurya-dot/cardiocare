# CardioCare

CardioCare is a React + Spring Boot + MySQL + FastAPI research application for cardiovascular health education and model-based record classification.

> **Model status:** The FastAPI service loads the model bundle trained from the supplied Colab source and original 70,000-row dataset. The same model-selection candidates and tuning approach are used, with target-dependent IQR clipping removed and BMI computed with correct height units. The resulting artifact is a retrained model, not the original Colab runtime pickle.

> **Not for clinical use.** This platform is for educational and research purposes. Its output is not a diagnosis or validated future-risk estimate. A negative class does not mean a person is healthy or free from cardiovascular disease. For urgent symptoms, contact local emergency services.

## Project layout

- `frontend/` — responsive React/Vite application, React Router, Axios, Tailwind, Lucide icons, and Recharts dashboard
- `backend/` — Java 21 / Spring Boot REST API, JPA entities, BCrypt, stateless JWT authentication, role checks, and MySQL persistence
- `ml-service/` — Python FastAPI inference service and reproducible training script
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

The app supports registration/login, profile editing/deletion, protected dashboard/history APIs, and admin-only endpoints. A prediction is stored only after the trained ML service returns a valid class and model version.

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

The trained artifact is included at `ml-service/model/cardio_model.joblib`. To retrain from the original dataset ZIP, run:

```powershell
.\ml-service\.venv\Scripts\python.exe -m pip install -r .\ml-service\requirements-training.txt
.\ml-service\.venv\Scripts\python.exe .\ml-service\train_model.py 'C:\path\to\cardio_train.csv.zip'
```

Do not add the training CSV or ZIP to source control.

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

FastAPI exposes `GET /health` and `POST /predict`. It validates all 11 fields, applies the saved feature order and categorical mappings, and returns the selected model's class and version. Spring persists a prediction only after receiving and validating that result.

## Database and administrator

`docker-compose.yml` creates `cardiocare_db` in MySQL 8.4. Spring Boot manages the local schema using JPA. `database/schema.sql` is provided for manual MySQL setup or schema review.

New registrations always receive the `USER` role. To grant admin access locally, update a specific registered account using a privileged database connection:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
```

Do not expose administrator credentials or database ports publicly.

## Model training and preprocessing

`ml-service/train_model.py` uses the supplied Colab source's five candidate estimators and F1-based selection with the original 70,000-row `cardio_train.csv` dataset. For inference-safe training, it does not clip records using their true `cardio` label. It also calculates BMI from height in centimeters using the standard meter conversion. This changes the trained artifact from the original Colab run; its measured holdout metrics are research results, not clinical validation.

The bundle stores the estimator, model version, feature order, and preprocessing version. Inference uses dataset encodings (gender 1/2; cholesterol and glucose 1/2/3; lifestyle yes/no 1/0), age in years, pulse pressure, health index, and the cholesterol/glucose interaction. The CSV is used only for training and must not be committed.

## Persistent deployment on Render

The current Render services are:

- Website: https://cardiocare-web.onrender.com
- Spring API: https://cardiocare-api-a4rh.onrender.com
- ML service: https://cardiocare-ml-66gd.onrender.com

The frontend calls the Spring API, which calls the ML service. Closing VS Code does not stop these hosted services. The current free demo uses temporary H2 storage unless a persistent external MySQL 8 database is configured; records may be lost when the API restarts, and free Render services may sleep.

Keep deployment secrets in Render environment settings, never in source control. Do not use this research tool for diagnosis, treatment decisions, or real patient data.
