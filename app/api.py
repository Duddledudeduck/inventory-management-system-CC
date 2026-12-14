from flask import Blueprint, abort, jsonify, request

from . import storage

api = Blueprint("api", __name__, url_prefix="/api")

ENTITIES = {
    "products": {
        "required": ["name", "category_id", "supplier_id", "price", "stock"],
        "numbers": ["category_id", "supplier_id", "price", "stock"],
    },
    "categories": {"required": ["name"], "numbers": []},
    "suppliers": {"required": ["name", "email"], "numbers": []},
}


def _entity(entity):
    if entity not in ENTITIES:
        abort(404, description="Entity tidak ditemukan")
    return ENTITIES[entity]


def _to_number(value):
    number = float(value)
    return int(number) if number.is_integer() else number


def _validate(entity, payload):
    fields = ENTITIES[entity]
    missing = [field for field in fields["required"] if payload.get(field) in (None, "")]
    if missing:
        return None, f"Field wajib belum diisi: {', '.join(missing)}"
    record = {field: payload[field] for field in fields["required"]}
    for field in fields["numbers"]:
        try:
            record[field] = _to_number(record[field])
        except (TypeError, ValueError):
            return None, f"Field {field} harus berupa angka"
    return record, None


@api.errorhandler(404)
def not_found(error):
    return jsonify({"error": error.description or "Data tidak ditemukan"}), 404


@api.get("/health")
def health():
    return jsonify({"status": "ok", "service": "inventory-api"})


@api.get("/<entity>")
def list_records(entity):
    _entity(entity)
    return jsonify(storage.load(entity))


@api.post("/<entity>")
def create_record(entity):
    _entity(entity)
    record, error = _validate(entity, request.get_json(silent=True) or {})
    if error:
        return jsonify({"error": error}), 400
    records = storage.load(entity)
    record["id"] = storage.next_id(records)
    records.append(record)
    storage.save(entity, records)
    return jsonify(record), 201


@api.put("/<entity>/<int:record_id>")
def update_record(entity, record_id):
    _entity(entity)
    records = storage.load(entity)
    for index, record in enumerate(records):
        if record["id"] == record_id:
            payload = {**record, **(request.get_json(silent=True) or {})}
            updated, error = _validate(entity, payload)
            if error:
                return jsonify({"error": error}), 400
            updated["id"] = record_id
            records[index] = updated
            storage.save(entity, records)
            return jsonify(updated)
    return jsonify({"error": "Data tidak ditemukan"}), 404


@api.delete("/<entity>/<int:record_id>")
def delete_record(entity, record_id):
    _entity(entity)
    records = storage.load(entity)
    remaining = [record for record in records if record["id"] != record_id]
    if len(remaining) == len(records):
        return jsonify({"error": "Data tidak ditemukan"}), 404
    storage.save(entity, remaining)
    return jsonify({"message": "Data berhasil dihapus"})
