import argparse
import re
import zipfile
from pathlib import Path

import joblib
import pandas as pd
from catboost import CatBoostClassifier
from preprocessing import FEATURE_NAMES, engineer_features
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import GridSearchCV, RandomizedSearchCV, train_test_split
from sklearn.tree import DecisionTreeClassifier
from xgboost import XGBClassifier

RAW_COLUMNS = {
    "id",
    "age",
    "gender",
    "height",
    "weight",
    "ap_hi",
    "ap_lo",
    "cholesterol",
    "gluc",
    "smoke",
    "alco",
    "active",
    "cardio",
}


def read_dataset(path: Path) -> pd.DataFrame:
    if zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as archive:
            members = [name for name in archive.namelist() if Path(name).name == "cardio_train.csv"]
            if len(members) != 1:
                raise ValueError("The ZIP must contain exactly one cardio_train.csv file.")
            with archive.open(members[0]) as csv_file:
                data = pd.read_csv(csv_file, sep=";")
    else:
        data = pd.read_csv(path, sep=";")

    missing_columns = RAW_COLUMNS.difference(data.columns)
    if missing_columns:
        raise ValueError(f"Training data is missing required columns: {sorted(missing_columns)}")
    if len(data) != 70_000:
        raise ValueError(f"Expected the original 70,000-row dataset; found {len(data)} rows.")
    if data[list(RAW_COLUMNS)].isna().any().any():
        raise ValueError("Training data contains missing values.")
    if set(data["cardio"].unique()) != {0, 1}:
        raise ValueError("The cardio target must contain exactly classes 0 and 1.")
    return data


def build_features(data: pd.DataFrame) -> pd.DataFrame:
    canonical = data.copy()
    canonical["age_years"] = (canonical["age"] / 365).round().astype(int)
    return engineer_features(canonical)


def train(data_path: Path, output_path: Path) -> dict:
    data = read_dataset(data_path)
    x_train_raw, x_test_raw, y_train, y_test = train_test_split(
        data.drop(columns=["id", "cardio"]),
        data["cardio"],
        test_size=0.25,
        random_state=42,
        stratify=data["cardio"],
    )
    x_train = build_features(x_train_raw)
    x_test = build_features(x_test_raw)

    models = {
        "Decision Tree": (
            DecisionTreeClassifier(random_state=42),
            {
                "max_depth": [5, 10, 15, 20, None],
                "min_samples_split": [2, 5, 10],
                "min_samples_leaf": [1, 2, 4],
                "criterion": ["gini", "entropy"],
            },
        ),
        "Gradient Boosting": (
            GradientBoostingClassifier(n_estimators=105, random_state=42),
            {
                "n_estimators": [100, 150, 200],
                "learning_rate": [0.01, 0.05, 0.1],
                "max_depth": [3, 5, 7],
                "min_samples_split": [2, 5],
                "subsample": [0.8, 0.9, 1.0],
            },
        ),
        "Random Forest": (
            RandomForestClassifier(
                bootstrap=True,
                criterion="entropy",
                max_depth=25,
                max_features=0.4,
                min_impurity_decrease=0.0,
                min_samples_leaf=4,
                min_samples_split=12,
                n_estimators=100,
                n_jobs=2,
                random_state=42,
            ),
            None,
        ),
        "XGBoost": (
            XGBClassifier(n_estimators=100, random_state=42, eval_metric="logloss", n_jobs=1),
            {
                "n_estimators": [100, 200, 300],
                "learning_rate": [0.01, 0.05, 0.1],
                "max_depth": [3, 5, 7],
                "subsample": [0.8, 0.9, 1.0],
                "colsample_bytree": [0.8, 0.9, 1.0],
            },
        ),
        "CatBoost": (
            CatBoostClassifier(
                iterations=100,
                random_state=42,
                verbose=0,
                thread_count=1,
                allow_writing_files=False,
            ),
            {
                "iterations": [100, 200, 300],
                "learning_rate": [0.01, 0.05, 0.1],
                "depth": [4, 6, 8],
                "l2_leaf_reg": [1, 3, 5],
            },
        ),
    }
    metrics = {}
    estimators = {}

    for name, (estimator, parameter_grid) in models.items():
        print(f"Training/tuning {name}...", flush=True)
        if parameter_grid is None:
            best_estimator = estimator.fit(x_train, y_train)
            best_parameters = estimator.get_params()
        elif name == "XGBoost":
            search = RandomizedSearchCV(
                estimator,
                parameter_grid,
                n_iter=20,
                cv=3,
                scoring="f1",
                random_state=42,
                n_jobs=2,
            )
            search.fit(x_train, y_train)
            best_estimator = search.best_estimator_
            best_parameters = search.best_params_
        else:
            search = GridSearchCV(estimator, parameter_grid, cv=3, scoring="f1", n_jobs=2)
            search.fit(x_train, y_train)
            best_estimator = search.best_estimator_
            best_parameters = search.best_params_

        predictions = best_estimator.predict(x_test)
        metrics[name] = {
            "accuracy": float(accuracy_score(y_test, predictions)),
            "f1_score": float(f1_score(y_test, predictions)),
            "precision": float(precision_score(y_test, predictions)),
            "recall": float(recall_score(y_test, predictions)),
            "best_params": best_parameters,
        }
        estimators[name] = best_estimator
        print(f"  F1={metrics[name]['f1_score']:.4f}", flush=True)

    best_name = max(metrics, key=lambda model_name: metrics[model_name]["f1_score"])
    model_version = f"cardiocare-{re.sub(r'[^a-z0-9]+', '-', best_name.lower()).strip('-')}-colab-clean-v1"
    bundle = {
        "model": estimators[best_name],
        "model_name": best_name,
        "model_version": model_version,
        "feature_names": FEATURE_NAMES,
        "preprocessing_version": "colab-feature-engineering-leakage-safe-v1",
        "metrics": metrics[best_name],
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(bundle, output_path, compress=3)
    print(f"Selected {best_name} by held-out F1: {metrics[best_name]['f1_score']:.4f}")
    print(f"Saved model bundle: {output_path}")
    return bundle


def main():
    parser = argparse.ArgumentParser(
        description="Retrain the CardioCare Colab model selection pipeline without target leakage."
    )
    parser.add_argument("dataset", type=Path, help="Original cardio_train.csv or its ZIP archive")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parent / "model" / "cardio_model.joblib",
    )
    args = parser.parse_args()
    train(args.dataset, args.output)


if __name__ == "__main__":
    main()
