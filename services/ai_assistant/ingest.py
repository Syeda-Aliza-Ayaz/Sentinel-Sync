"""Embeds the campus guideline docs (data/campus_guidelines/*.md) into Milvus Lite.

Run this once before starting the service, and again any time the guideline
docs change:

    python ingest.py
"""

import pathlib

from dotenv import load_dotenv
from langchain_core.documents import Document
from langchain_milvus import Milvus
from langchain_text_splitters import RecursiveCharacterTextSplitter

load_dotenv()

from vectorstore import COLLECTION_NAME, get_embeddings, _connection_args  # noqa: E402

DATA_DIR = pathlib.Path(__file__).parent / "data" / "campus_guidelines"


def load_documents() -> list[Document]:
    docs = []
    for path in sorted(DATA_DIR.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        docs.append(Document(page_content=text, metadata={"source": path.stem}))
    return docs


def main():
    raw_docs = load_documents()
    if not raw_docs:
        raise SystemExit(f"No guideline documents found in {DATA_DIR}")

    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    chunks = splitter.split_documents(raw_docs)

    print(f"Loaded {len(raw_docs)} guideline doc(s), split into {len(chunks)} chunk(s).")

    embeddings = get_embeddings()
    # drop_old=True makes re-running this script idempotent instead of
    # accumulating duplicate chunks on every ingest.
    Milvus.from_documents(
        documents=chunks,
        embedding=embeddings,
        collection_name=COLLECTION_NAME,
        connection_args=_connection_args,
        drop_old=True,
    )

    print(f"Ingested {len(chunks)} chunks into Milvus collection '{COLLECTION_NAME}'.")


if __name__ == "__main__":
    main()
