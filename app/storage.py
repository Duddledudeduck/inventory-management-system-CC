import json
from pathlib import Path

from flask import current_app

DEFAULT_DATA = {
    "products": [
        {"id": 1, "name": "Wireless Mouse", "category_id": 1, "supplier_id": 1, "price": 125000, "stock": 25},
        {"id": 2, "name": "Mechanical Keyboard", "category_id": 1, "supplier_id": 2, "price": 450000, "stock": 12},
        {"id": 3, "name": "Notebook A5", "category_id": 2, "supplier_id": 3, "price": 18000, "stock": 40},
    ],
    "categories": [
        {"id": 1, "name": "Electronics"},
        {"id": 2, "name": "Stationery"},
    ],
    "suppliers": [
        {"id": 1, "name": "TechCorp", "email": "techcorp@example.com"},
        {"id": 2, "name": "GadgetHub", "email": "gadgethub@example.com"},
        {"id": 3, "name": "PaperPlus", "email": "paperplus@example.com"},
    ],
}


def _path(entity):
    return Path(current_app.config["DATA_DIR"]) / f"{entity}.json"


def load(entity):
    path = _path(entity)
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(DEFAULT_DATA[entity], indent=2), encoding="utf-8")
    return json.loads(path.read_text(encoding="utf-8"))


def save(entity, records):
    _path(entity).write_text(json.dumps(records, indent=2), encoding="utf-8")


def next_id(records):
    return max((record["id"] for record in records), default=0) + 1
