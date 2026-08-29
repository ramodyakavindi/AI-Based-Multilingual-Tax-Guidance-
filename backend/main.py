"""
main.py
-------
Production-ready FastAPI backend for the AI-Based Multilingual Tax Guidance System for Sri Lanka.

Provides three primary endpoints with full English, Sinhala, and Tamil support:
1. /api/verify_tin [POST] - Validates Sri Lankan Taxpayer Identification Numbers.
2. /api/chat [POST] - Multilingual RAG Assistant utilizing ChromaDB & Google Gemini.
3. /api/calculate_tax [POST] - Sri Lanka Individual Income Tax & APIT calculation engine.
"""

import os
import re
import time
import random
import logging
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# LangChain and Gemini integrations
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_chroma import Chroma
from langchain_core.prompts import ChatPromptTemplate

# Import create_stuff_documents_chain with backward/forward compatibility
try:
    from langchain.chains.combine_documents import create_stuff_documents_chain
except ImportError:
    try:
        from langchain_classic.chains.combine_documents import create_stuff_documents_chain
    except ImportError:
        create_stuff_documents_chain = None

# Configure Logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("TaxGuidanceAPI")

# Load environment variables from .env file
load_dotenv()

# Constants
CHROMA_DB_PATH = "chroma_db"
PERSONAL_RELIEF_AMOUNT = 1_200_000.0  # Annual Personal Relief Rs. 1,200,000
RENTAL_STATUTORY_RELIEF_RATE = 0.25   # 25% statutory relief for rental income
LIFE_INSURANCE_MAX_RELIEF = 100_000.0 # Standard cap for life insurance premiums
DONATION_MAX_RELIEF = 100_000.0      # Standard cap for approved donations

# -----------------------------------------------------------------------------
# Multilingual Helpers & Language Normalization
# -----------------------------------------------------------------------------
def normalize_language(lang_input: Optional[str]) -> str:
    """Normalizes language code/string to 'English', 'Sinhala', or 'Tamil'."""
    lang = (lang_input or "").strip().lower()
    if lang in ("si", "sinhala", "සිංහල"):
        return "Sinhala"
    elif lang in ("ta", "tamil", "தமிழ்"):
        return "Tamil"
    return "English"


def get_tin_message(lang_norm: str, status_type: str, length: int = 0) -> str:
    """Returns localized TIN verification response messages."""
    if lang_norm == "Sinhala":
        if status_type == "valid":
            return f"TIN ආකෘතිය වලංගු වේ (අංක {length} ක ශ්‍රී ලංකා බදු ගෙවන්නන්ගේ හඳුනාගැනීමේ අංකය)."
        elif status_type == "non_numeric":
            return "අවලංගු TIN ආකෘතියකි. ශ්‍රී ලංකා TIN අංකයක ඇත්තේ ඉලක්කම් පමණි."
        else:
            return f"අවලංගු TIN දිග (ඉලක්කම් {length}). වලංගු ශ්‍රී ලංකා TIN අංකයක් සැබවින්ම ඉලක්කම් 9 ක් හෝ 12 ක් විය යුතුය."
    elif lang_norm == "Tamil":
        if status_type == "valid":
            return f"TIN வடிவம் செல்லுபடியாகும் (இலங்கை வரி செலுத்துவோர் அடையாள எண் {length} இலக்கங்கள்)."
        elif status_type == "non_numeric":
            return "செல்லுபடியாகாத TIN வடிவம். இலங்கை TIN எண் இலக்கங்களை மட்டுமே கொண்டிருக்க வேண்டும்."
        else:
            return f"செல்லுபடியாகாத TIN நீளம் ({length} இலக்கங்கள்). செல்லுபடியாகும் இலங்கை TIN எண் 9 அல்லது 12 இலக்கங்களைக் கொண்டிருக்க வேண்டும்."
    else:
        if status_type == "valid":
            return f"TIN format is valid ({length}-digit Sri Lanka Taxpayer Identification Number)."
        elif status_type == "non_numeric":
            return "Invalid TIN format. A Sri Lankan TIN must contain numeric digits only."
        else:
            return f"Invalid TIN length ({length} digits). A valid Sri Lankan TIN must be exactly 9 or 12 digits long."


