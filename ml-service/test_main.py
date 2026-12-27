from fastapi.testclient import TestClient
import pytest

from main import PredictionInput, app, build_features


VALID_INPUT = {
    "age": 45,
    "gender": "female",
    "height": 165,
    "weight": 65,
    "ap_hi": 120,
    "ap_lo": 80,
    "cholesterol": "normal",
    "gluc": "normal",
    "smoke": "no",
    "alco": "no",
    "active": "yes",
}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_reports_loaded_original_pipeline_model(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["model_loaded"] is True
    assert response.json()["model_name"]
    assert response.json()["model_version"].startswith("cardiocare-")


def test_prediction_runs_the_loaded_model(client):
    response = client.post("/predict", json=VALID_INPUT)

    assert response.status_code == 200
    assert response.json()["predictedClass"] in (0, 1)
    assert response.json()["modelVersion"].startswith("cardiocare-")


def test_feature_engineering_matches_training_contract():
    features = build_features(PredictionInput(**VALID_INPUT)).iloc[0]

    assert features["gender"] == 1
    assert features["cholesterol"] == 1
    assert features["gluc"] == 1
    assert features["smoke"] == 0
    assert features["alco"] == 0
    assert features["active"] == 1
    assert features["age_years"] == 45
    assert features["bmi"] == pytest.approx(65 / (1.65**2))
    assert features["pulse_pressure"] == 40
    assert features["health_index"] == 1
    assert features["cholesterol_gluc_interaction"] == 1


def test_invalid_blood_pressure_is_rejected_before_model_call(client):
    response = client.post("/predict", json={**VALID_INPUT, "ap_hi": 75, "ap_lo": 80})

    assert response.status_code == 422
