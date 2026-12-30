# FileSure – Company Intelligence Platform

**Transforming MCA filing data into meaningful company stories.**

FileSure is a company intelligence platform that converts raw corporate filing records into an understandable business story. It helps users explore a company's financial journey, important milestones, financial performance, and potential data-quality concerns through an interactive dashboard.

## Project Overview

Corporate filing data can be difficult to understand because it contains different filing formats, financial units, duplicate records, missing information, and revised statements.

FileSure processes this information and presents it in a clear, structured, and visual format.

The platform uses fictional company data for **Tarangini Packaging Private Limited**.

## Key Features

### 1. Company Overview
- Displays company information and key financial indicators.
- Provides a quick overview of the company's financial journey.

### 2. Business Story
- Organizes company history into meaningful business phases.
- Highlights important corporate events and milestones.
- Explains what financial developments may mean for the business.

### 3. Financial Performance
- Year-wise revenue and profit analysis.
- Revenue growth and profit margin calculations.
- Visual charts for understanding financial trends.
- Annual financial ledger.

### 4. Data Quality Analysis
- Identifies duplicate filing records.
- Detects missing financial years.
- Identifies unusual revenue fluctuations.
- Recognizes revised financial statements.
- Preserves valid negative profits as business losses.

### 5. Business Insights
- Highlights important financial achievements.
- Identifies financial movements that may require further investigation.
- Presents observations in an understandable format.

### 6. Company Timeline
- Displays important company events chronologically.
- Includes incorporation, share allotment, director changes, and loan-related filings.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Charts | Recharts |
| Backend | Python |
| API Framework | FastAPI |
| Data Processing | Pandas |
| Data Validation | Pydantic |
| Dependency Management | uv |
| Data Format | JSON |

## Project Structure

```text
filesure-company-project/
│
├── data/
│   └── filings.json
│
├── backend/
│   ├── src/
│   │   └── filesure/
│   │       ├── main.py
│   │       ├── modules/
│   │       │   ├── ingestion.py
│   │       │   ├── preprocessing.py
│   │       │   ├── filings.py
│   │       │   ├── quality.py
│   │       │   ├── financial.py
│   │       │   └── insights.py
│   │       └── api/
│   │           └── routes.py
│   ├── tests/
│   ├── pyproject.toml
│   └── uv.lock
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── ai-chats/
│
└── README.md
```

## Data Processing Approach

The platform follows these steps:

1. **Data Ingestion:** Reads the original MCA filing JSON data.
2. **Preprocessing:** Standardizes financial values into Indian Rupees (₹ lakh).
3. **Filing Management:** Identifies duplicate records and selects revised financial statements for analysis.
4. **Data Quality Analysis:** Detects missing years and unusual financial changes.
5. **Financial Analysis:** Calculates revenue, profit, growth, and profit margins.
6. **Story Generation:** Converts processed company information into business phases, milestones, and insights.
7. **Visualization:** Presents the results through an interactive dashboard.

## Data Quality Handling

FileSure takes care not to misrepresent incomplete or unusual information.

- Missing financial years are displayed as unavailable, not as zero.
- Duplicate records are identified to avoid double-counting.
- Revised financial statements are considered during financial analysis.
- Negative profits are treated as valid losses.
- Unusual financial fluctuations are highlighted for investigation rather than automatically classified as errors.

## Installation and Setup

### Prerequisites

- Python
- uv
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/monish-2810/A-Company-Story.git
cd A-Company-Story
```

### 2. Start the Backend

Open a terminal:

```bash
cd backend
uv sync
uv run python -m uvicorn filesure.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## API Endpoints

| Endpoint | Description |
|---|---|
| `/` | Backend welcome endpoint |
| `/health` | Health check |
| `/api/company` | Company information |
| `/api/company/normalized` | Normalized filing data |
| `/api/company/filing-analysis` | Filing analysis |
| `/api/company/quality` | Data-quality analysis |
| `/api/company/financial-analysis` | Financial analysis |
| `/api/company/story` | Company story and events |
| `/api/company/reviews` | Review information |

## Project Objective

The main objective of FileSure is to make complex corporate filing information easier to understand by transforming raw data into a structured company story.

Instead of simply displaying filing records, the platform connects financial performance, company milestones, and data-quality observations to provide a clearer picture of the company's business journey.

## Data Source

The project uses fictional MCA-style company filing data provided for the FileSure assignment:

https://careers.filesure.in/public/data/filings.json

**Note:** Tarangini Packaging Private Limited is a fictional company used for demonstration purposes.

## AI Collaboration

AI tools were used during development for brainstorming, implementation assistance, debugging, and UI/UX improvements.

The complete, unedited AI conversation records are maintained in the `ai-chats/` directory as required by the assignment.

## Repository

GitHub: https://github.com/monish-2810/A-Company-Story