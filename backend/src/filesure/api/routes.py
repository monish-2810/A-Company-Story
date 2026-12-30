
import json
from json import JSONDecodeError
from pathlib import Path
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from filesure.modules.ingestion import load_company_filings
from filesure.modules.preprocessing import normalize_filings
from filesure.modules.filings import manage_filings
from filesure.modules.quality import analyze_data_quality
from filesure.modules.financial import analyze_financials
from filesure.modules.insights import generate_company_story


router = APIRouter()

# Review storage file
REVIEW_FILE = Path(__file__).resolve().parents[3] / "reviews.json"


# Request model for updating reviews
class ReviewUpdate(BaseModel):
    issue_id: str
    status: str
    comment: str = ""


# Read saved review decisions
def load_reviews():

    if not REVIEW_FILE.exists():
        return {}

    with open(REVIEW_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


# Save review decisions
def save_reviews(reviews):

    with open(REVIEW_FILE, "w", encoding="utf-8") as file:
        json.dump(reviews, file, indent=4)


# Generate a stable identifier for each issue
def create_issue_id(issue):

    return f"{issue.get('type', 'Issue')}|{issue.get('year', 'General')}"


@router.get("/")
def home():
    return {
        "message": "Welcome to FileSure",
        "status": "API is running"
    }


@router.get("/health")
def health_check():
    return {"status": "healthy"}


@router.get("/api/company")
def get_company_data():

    try:
        return load_company_filings()

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Company filings JSON file not found"
        )

    except JSONDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Invalid JSON file"
        )


@router.get("/api/company/normalized")
def get_normalized_company_data():

    data = load_company_filings()
    normalized_data = normalize_filings(data)

    return {
        "company": data["company"],
        "financial_unit": "INR Lakhs",
        "filings": normalized_data
    }


@router.get("/api/company/filing-analysis")
def get_filing_analysis():

    data = load_company_filings()
    result = manage_filings(data["filings"])

    return {
        "company": data["company"],
        "total_filings": len(data["filings"]),
        "unique_filings": len(result["unique_filings"]),
        "duplicate_count": len(result["duplicate_filings"]),
        "duplicates": result["duplicate_filings"],
        "selected_accounts": result["selected_accounts"]
    }


@router.get("/api/company/quality")
def get_data_quality():

    data = load_company_filings()
    normalized = normalize_filings(data)
    filing_result = manage_filings(normalized)

    issues = analyze_data_quality(
        filing_result["unique_filings"],
        filing_result["selected_accounts"]
    )

    return {
        "company": data["company"],
        "total_issues": len(issues),
        "issues": [
            {
                **issue,
                "issue_id": create_issue_id(issue)
            }
            for issue in issues
        ]
    }


@router.get("/api/company/financial-analysis")
def get_financial_analysis():

    data = load_company_filings()
    normalized = normalize_filings(data)
    filing_result = manage_filings(normalized)

    analysis = analyze_financials(
        filing_result["selected_accounts"]
    )

    return {
        "company": data["company"],
        "financial_unit": "INR Lakhs",
        **analysis
    }


@router.get("/api/company/story")
def get_company_story():

    data = load_company_filings()
    normalized = normalize_filings(data)
    filing_result = manage_filings(normalized)

    financial_analysis = analyze_financials(
        filing_result["selected_accounts"]
    )

    return generate_company_story(
        data["company"],
        filing_result["unique_filings"],
        financial_analysis
    )


# Retrieve saved review decisions
@router.get("/api/company/reviews")
def get_reviews():

    return {
        "reviews": load_reviews()
    }


# Save or update a review decision
@router.put("/api/company/reviews")
def update_review(update: ReviewUpdate):

    allowed_statuses = [
        "Pending",
        "Under Review",
        "Resolved"
    ]

    if update.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid review status"
        )

    reviews = load_reviews()

    reviews[update.issue_id] = {
        "status": update.status,
        "comment": update.comment,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }

    save_reviews(reviews)

    return {
        "message": "Review updated successfully",
        "issue_id": update.issue_id,
        "review": reviews[update.issue_id]
    }
