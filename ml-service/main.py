from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field, model_validator

app = FastAPI(
    title="CardioCare ML service",
    description="Research-model inference service. Predictions stay disabled until the original model and preprocessing are available.",
    version="0.1.0",
)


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


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": False,
        "model_version": None,
        "message": "Model integration is pending the training notebook and saved artifacts.",
    }


@app.post("/predict")
def predict(_input: PredictionInput):
    raise HTTPException(
        status_code=503,
        detail="Real inference is disabled: the original training pipeline and model artifact have not been provided.",
    )
