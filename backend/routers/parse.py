from models.schemas import RawDoubt
from services.parser import parse_input_file


def parse_uploaded_file(filename: str, raw_bytes: bytes) -> list[RawDoubt]:
    """
    Takes an uploaded file's filename and raw bytes,
    decodes the content, and returns a normalized list of RawDoubt objects.
    """

    try:
        content = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        content = raw_bytes.decode("latin-1")

    if not filename:
        raise ValueError("Uploaded file has no filename")

    return parse_input_file(filename, content)