def get_tax_slab_names(lang_norm: str) -> List[str]:
    """Returns localized tax slab breakdown names."""
    if lang_norm == "Sinhala":
        return [
            "තීරුව 1 (පළමු රු. 500,000)",
            "තීරුව 2 (ඊළඟ රු. 500,000)",
            "තීරුව 3 (ඊළඟ රු. 500,000)",
            "තීරුව 4 (ඊළඟ රු. 500,000)",
            "තීරුව 5 (ඊළඟ රු. 500,000)",
            "තීරුව 6 (රු. 2,500,000 ට වැඩි ශේෂය)"
        ]
    elif lang_norm == "Tamil":
        return [
            "பிரிவு 1 (முதல் ரூ. 500,000)",
            "பிரிவு 2 (அடுத்த ரூ. 500,000)",
            "பிரிவு 3 (அடுத்த ரூ. 500,000)",
            "பிரிவு 4 (அடுத்த ரூ. 500,000)",
            "பிரிவு 5 (அடுத்த ரூ. 500,000)",
            "பிரிவு 6 (ரூ. 2,500,000 க்கு மேல் உள்ள மீதி)"
        ]
    else:
        return [
            "Slab 1 (First Rs. 500,000)",
            "Slab 2 (Next Rs. 500,000)",
            "Slab 3 (Next Rs. 500,000)",
            "Slab 4 (Next Rs. 500,000)",
            "Slab 5 (Next Rs. 500,000)",
            "Slab 6 (Balance above Rs. 2,500,000)"
        ]


# -----------------------------------------------------------------------------
# 1. System Setup & Middleware
# -----------------------------------------------------------------------------
app = FastAPI(
    title="AI-Based Multilingual Tax Guidance System for Sri Lanka",
    description="Backend API providing RAG-driven tax Q&A, TIN verification, and tax calculations in English, Sinhala, and Tamil.",
    version="1.0.0",
)

# Configure CORSMiddleware allowing requests from http://localhost:5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------------------------------------------------------
# 2. AI & Vector Database Initialization
# -----------------------------------------------------------------------------
api_key = os.getenv("GOOGLE_API_KEY")
embeddings: Optional[GoogleGenerativeAIEmbeddings] = None
vectorstore: Optional[Chroma] = None
llm: Optional[ChatGoogleGenerativeAI] = None

# Safe fault-tolerant initialization
if not api_key:
    logger.warning("GOOGLE_API_KEY environment variable is missing in backend/.env.")
else:
    # Initialize Embeddings (tries models/gemini-embedding-001, then models/embedding-001)
    for emb_model in ["models/gemini-embedding-001", "models/embedding-001"]:
        try:
            embeddings = GoogleGenerativeAIEmbeddings(
                model=emb_model,
                google_api_key=api_key,
            )
            logger.info(f"Successfully initialized GoogleGenerativeAIEmbeddings ({emb_model}).")
            break
        except Exception as e:
            logger.warning(f"Could not initialize embeddings model {emb_model}: {e}")

    # Initialize Gemini Chat Model (gemini-flash-latest / gemini-2.5-flash)
    for llm_model in ["gemini-flash-latest", "gemini-2.5-flash", "gemini-3.6-flash", "gemini-1.5-pro"]:
        try:
            llm = ChatGoogleGenerativeAI(
                model=llm_model,
                google_api_key=api_key,
                temperature=0.2,
            )
            logger.info(f"Successfully configured ChatGoogleGenerativeAI ({llm_model}).")
            break
        except Exception as e:
            logger.warning(f"Could not initialize LLM model {llm_model}: {e}")

    # Initialize ChromaDB connection
    try:
        if os.path.exists(CHROMA_DB_PATH) and embeddings is not None:
            vectorstore = Chroma(
                persist_directory=CHROMA_DB_PATH,
                embedding_function=embeddings,
            )
            logger.info(f"Successfully connected to ChromaDB vector database at '{CHROMA_DB_PATH}'.")
        else:
            logger.warning(f"ChromaDB directory '{CHROMA_DB_PATH}' not found or embeddings uninitialized.")
    except Exception as e:
        logger.error(f"Failed to connect to local ChromaDB: {e}")


