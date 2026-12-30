import json
from pathlib import Path


def load_company_filings():
    # Locate the original JSON file in the project root
    
    project_root = Path(__file__).resolve().parents[4]
    file_path = project_root / "data" / "filings.json"

    # Read the JSON file
    with open(file_path, "r") as file:
        data = json.load(file)

    return data