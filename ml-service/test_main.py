from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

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


def test_health_reports_model_is_not_loaded():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["model_loaded"] is False


def test_valid_request_does_not_return_a_mock_prediction():
    response = client.post("/predict", json=VALID_INPUT)

    assert response.status_code == 503
    assert "disabled" in response.json()["detail"].lower()


def test_invalid_blood_pressure_is_rejected_before_model_call():
    response = client.post("/predict", json={**VALID_INPUT, "ap_hi": 75, "ap_lo": 80})

    assert response.status_code == 422