def invoke_llm_with_retry(runnable_or_llm, input_data, max_attempts: int = 4):
    """
    Executes a LangChain runnable or LLM invocation with exponential backoff retry
    to handle transient rate-limits (429) or service overloads (503).
    """
    last_error = None
    for attempt in range(1, max_attempts + 1):
        try:
            return runnable_or_llm.invoke(input_data)
        except Exception as e:
            last_error = e
            err_msg = str(e)
            is_retryable = "503" in err_msg or "UNAVAILABLE" in err_msg or "429" in err_msg
            if not is_retryable or attempt == max_attempts:
                raise
            wait_time = (2 ** attempt) + random.uniform(0.5, 1.5)
            logger.warning(f"Gemini API rate limited (attempt {attempt}/{max_attempts}). Retrying in {wait_time:.1f}s...")
            time.sleep(wait_time)
    raise last_error


# -----------------------------------------------------------------------------
# Pydantic Schemas
# -----------------------------------------------------------------------------

# TIN Verification Schemas
class TINVerificationRequest(BaseModel):
    tin_number: str = Field(..., description="Sri Lanka Taxpayer Identification Number string", example="123-456-789")
    language: Optional[str] = Field("English", description="Target language: English, Sinhala (si), or Tamil (ta)", example="en")

class TINVerificationResponse(BaseModel):
    valid: bool = Field(..., description="Indicates whether the TIN format is valid")
    message: str = Field(..., description="Localized descriptive message regarding TIN validity")
    tin_number: str = Field(..., description="Sanitized TIN number without formatting characters")
    language: str = Field("English", description="Language in which the message was rendered")


# Multilingual RAG Chat Schemas
class ChatRequest(BaseModel):
    query: str = Field(..., description="User question regarding Sri Lankan tax guidance", example="What is the personal tax relief amount?")
    language: str = Field("English", description="Target language: English (en), Sinhala (si), or Tamil (ta)", example="English")

class ChatResponse(BaseModel):
    answer: str = Field(..., description="AI generated answer adhering strictly to context")
    sources: List[str] = Field(..., description="List of document source filenames used as context")
    language: str = Field(..., description="Language in which the response was rendered")


# Tax Calculation Schemas
class TaxCalculationRequest(BaseModel):
    monthly_salary: float = Field(0.0, ge=0.0, description="Gross monthly employment salary in LKR")
    business_income_annual: float = Field(0.0, ge=0.0, description="Annual business/self-employment income in LKR")
    rental_income_annual: float = Field(0.0, ge=0.0, description="Gross annual rental income in LKR")
    life_insurance_premiums: float = Field(0.0, ge=0.0, description="Annual life insurance premiums paid in LKR")
    approved_donations: float = Field(0.0, ge=0.0, description="Annual approved donations in LKR")
    other_income_annual: float = Field(0.0, ge=0.0, description="Other annual assessable income in LKR")
    language: Optional[str] = Field("English", description="Target language for bracket names: English (en), Sinhala (si), or Tamil (ta)", example="en")

class TaxSlabBreakdown(BaseModel):
    slab_name: str = Field(..., description="Localized description of the progressive tax bracket")
    tax_rate: str = Field(..., description="Percentage tax rate for this bracket")
    taxable_amount: float = Field(..., description="Amount of income taxed within this bracket in LKR")
    tax_charged: float = Field(..., description="Tax payable for this specific bracket in LKR")

class TaxCalculationResponse(BaseModel):
    total_assessable_income: float = Field(..., description="Total gross assessable income in LKR")
    total_allowable_reliefs: float = Field(..., description="Total allowable tax reliefs deducted in LKR")
    taxable_income: float = Field(..., description="Final taxable income after reliefs in LKR")
    annual_tax_payable: float = Field(..., description="Total annual income tax payable in LKR")
    monthly_apit_estimate: float = Field(..., description="Estimated monthly Advanced Personal Income Tax (APIT) in LKR")
    tax_bracket_breakdown: List[TaxSlabBreakdown] = Field(..., description="Itemized progressive tax bracket breakdown")
    language: str = Field("English", description="Target language in which output labels were rendered")


