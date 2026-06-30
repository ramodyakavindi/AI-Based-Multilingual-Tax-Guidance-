"""
query_test.py
-------------
Quick terminal test to check if the RAG pipeline works:
loads the existing ChromaDB, retrieves relevant chunks for a question,
and asks Gemini to answer in simple language.

Run this from the backend folder:
    python query_test.py
"""

import os
from dotenv import load_dotenv
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_chroma import Chroma

load_dotenv()

CHROMA_PATH = "chroma_db"

SYSTEM_PROMPT = """You are a helpful Sri Lankan personal tax assistant.
Use the context below (from the Inland Revenue Act and tax relief documents)
to answer the user's question in simple, easy-to-understand language.
Avoid legal jargon. If the answer is not in the context, say you are not sure
instead of guessing. Reply in the same language the question was asked in
(Sinhala, Tamil, or English).

Context:
{context}

Question:
{question}

Answer:"""


def main():
    api_key = os.getenv("GOOGLE_API_KEY")

    embeddings = GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001",
        google_api_key=api_key
    )

    vectorstore = Chroma(
        persist_directory=CHROMA_PATH,
        embedding_function=embeddings,
    )

    llm = ChatGoogleGenerativeAI(
        model="gemini-flash-latest",
        google_api_key=api_key,
        temperature=0.2,
    )

    print("=" * 50)
    print("Tax Guidance RAG - Quick Test")
    print("Type 'exit' to quit")
    print("=" * 50)

    while True:
        question = input("\nAsk a tax question: ").strip()
        if question.lower() in ("exit", "quit"):
            break
        if not question:
            continue

        # Step 1: Retrieve relevant chunks
        results = vectorstore.similarity_search(question, k=4)
        context = "\n\n".join([doc.page_content for doc in results])

        # Step 2: Ask Gemini using the retrieved context
        prompt = SYSTEM_PROMPT.format(context=context, question=question)
        response = llm.invoke(prompt)

        # response.content can be a string or a list of content blocks
        if isinstance(response.content, list):
            answer_text = "".join(
                block.get("text", "") if isinstance(block, dict) else str(block)
                for block in response.content
            )
        else:
            answer_text = response.content

        print("\n--- Answer ---")
        print(answer_text)

        print("\n--- Sources used ---")
        for doc in results:
            source = doc.metadata.get("source_file", "unknown")
            page = doc.metadata.get("page", "?")
            print(f"  - {source}, page {page}")


if __name__ == "__main__":
    main()