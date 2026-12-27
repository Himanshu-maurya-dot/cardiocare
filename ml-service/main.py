import os
from contextlib import asynccontextmanager
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, model_validator

from preprocessing import FEATURE_NAMES, engineer_features

DEFAULT_MODEL_PATH = Path(__file__).resolve().parent / "model" / "cardio_model.joblib"


class PredictionInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    age: int = Field(ge=1, le=120)
    gender: str = Field(pattern="^(female|male)$")
    height: float = Field(ge=50, le=250)
    weight: float = Field(ge=10, le=350)
    ap_hi: int = Field(ge=50, le=300)
    ap_lo: int = Field(ge=30, le=200)
    cholesterol: str = Field(pattern="^(normal|above_normal|well_above_normal)$")
    gluc: str = Field(pattern="^(normal|above_normal|well_above_normal)$")
    smoke: str = Field(pattern="^(yes|no)$")
    alco: str = Field(pattern="^(yes|no)$")
    active: str = Field(pattern="^(yes|no)$")

    @model_validator(mode="after")
    def validate_pressure(self):
        if self.ap_hi <= self.ap_lo:
            raise ValueError("ap_hi must be higher than ap_lo")
        return self


def build_features(value: PredictionInput) -> pd.DataFrame:
    gender = {"female": 1, "male": 2}[value.gender]
    cholesterol = {"normal": 1, "above_normal": 2, "well_above_normal": 3}[value.cholesterol]
    glucose = {"normal": 1, "above_normal": 2, "well_above_normal": 3}[value.gluc]
    smoke = int(value.smoke == "yes")
    alcohol = int(value.alco == "yes")
    active = int(value.active == "yes")
    row = pd.DataFrame(
        [
            {
                "gender": gender,
                "height": value.height,
                "weight": value.weight,
                "ap_hi": value.ap_hi,
                "ap_lo": value.ap_lo,
                "cholesterol": cholesterol,
                "gluc": glucose,
                "smoke": smoke,
                "alco": alcohol,
                "active": active,
                "age_years": value.age,
            }
        ]
    )
    return engineer_features(row)


def load_model_bundle() -> dict:
    model_path = Path(os.environ.get("CARDIOCARE_MODEL_PATH", DEFAULT_MODEL_PATH))
    if not model_path.is_file():
        raise RuntimeError(f"Trained CardioCare model artifact is missing: {model_path}")

    bundle = joblib.load(model_path)
    if not isinstance(bundle, dict):
        raise RuntimeError(f"Invalid CardioCare model bundle at {model_path}")
    if bundle.get("feature_names") != FEATURE_NAMES:
        raise RuntimeError(f"Model feature order is incompatible: {model_path}")
    if not callable(getattr(bundle.get("model"), "predict", None)):
        raise RuntimeError(f"Model bundle has no prediction estimator: {model_path}")
    if not isinstance(bundle.get("model_version"), str) or not bundle["model_version"].strip():
        raise RuntimeError(f"Model bundle has no model version: {model_path}")
    return bundle


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.model_bundle = load_model_bundle()
    yield


app = FastAPI(
    title="CardioCare ML service",
    description="Inference using the CardioCare model trained from the supplied Colab pipeline.",
    version="0.2.0",
    lifespan=lifespan,
)


@app.get("/health")
def health(request: Request):
    bundle = request.app.state.model_bundle
    return {
        "status": "ok",
        "model_loaded": True,
        "model_version": bundle["model_version"],
        "model_name": bundle["model_name"],
    }


@app.post("/predict")
def predict(value: PredictionInput, request: Request):
    bundle = request.app.state.model_bundle
    predicted_class = int(bundle["model"].predict(build_features(value))[0])
    if predicted_class not in (0, 1):
        raise HTTPException(status_code=502, detail="The trained model returned an invalid class.")
    return {
        "predictedClass": predicted_class,
        "modelVersion": bundle["model_version"],
    }