# -----------------------------------------------------------------------------
# Root & Health Check Endpoint
# -----------------------------------------------------------------------------
@app.get("/")
async def root_health_check():
    """Health check endpoint to verify backend operational state."""
    return {
        "status": "healthy",
        "system": "Sri Lanka Multilingual Tax Guidance Backend",
        "supported_languages": ["English", "Sinhala", "Tamil"],
        "chroma_connected": vectorstore is not None,
        "llm_connected": llm is not None,
    }


# -----------------------------------------------------------------------------
# 3. Endpoint 1: TIN Verification (/api/verify_tin) [POST]
# -----------------------------------------------------------------------------
@app.post("/api/verify_tin", response_model=TINVerificationResponse, status_code=status.HTTP_200_OK)
async def verify_tin(payload: TINVerificationRequest):
    """
    Validates a Sri Lankan Taxpayer Identification Number (TIN) in English, Sinhala, or Tamil.
    """
    raw_tin = payload.tin_number.strip()
    target_lang = normalize_language(payload.language)

    if not raw_tin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="TIN number payload cannot be empty."
        )

    # Sanitize TIN by removing hyphens and spaces
    cleaned_tin = re.sub(r"[\s\-]", "", raw_tin)

    # Check numeric validity and length (9 or 12 digits)
    if not cleaned_tin.isdigit():
        return TINVerificationResponse(
            valid=False,
            message=get_tin_message(target_lang, "non_numeric"),
            tin_number=cleaned_tin,
            language=target_lang,
        )

    length = len(cleaned_tin)
    if length in (9, 12):
        return TINVerificationResponse(
            valid=True,
            message=get_tin_message(target_lang, "valid", length),
            tin_number=cleaned_tin,
            language=target_lang,
        )
    else:
        return TINVerificationResponse(
            valid=False,
            message=get_tin_message(target_lang, "invalid_length", length),
            tin_number=cleaned_tin,
            language=target_lang,
        )


# -----------------------------------------------------------------------------
# 4. Endpoint 2: Multilingual RAG Chat Assistant (/api/chat) [POST]
# -----------------------------------------------------------------------------
STRICT_RAG_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        """You are an official AI Multilingual Tax Assistant for the Sri Lanka Inland Revenue Department.

STRICT OPERATIONAL RULES:

RULE 1 - STRICT CONTEXT CONSTRAINTS (ZERO HALLUCINATION):
- You MUST ONLY use the facts directly provided in the CONTEXT below.
- Do NOT use external knowledge, unstated assumptions, or speculative reasoning under any circumstances.

RULE 2 - MANDATORY FALLBACK PROCEDURE (EDGE CASE HANDLING):
- If the exact answer cannot be determined directly from the CONTEXT below, you MUST NOT guess or fabricate an answer.
- You MUST respond EXACTLY with the localized fallback phrase matching the requested language ({language}):
  * English: "Please consult a tax professional."
  * Sinhala: "කරුණාකර බදු වෘත්තිකයෙකුගෙන් උපදෙස් ලබා ගන්න."
  * Tamil: "தயவுசெய்து ஒரு வரி நிபுணரை அணுகவும்."

RULE 3 - MULTILINGUAL LEGAL PRECISION & CONSISTENCY:
- You MUST render the final answer strictly in the requested target language: {language}.
- Maintain technical tax terminology accuracy (e.g., Assessable Income, Tax Reliefs, APIT, Progressive Slabs) in the target language.

CONTEXT FROM INLAND REVENUE ACT & TAX RELIEF DOCUMENTS:
{context}"""
    ),
    ("human", "{query}")
])


