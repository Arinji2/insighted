import csv
import json
import io
from models.schemas import RawDoubt

def parse_csv(content: str) -> list[RawDoubt]:
    reader = csv.DictReader(io.StringIO(content))
    doubts = []

    for i, row in enumerate(reader):
        text = row.get("text") or row.get("doubt")
        if not text:
            values = [v for v in row.values() if v and v.strip()]
            text = values[0] if values else None

        if not text or not text.strip():
            continue  

        doubt_id = row.get("id") or str(i + 1)
        student_id = row.get("student_id") or row.get("student") or row.get("user_id") or f"Student_{i + 1}"
        doubts.append(RawDoubt(id=str(doubt_id), text=text.strip(), student_id=str(student_id).strip()))

    return doubts

def parse_json(content: str) -> list[RawDoubt]:
    data = json.loads(content)

    if not isinstance(data, list):
        raise ValueError("JSON input must be a list of doubts")

    doubts = []
    for i, item in enumerate(data):
        if isinstance(item, str):
            text = item.strip()
            if text:
                doubts.append(RawDoubt(id=str(i + 1), text=text, student_id=f"Student_{i + 1}"))
        elif isinstance(item, dict):
            text = item.get("text") or item.get("doubt")
            if not text or not str(text).strip():
                continue
            doubt_id = item.get("id", i + 1)
            student_id = item.get("student_id") or item.get("student") or f"Student_{i + 1}"
            doubts.append(RawDoubt(id=str(doubt_id), text=str(text).strip(), student_id=str(student_id).strip()))

    return doubts

def parse_text(content: str) -> list[RawDoubt]:
    lines = [line.strip() for line in content.splitlines() if line.strip()]
    return [RawDoubt(id=str(i + 1), text=line, student_id=f"Student_{i + 1}") for i, line in enumerate(lines)]

def parse_input_file(filename: str, content: str) -> list[RawDoubt]:
    ext = filename.lower().split(".")[-1] if "." in filename else ""

    if ext == "json":
        return parse_json(content)
    elif ext == "csv":
        return parse_csv(content)
    else:
        return parse_text(content)

def parse_uploaded_file(filename: str, raw_bytes: bytes) -> list[RawDoubt]:
    if not filename:
        raise ValueError("Uploaded file has no filename")

    try:
        content = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        content = raw_bytes.decode("latin-1")

    return parse_input_file(filename, content)
