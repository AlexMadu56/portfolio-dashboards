import argparse
import json
import math
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import shap
import sklearn
import xgboost
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    average_precision_score,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from xgboost import XGBClassifier


ROOT = Path(__file__).resolve().parents[1]
RANDOM_STATE = 4983
NUMERIC_FEATURES = ["tenure", "MonthlyCharges", "TotalCharges"]
EXPECTED_METRICS = {
    "rocAuc": 0.847570,
    "prAuc": 0.646249,
    "threshold031": {
        "precision": 0.558185,
        "recall": 0.756684,
        "f1": 0.642452,
    },
    "threshold050": {
        "precision": 0.658863,
        "recall": 0.526738,
        "f1": 0.585438,
    },
}

FIELD_LABELS = {
    "tenure": {"es": "Antigüedad (meses)", "en": "Tenure (months)"},
    "MonthlyCharges": {"es": "Cargos mensuales", "en": "Monthly charges"},
    "TotalCharges": {"es": "Cargos totales", "en": "Total charges"},
    "gender": {"es": "Género", "en": "Gender"},
    "SeniorCitizen": {"es": "Cliente sénior", "en": "Senior citizen"},
    "Partner": {"es": "Pareja", "en": "Partner"},
    "Dependents": {"es": "Personas dependientes", "en": "Dependents"},
    "PhoneService": {"es": "Servicio telefónico", "en": "Phone service"},
    "MultipleLines": {"es": "Líneas múltiples", "en": "Multiple lines"},
    "InternetService": {"es": "Servicio de Internet", "en": "Internet service"},
    "OnlineSecurity": {"es": "Seguridad online", "en": "Online security"},
    "OnlineBackup": {"es": "Copia de seguridad online", "en": "Online backup"},
    "DeviceProtection": {
        "es": "Protección del dispositivo",
        "en": "Device protection",
    },
    "TechSupport": {"es": "Soporte técnico", "en": "Tech support"},
    "StreamingTV": {"es": "Streaming TV", "en": "TV streaming"},
    "StreamingMovies": {
        "es": "Películas en streaming",
        "en": "Movie streaming",
    },
    "Contract": {"es": "Contrato", "en": "Contract"},
    "PaperlessBilling": {
        "es": "Facturación sin papel",
        "en": "Paperless billing",
    },
    "PaymentMethod": {"es": "Método de pago", "en": "Payment method"},
}

CATEGORY_LABELS = {
    "Female": {"es": "Mujer", "en": "Female"},
    "Male": {"es": "Hombre", "en": "Male"},
    "0": {"es": "No", "en": "No"},
    "1": {"es": "Sí", "en": "Yes"},
    "No": {"es": "No", "en": "No"},
    "Yes": {"es": "Sí", "en": "Yes"},
    "No phone service": {"es": "Sin servicio telefónico", "en": "No phone service"},
    "No internet service": {
        "es": "Sin servicio de Internet",
        "en": "No internet service",
    },
    "DSL": {"es": "DSL", "en": "DSL"},
    "Fiber optic": {"es": "Fibra óptica", "en": "Fiber optic"},
    "Month-to-month": {"es": "Mes a mes", "en": "Month-to-month"},
    "One year": {"es": "Un año", "en": "One year"},
    "Two year": {"es": "Dos años", "en": "Two year"},
    "Bank transfer (automatic)": {
        "es": "Transferencia bancaria (automática)",
        "en": "Bank transfer (automatic)",
    },
    "Credit card (automatic)": {
        "es": "Tarjeta de crédito (automática)",
        "en": "Credit card (automatic)",
    },
    "Electronic check": {"es": "Cheque electrónico", "en": "Electronic check"},
    "Mailed check": {"es": "Cheque por correo", "en": "Mailed check"},
}

PLOT_TEXT = {
    "es": {
        "x": "Valor SHAP (impacto en la salida del modelo)",
        "colorbar": "Valor de la variable",
        "low": "Bajo",
        "high": "Alto",
    },
    "en": {
        "x": "SHAP value (impact on model output)",
        "colorbar": "Feature value",
        "low": "Low",
        "high": "High",
    },
}

PLOT_THEMES = {
    "light": {"background": "#ffffff", "foreground": "#26334a"},
    "dark": {"background": "#202737", "foreground": "#f4f6fb"},
}


def parse_args():
    parser = argparse.ArgumentParser(
        description="Reproduce the notebook's final XGBoost model and export global SHAP assets."
    )
    parser.add_argument(
        "--dataset",
        required=True,
        type=Path,
        help="Path to the Kaggle Telco Customer Churn CSV used by the notebook.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT,
        help="Dashboard project root for generated JSON and image assets.",
    )
    return parser.parse_args()