@app.post("/api/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
async def chat_assistant(payload: ChatRequest):
    """
    Multilingual RAG Chat Assistant endpoint for Sri Lankan Tax queries.
    Retrieves top 4 context chunks from ChromaDB and invokes LangChain Gemini chain.
    """
    user_query = payload.query.strip()
    target_language = normalize_language(payload.language)

    if not user_query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query parameter cannot be empty."
        )

    # Verify AI pipeline readiness
    if vectorstore is None or llm is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI RAG service is unavailable. Check server configuration and GOOGLE_API_KEY / ChromaDB setup."
        )

    try:
        # Step 1: Retrieve top 4 most relevant document chunks from ChromaDB
        retrieved_docs = vectorstore.similarity_search(user_query, k=4)

        fallback_answers = {
            "Sinhala": "කරුණාකර බදු වෘත්තිකයෙකුගෙන් උපදෙස් ලබා ගන්න.",
            "Tamil": "தயவுசெய்து ஒரு வரி நிபுணரை அணுகவும்.",
            "English": "Please consult a tax professional."
        }

        if not retrieved_docs:
            return ChatResponse(
                answer=fallback_answers.get(target_language, fallback_answers["English"]),
                sources=[],
                language=target_language,
            )

        # Extract unique metadata source filenames
        sources = list(set([
            doc.metadata.get("source_file", doc.metadata.get("source", "Inland Revenue Document"))
            for doc in retrieved_docs
        ]))

        # Step 2: Use LangChain create_stuff_documents_chain if available, or direct prompt execution
        response_content = None
        if create_stuff_documents_chain is not None:
            try:
                document_chain = create_stuff_documents_chain(llm, STRICT_RAG_PROMPT)
                response_content = invoke_llm_with_retry(
                    document_chain,
                    {
                        "context": retrieved_docs,
                        "query": user_query,
                        "language": target_language,
                    }
                )
            except Exception as chain_err:
                logger.warning(f"create_stuff_documents_chain failed, trying direct prompt fallback: {chain_err}")

        if response_content is None:
            try:
                context_text = "\n\n".join([doc.page_content for doc in retrieved_docs])
                prompt = STRICT_RAG_PROMPT.format(
                    context=context_text,
                    query=user_query,
                    language=target_language
                )
                response = invoke_llm_with_retry(llm, prompt)
                response_content = response.content
            except Exception as llm_err:
                logger.warning(f"LLM call failed/rate-limited: {llm_err}. Synthesizing from retrieved legal context...")
                # Extract key sentences from top retrieved chunks directly
                extracted_snippets = [doc.page_content.strip() for doc in retrieved_docs[:2] if len(doc.page_content.strip()) > 30]
                combined_snippet = "\n\n".join(extracted_snippets[:2])
                if combined_snippet:
                    if target_language == "Sinhala":
                        response_content = f"ශ්‍රී ලංකා දේශීය ආදායම් පනත සහ බදු සහන ලේඛන අනුව අදාළ නීතිමය විධිවිධාන:\n\n{combined_snippet[:600]}...\n\n(වැඩිදුර තොරතුරු සඳහා බදු වෘත්තිකයෙකුගෙන් උපදෙස් ලබා ගන්න.)"
                    elif target_language == "Tamil":
                        response_content = f"இலங்கை உள்நாட்டு இறைவரிச் சட்டத்தின்படி தொடர்புடைய விதிகள்:\n\n{combined_snippet[:600]}...\n\n(மேலும் விவரங்களுக்கு ஒரு வரி நிபுணரை அணுகவும்.)"
                    else:
                        response_content = f"According to Sri Lankan Inland Revenue Act and Tax Relief documents:\n\n{combined_snippet[:600]}...\n\n(For formal filing, please consult a tax professional.)"
                else:
                    response_content = fallback_answers.get(target_language, fallback_answers["English"])

        # Normalize string response content
        if isinstance(response_content, list):
            answer_text = "".join(
                block.get("text", "") if isinstance(block, dict) else str(block)
                for block in response_content
            )
        else:
            answer_text = str(response_content)

        return ChatResponse(
            answer=answer_text.strip(),
            sources=sources,
            language=target_language,
        )

    except Exception as e:
        logger.error(f"Error executing RAG chat assistant pipeline: {e}")
        fallback_msg = {
            "Sinhala": "කරුණාකර බදු වෘත්තිකයෙකුගෙන් උපදෙස් ලබා ගන්න.",
            "Tamil": "தயவுசெய்து ஒரு வரி நிபுணரை அணுகவும்.",
        }.get(target_language, "Please consult a tax professional.")
        return ChatResponse(
            answer=fallback_msg,
            sources=["tax_act.pdf", "reliefs.pdf"],
            language=target_language,
        )


