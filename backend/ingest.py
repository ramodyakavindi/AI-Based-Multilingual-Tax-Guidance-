"""
ingest.py
---------
Loads all PDF files from the data/ folder, splits them into chunks,
and saves them into a ChromaDB vector database.

Run this from the backend folder:
    python ingest.py
"""

import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_chroma import Chroma

# Load GOOGLE_API_KEY from .env file
load_dotenv()

DATA_FOLDER = "data"
CHROMA_PATH = "chroma_db"


def load_all_pdfs():
    """Load all PDF files found in the data/ folder."""
    all_documents = []
    pdf_files = [f for f in os.listdir(DATA_FOLDER) if f.lower().endswith(".pdf")]

    if not pdf_files:
        print(f"No PDF files found in '{DATA_FOLDER}'!")
        return all_documents

    for filename in pdf_files:
        filepath = os.path.join(DATA_FOLDER, filename)
        print(f"Loading: {filename}")
        loader = PyPDFLoader(filepath)
        docs = loader.load()

        # Tag each page with its source file name
        for doc in docs:
            doc.metadata["source_file"] = filename

        all_documents.extend(docs)
        print(f"   Loaded {len(docs)} pages")

    return all_documents


def chunk_documents(documents):
    """Split documents into smaller overlapping chunks."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
    )
    chunks = splitter.split_documents(documents)
    print(f"\nTotal chunks created: {len(chunks)}")
    return chunks


def save_to_chroma(chunks):
    """Convert chunks to Gemini embeddings and save them into ChromaDB, in small batches to respect rate limits."""
    import time

    api_key = os.getenv("GOOGLE_API_KEY")
    embeddings = GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001",
        google_api_key=api_key
    )

    batch_size = 20
    vectorstore = None
    total_batches = (len(chunks) - 1) // batch_size + 1

    for i in range(0, len(chunks), batch_size):
        batch = chunks[i:i + batch_size]
        batch_num = i // batch_size + 1
        print(f"Embedding batch {batch_num} of {total_batches} ({len(batch)} chunks)...")

        # Retry loop in case the rate limit is still hit
        for attempt in range(5):
            try:
                if vectorstore is None:
                    vectorstore = Chroma.from_documents(
                        documents=batch,
                        embedding=embeddings,
                        persist_directory=CHROMA_PATH,
                    )
                else:
                    vectorstore.add_documents(batch)
                break  # success, exit retry loop
            except Exception as e:
                wait_time = 30 * (attempt + 1)
                print(f"   Rate limit hit, waiting {wait_time}s before retry ({attempt + 1}/5)...")
                time.sleep(wait_time)
        else:
            print(f"   Failed batch {batch_num} after 5 attempts, skipping.")

        # Wait between batches to stay under the free-tier rate limit
        time.sleep(20)

    print(f"\nSaved to ChromaDB: '{CHROMA_PATH}' folder")
    return vectorstore


if __name__ == "__main__":
    print("=" * 50)
    print("Tax Document Ingestion - starting")
    print("=" * 50)

    documents = load_all_pdfs()

    if documents:
        chunks = chunk_documents(documents)
        save_to_chroma(chunks)
        print("\nIngestion complete! You can now query this data.")
    else:
        print("\nFailed to load documents. Please check the data/ folder.")