def feature_labels(feature_name, categorical_features):
    if feature_name.startswith("num__"):
        field = feature_name.removeprefix("num__")
        return FIELD_LABELS.get(field, {"es": field, "en": field})

    encoded_name = feature_name.removeprefix("cat__")
    for field in categorical_features:
        prefix = f"{field}_"
        if encoded_name.startswith(prefix):
            category = encoded_name.removeprefix(prefix)
            field_labels = FIELD_LABELS.get(field, {"es": field, "en": field})
            category_labels = CATEGORY_LABELS.get(
                category, {"es": category, "en": category}
            )
            return {
                language: f"{field_labels[language]}: {category_labels[language]}"
                for language in ("es", "en")
            }

    return {"es": feature_name, "en": feature_name}


def fit_final_model(dataset_path):
    data = pd.read_csv(dataset_path)
    if data.shape != (7043, 21):
        raise ValueError(f"Expected a 7,043 x 21 dataset; received {data.shape}.")
    if not {"customerID", "Churn", *NUMERIC_FEATURES}.issubset(data.columns):
        raise ValueError("The dataset is missing columns required by the notebook model.")

    data["TotalCharges"] = pd.to_numeric(data["TotalCharges"], errors="coerce")
    features = data.drop(columns=["Churn", "customerID"])
    target = data["Churn"].map({"No": 0, "Yes": 1})
    if target.isna().any():
        raise ValueError("Churn contains values other than the notebook's No/Yes labels.")

    x_train, x_test, y_train, y_test = train_test_split(
        features,
        target,
        test_size=0.20,
        stratify=target,
        random_state=RANDOM_STATE,
    )
    categorical_features = [
        column for column in x_train.columns if column not in NUMERIC_FEATURES
    ]
    preprocessor = ColumnTransformer(
        [
            (
                "num",
                Pipeline(
                    [
                        ("imputer", SimpleImputer(strategy="median")),
                        ("scaler", StandardScaler()),
                    ]
                ),
                NUMERIC_FEATURES,
            ),
            (
                "cat",
                Pipeline(
                    [
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        ("onehot", OneHotEncoder(handle_unknown="ignore")),
                    ]
                ),
                categorical_features,
            ),
        ]
    )
    model = Pipeline(
        [
            ("preprocessor", preprocessor),
            (
                "classifier",
                XGBClassifier(
                    objective="binary:logistic",
                    eval_metric="logloss",
                    random_state=RANDOM_STATE,
                    n_jobs=-1,
                    n_estimators=200,
                    learning_rate=0.05,
                    max_depth=2,
                    min_child_weight=1,
                    subsample=0.7,
                    colsample_bytree=0.6,
                    gamma=0.1,
                    reg_alpha=0.01,
                    reg_lambda=1,
                ),
            ),
        ]
    )
    model.fit(x_train, y_train)
    probabilities = model.predict_proba(x_test)[:, 1]
    metrics = {
        "rocAuc": roc_auc_score(y_test, probabilities),
        "prAuc": average_precision_score(y_test, probabilities),
    }
    for threshold, key in ((0.31, "threshold031"), (0.50, "threshold050")):
        predicted = (probabilities >= threshold).astype(int)
        metrics[key] = {
            "precision": precision_score(y_test, predicted),
            "recall": recall_score(y_test, predicted),
            "f1": f1_score(y_test, predicted),
        }

    for metric, expected in EXPECTED_METRICS.items():
        if isinstance(expected, dict):
            for name, value in expected.items():
                if not math.isclose(metrics[metric][name], value, abs_tol=0.000001):
                    raise RuntimeError(
                        f"Reproduced {metric}.{name}={metrics[metric][name]:.9f}; "
                        f"expected notebook value {value:.6f}."
                    )
        elif not math.isclose(metrics[metric], expected, abs_tol=0.000001):
            raise RuntimeError(
                f"Reproduced {metric}={metrics[metric]:.9f}; "
                f"expected notebook value {expected:.6f}."
            )

    return model, x_train, categorical_features, metrics


def style_plot(fig, language, theme):
    colors = PLOT_THEMES[theme]
    for axis in fig.axes:
        axis.set_facecolor(colors["background"])
        axis.tick_params(colors=colors["foreground"])
        axis.xaxis.label.set_color(colors["foreground"])
        axis.yaxis.label.set_color(colors["foreground"])
        axis.title.set_color(colors["foreground"])
        for spine in axis.spines.values():
            spine.set_color(colors["foreground"])
        for label in [*axis.get_xticklabels(), *axis.get_yticklabels()]:
            label.set_color(colors["foreground"])
    colorbar_axis = fig.axes[-1]
    colorbar_axis.set_ylabel(
        PLOT_TEXT[language]["colorbar"], color=colors["foreground"]
    )
    colorbar_axis.set_yticks([0, 1])
    colorbar_axis.set_yticklabels(
        [PLOT_TEXT[language]["low"], PLOT_TEXT[language]["high"]]
    )
    for label in colorbar_axis.get_yticklabels():
        label.set_color(colors["foreground"])
    fig.patch.set_facecolor(colors["background"])


