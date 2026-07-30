import os

from langchain_community.embeddings import FastEmbedEmbeddings
from langchain_milvus import Milvus

MILVUS_DB_PATH = os.getenv("MILVUS_DB_PATH", "./milvus_ibasho.db")
COLLECTION_NAME = os.getenv("MILVUS_COLLECTION", "campus_guidelines")
# fastembed (ONNX runtime) instead of sentence-transformers (torch) — same
# "local, no API key" property, but without torch's Windows install issues
# (its bundled license files nest deep enough to exceed MAX_PATH).
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "BAAI/bge-small-en-v1.5")

# Milvus Lite: the embedded, file-backed mode of Milvus (via pymilvus) — a
# real Milvus vector store with no separate etcd/minio/milvus-standalone
# containers to run. `uri` pointing at a local .db file is what selects it.
_connection_args = {"uri": MILVUS_DB_PATH}


def get_embeddings() -> FastEmbedEmbeddings:
    return FastEmbedEmbeddings(model_name=EMBEDDING_MODEL)


def get_vector_store(embeddings: FastEmbedEmbeddings | None = None) -> Milvus:
    return Milvus(
        embedding_function=embeddings or get_embeddings(),
        collection_name=COLLECTION_NAME,
        connection_args=_connection_args,
        auto_id=True,
    )
