import pandas as pd

FEATURE_NAMES = [
    "gender",
    "weight",
    "ap_hi",
    "ap_lo",
    "cholesterol",
    "gluc",
    "smoke",
    "alco",
    "active",
    "age_years",
    "bmi",
    "pulse_pressure",
    "health_index",
    "cholesterol_gluc_interaction",
]


def engineer_features(data: pd.DataFrame) -> pd.DataFrame:
    height_m = data["height"] / 100
    features = pd.DataFrame(
        {
            "gender": data["gender"],
            "weight": data["weight"],
            "ap_hi": data["ap_hi"],
            "ap_lo": data["ap_lo"],
            "cholesterol": data["cholesterol"],
            "gluc": data["gluc"],
            "smoke": data["smoke"],
            "alco": data["alco"],
            "active": data["active"],
            "age_years": data["age_years"],
            "bmi": data["weight"] / height_m.pow(2),
            "pulse_pressure": data["ap_hi"] - data["ap_lo"],
            "health_index": data["active"] - (data["smoke"] * 0.5) - (data["alco"] * 0.5),
            "cholesterol_gluc_interaction": data["cholesterol"] * data["gluc"],
        },
        index=data.index,
    )
    return features[FEATURE_NAMES]