def main():
    args = parse_args()
    output_root = args.output.resolve()
    data_dir = output_root / "src" / "data"
    assets_dir = output_root / "src" / "assets"
    data_dir.mkdir(parents=True, exist_ok=True)
    assets_dir.mkdir(parents=True, exist_ok=True)

    model, x_train, categorical_features, metrics = fit_final_model(args.dataset)
    preprocessor = model.named_steps["preprocessor"]
    classifier = model.named_steps["classifier"]
    transformed = preprocessor.transform(x_train)
    feature_names = preprocessor.get_feature_names_out()
    explanation = shap.TreeExplainer(classifier)(transformed)
    values = np.asarray(explanation.values)
    if values.ndim != 2 or values.shape[1] != len(feature_names):
        raise RuntimeError(
            f"SHAP returned shape {values.shape} for {len(feature_names)} features."
        )

    mean_absolute_values = np.abs(values).mean(axis=0)
    order = np.argsort(mean_absolute_values)[::-1]
    features = [
        {
            "name": str(feature_names[index]),
            "label": feature_labels(str(feature_names[index]), categorical_features),
            "meanAbsShap": float(mean_absolute_values[index]),
        }
        for index in order
    ]

    metadata = {
        "dataset": "Telco Customer Churn, Kaggle dataset distributed by BlastChar",
        "datasetRows": int(len(x_train) + 1409),
        "trainingRows": int(len(x_train)),
        "testRows": 1409,
        "transformedFeatureCount": int(len(feature_names)),
        "randomState": RANDOM_STATE,
        "model": "XGBClassifier, notebook best parameters; trained on stratified 80/20 split",
        "parameters": {
            "n_estimators": 200,
            "learning_rate": 0.05,
            "max_depth": 2,
            "min_child_weight": 1,
            "subsample": 0.7,
            "colsample_bytree": 0.6,
            "gamma": 0.1,
            "reg_alpha": 0.01,
            "reg_lambda": 1,
        },
        "preprocessing": "Median imputation and StandardScaler for 3 numeric fields; most-frequent imputation and one-hot encoding for 16 categorical fields.",
        "shapOutput": "TreeExplainer raw model output; mean absolute SHAP is a global magnitude ranking, not a probability or causal effect.",
        "versions": {
            "python": ".".join(map(str, __import__("sys").version_info[:3])),
            "scikitLearn": sklearn.__version__,
            "xgboost": xgboost.__version__,
            "shap": shap.__version__,
            "matplotlib": plt.matplotlib.__version__,
        },
        "reproducedTestMetrics": metrics,
    }
    (data_dir / "shap-global.json").write_text(
        json.dumps({"metadata": metadata, "features": features}, indent=2) + "\n"
    )

    feature_names_by_language = {
        language: [
            feature_labels(str(name), categorical_features)[language]
            for name in feature_names
        ]
        for language in ("es", "en")
    }
    for language in ("es", "en"):
        for theme in ("light", "dark"):
            plt.close("all")
            with plt.rc_context(
                {
                    "figure.facecolor": PLOT_THEMES[theme]["background"],
                    "axes.facecolor": PLOT_THEMES[theme]["background"],
                    "text.color": PLOT_THEMES[theme]["foreground"],
                    "axes.labelcolor": PLOT_THEMES[theme]["foreground"],
                    "xtick.color": PLOT_THEMES[theme]["foreground"],
                    "ytick.color": PLOT_THEMES[theme]["foreground"],
                }
            ):
                shap.summary_plot(
                    explanation,
                    transformed,
                    feature_names=feature_names_by_language[language],
                    max_display=15,
                    cmap=plt.get_cmap("coolwarm"),
                    color_bar_label=PLOT_TEXT[language]["colorbar"],
                    show=False,
                )
                figure = plt.gcf()
                figure.axes[0].set_xlabel(PLOT_TEXT[language]["x"])
                style_plot(figure, language, theme)
                figure.savefig(
                    assets_dir / f"shap-beeswarm-{language}-{theme}.png",
                    dpi=160,
                    bbox_inches="tight",
                    facecolor=figure.get_facecolor(),
                )

    print(
        f"Reproduced model metrics; exported {len(features)} transformed features "
        f"and four global beeswarm images to {output_root}."
    )
    print(json.dumps(metadata, indent=2))


if __name__ == "__main__":
    main()