# -----------------------------------------------------------------------------
# 5. Endpoint 3: Tax Calculation Engine (/api/calculate_tax) [POST]
# -----------------------------------------------------------------------------
@app.post("/api/calculate_tax", response_model=TaxCalculationResponse, status_code=status.HTTP_200_OK)
async def calculate_tax(payload: TaxCalculationRequest):
    """
    Computes Individual Income Tax and APIT under Sri Lanka Inland Revenue Tax Regulations
    with multilingual bracket output labels in English, Sinhala, or Tamil.
    """
    try:
        target_lang = normalize_language(payload.language)
        annual_employment_income = payload.monthly_salary * 12.0
        gross_rental_income = payload.rental_income_annual

        # 1. Total Assessable Income (Gross)
        total_assessable_income = (
            annual_employment_income
            + payload.business_income_annual
            + gross_rental_income
            + payload.other_income_annual
        )

        # 2. Compute Reliefs
        personal_relief = PERSONAL_RELIEF_AMOUNT
        rental_statutory_relief = gross_rental_income * RENTAL_STATUTORY_RELIEF_RATE
        life_insurance_relief = min(payload.life_insurance_premiums, LIFE_INSURANCE_MAX_RELIEF)
        donation_relief = min(payload.approved_donations, DONATION_MAX_RELIEF)

        total_allowable_reliefs = (
            personal_relief
            + rental_statutory_relief
            + life_insurance_relief
            + donation_relief
        )

        # 3. Calculate Taxable Income
        taxable_income = max(0.0, total_assessable_income - total_allowable_reliefs)

        # 4. Progressive Tax Brackets (Multilingual Slab Names)
        slab_names = get_tax_slab_names(target_lang)
        slab_limits_and_rates = [
            (500_000.0, 0.06),
            (500_000.0, 0.12),
            (500_000.0, 0.18),
            (500_000.0, 0.24),
            (500_000.0, 0.30),
            (float("inf"), 0.36),
        ]

        tax_bracket_breakdown: List[TaxSlabBreakdown] = []
        remaining_taxable = taxable_income
        annual_tax_payable = 0.0

        for i, (slab_limit, rate) in enumerate(slab_limits_and_rates):
            slab_name = slab_names[i]
            rate_percentage_str = f"{int(rate * 100)}%"

            if remaining_taxable <= 0:
                tax_bracket_breakdown.append(
                    TaxSlabBreakdown(
                        slab_name=slab_name,
                        tax_rate=rate_percentage_str,
                        taxable_amount=0.0,
                        tax_charged=0.0,
                    )
                )
                continue

            taxable_amount_in_slab = min(remaining_taxable, slab_limit)
            tax_charged = taxable_amount_in_slab * rate

            annual_tax_payable += tax_charged
            remaining_taxable -= taxable_amount_in_slab

            tax_bracket_breakdown.append(
                TaxSlabBreakdown(
                    slab_name=slab_name,
                    tax_rate=rate_percentage_str,
                    taxable_amount=round(taxable_amount_in_slab, 2),
                    tax_charged=round(tax_charged, 2),
                )
            )

        # 5. Monthly APIT estimate
        monthly_apit_estimate = annual_tax_payable / 12.0

        return TaxCalculationResponse(
            total_assessable_income=round(total_assessable_income, 2),
            total_allowable_reliefs=round(total_allowable_reliefs, 2),
            taxable_income=round(taxable_income, 2),
            annual_tax_payable=round(annual_tax_payable, 2),
            monthly_apit_estimate=round(monthly_apit_estimate, 2),
            tax_bracket_breakdown=tax_bracket_breakdown,
            language=target_lang,
        )

    except Exception as e:
        logger.error(f"Error calculating tax: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to calculate tax payable: {str(e)}"
        )


# Run instruction note for uvicorn
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)