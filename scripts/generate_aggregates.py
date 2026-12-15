import argparse
import json
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
DIMENSIONS = [
    "tenureBand",
    "contract",
    "internetService",
    "paymentMethod",
    "monthlyChargeBand",
    "onlineSecurity",
    "onlineBackup",
    "deviceProtection",
    "techSupport",
    "streamingTV",
    "streamingMovies",
]
TENURE_BANDS = ["0-6", "7-12", "13-24", "25-48", "49-72"]
MONTHLY_CHARGE_BANDS = ["<30", "30-49.99", "50-69.99", "70-89.99", "90+"]
SOURCE_DIMENSIONS = {
    "contract": "Contract",
    "internetService": "InternetService",
    "paymentMethod": "PaymentMethod",
    "onlineSecurity": "OnlineSecurity",
    "onlineBackup": "OnlineBackup",
    "deviceProtection": "DeviceProtection",
    "techSupport": "TechSupport",
    "streamingTV": "StreamingTV",
    "streamingMovies": "StreamingMovies",
}
REQUIRED_COLUMNS = {
    "customerID",
    "Churn",
    "tenure",
    "MonthlyCharges",
    "TotalCharges",
    "Contract",
    "InternetService",
    "PaymentMethod",
} | set(SOURCE_DIMENSIONS.values())


def parse_args():
    parser = argparse.ArgumentParser(
        description="Generate aggregate-only dashboard data from the Kaggle CSV."
    )
    parser.add_argument(
        "--dataset",
        required=True,
        type=Path,
        help="Path to the downloaded Telco Customer Churn CSV.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "src" / "data" / "customer-churn-aggregates.json",
        help="Output JSON path (defaults to the dashboard's aggregate data file).",
    )
    return parser.parse_args()


def add_bands(data):
    for dimension, source_column in SOURCE_DIMENSIONS.items():
        data[dimension] = data[source_column]
    data["tenureBand"] = pd.cut(
        data["tenure"],
        bins=[-1, 6, 12, 24, 48, 72],
        labels=TENURE_BANDS,
    )
    data["monthlyChargeBand"] = pd.cut(
        data["MonthlyCharges"],
        bins=[float("-inf"), 29.99, 49.99, 69.99, 89.99, float("inf")],
        labels=MONTHLY_CHARGE_BANDS,
    )
    data["tenureBand"] = data["tenureBand"].astype("string")
    data["monthlyChargeBand"] = data["monthlyChargeBand"].astype("string")


def rounded_mean(values):
    mean = values.mean()
    return None if pd.isna(mean) else float(mean.round(4))


def summarize(rows):
    churned = rows["Churn"].eq("Yes")
    churners = int(churned.sum())
    customers = int(len(rows))
    monthly_charges = rows["MonthlyCharges"]
    return {
        "customers": customers,
        "churners": churners,
        "retained": customers - churners,
        "churnRate": round(churners / customers, 8),
        "monthlyChargesSum": round(float(monthly_charges.sum()), 2),
        "churnMonthlyChargesSum": round(float(monthly_charges[churned].sum()), 2),
        "retainedMonthlyChargesSum": round(float(monthly_charges[~churned].sum()), 2),
        "meanMonthlyCharges": rounded_mean(monthly_charges),
        "meanChurnMonthlyCharges": rounded_mean(monthly_charges[churned]),
        "meanRetainedMonthlyCharges": rounded_mean(monthly_charges[~churned]),
        "meanTenure": rounded_mean(rows["tenure"]),
        "meanChurnTenure": rounded_mean(rows.loc[churned, "tenure"]),
        "meanRetainedTenure": rounded_mean(rows.loc[~churned, "tenure"]),
    }


def category_values(rows, dimension):
    observed = rows[dimension].dropna().drop_duplicates().tolist()
    if dimension == "tenureBand":
        order = TENURE_BANDS
    elif dimension == "monthlyChargeBand":
        order = MONTHLY_CHARGE_BANDS
    else:
        order = observed
    return [value for value in order if value in observed]


def group_dimension(rows, dimension):
    return {
        value: summarize(rows.loc[rows[dimension].eq(value)])
        for value in category_values(rows, dimension)
    }


def build_payload(data, template, original_column_count):
    overview = summarize(data)
    by_dimension = {
        dimension: group_dimension(data, dimension) for dimension in DIMENSIONS
    }
    filter_cubes = {}
    for selected_dimension in DIMENSIONS:
        filter_cubes[selected_dimension] = {}
        for selected_value in category_values(data, selected_dimension):
            selection = data.loc[data[selected_dimension].eq(selected_value)]
            filter_cubes[selected_dimension][selected_value] = {
                "summary": summarize(selection),
                "breakdowns": {
                    dimension: group_dimension(selection, dimension)
                    for dimension in DIMENSIONS
                },
            }

    return {
        "schemaVersion": template["schemaVersion"],
        "source": template["source"],
        "dimensions": DIMENSIONS,
        "overview": overview,
        "byDimension": by_dimension,
        "filterCubes": filter_cubes,
        "dataQuality": {
            "rows": int(len(data)),
            "columns": int(original_column_count),
            "duplicateRows": int(data.duplicated().sum()),
            "blankTotalCharges": int(data["TotalCharges"].isna().sum()),
            "containsCustomerLevelRows": False,
            "currencySpecified": False,
        },
        "model": template["model"],
    }


def main():
    args = parse_args()
    data = pd.read_csv(args.dataset)
    if data.shape != (7043, 21):
        raise ValueError(f"Expected a 7,043 x 21 dataset; received {data.shape}.")
    missing_columns = REQUIRED_COLUMNS.difference(data.columns)
    if missing_columns:
        raise ValueError(f"The dataset is missing required columns: {sorted(missing_columns)}")

    data["TotalCharges"] = pd.to_numeric(data["TotalCharges"], errors="coerce")
    data["MonthlyCharges"] = pd.to_numeric(data["MonthlyCharges"], errors="coerce")
    data["tenure"] = pd.to_numeric(data["tenure"], errors="coerce")
    if data[["MonthlyCharges", "tenure"]].isna().any().any():
        raise ValueError("MonthlyCharges and tenure must be numeric and complete.")
    if not data["Churn"].isin(["Yes", "No"]).all():
        raise ValueError("Churn must contain only the dataset's Yes/No labels.")
    original_column_count = data.shape[1]
    add_bands(data)

    template_path = ROOT / "src" / "data" / "customer-churn-aggregates.json"
    template = json.loads(template_path.read_text(encoding="utf-8"))
    payload = build_payload(data, template, original_column_count)
    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(payload, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote aggregate-only dashboard data to {output}")


if __name__ == "__main__":
    main()
