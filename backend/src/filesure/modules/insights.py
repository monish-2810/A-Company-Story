
from datetime import datetime


def format_date(date_value):
    """Convert supported date formats into a readable date."""

    if not date_value:
        return "Date unavailable"

    for date_format in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            parsed = datetime.strptime(date_value, date_format)
            return parsed.strftime("%d %b %Y")
        except (ValueError, TypeError):
            continue

    return str(date_value)


def format_rupees(value):
    """Format INR amounts for company event descriptions."""

    try:
        return f"Rs. {float(value):,.2f}"
    except (ValueError, TypeError):
        return "Rs. 0.00"


def generate_company_story(company, filings, financial_analysis):
    """
    Generate a company story using MCA filings and financial analysis.

    Existing company_events and financial_summary response fields
    are retained for frontend compatibility.
    """

    events = []

    # --------------------------------------------------
    # 1. CREATE COMPANY EVENTS
    # --------------------------------------------------

    for filing in filings:

        form = filing.get("form")

        event = {
            "date": filing.get("filed"),
            "display_date": format_date(filing.get("filed")),
            "financial_year": filing.get("financial_year"),
            "filing_id": filing.get("id"),
            "event": form,
            "details": ""
        }

        if form == "Incorporation":

            event["details"] = (
                f"Company incorporated with initial capital "
                f"of {format_rupees(filing.get('capital_inr', 0))}."
            )

        elif form == "Share allotment":

            event["details"] = (
                f"{filing.get('shares')} shares allotted. "
                f"Amount raised: "
                f"{format_rupees(filing.get('raised_inr', 0))}."
            )

        elif form == "Director joined":

            event["details"] = (
                f"{filing.get('name')} joined as a director."
            )

        elif form == "Director left":

            event["details"] = (
                f"{filing.get('name')} left the board."
            )

        elif form == "Loan registered":

            event["details"] = (
                f"Loan registered with {filing.get('lender')} "
                f"for {format_rupees(filing.get('amount_inr', 0))}."
            )

        elif form == "Loan repaid":

            event["details"] = (
                f"Loan repayment recorded for "
                f"{filing.get('lender')}: "
                f"{format_rupees(filing.get('amount_inr', 0))}."
            )

        elif form == "Annual return":

            event["details"] = (
                f"Annual return recorded with "
                f"{filing.get('shareholders')} shareholders."
            )

        elif form == "Accounts":

            event["details"] = (
                "Financial statement filed for "
                f"{filing.get('financial_year')}."
            )

        events.append(event)

    # --------------------------------------------------
    # 2. SORT EVENTS CHRONOLOGICALLY
    # --------------------------------------------------

    def parse_date(event):

        date_value = event.get("date")

        for date_format in ("%Y-%m-%d", "%d/%m/%Y"):

            try:
                return datetime.strptime(date_value, date_format)

            except (ValueError, TypeError):
                continue

        return datetime.max

    events.sort(key=parse_date)

    # --------------------------------------------------
    # 3. FINANCIAL SUMMARY
    # --------------------------------------------------

    yearly_data = financial_analysis.get("yearly_analysis", [])

    highest_revenue = (
        max(yearly_data, key=lambda x: x["revenue_lakhs"])
        if yearly_data else None
    )

    highest_profit = (
        max(yearly_data, key=lambda x: x["profit_lakhs"])
        if yearly_data else None
    )

    loss_years = [
        item["financial_year"]
        for item in yearly_data
        if item["profit_lakhs"] < 0
    ]

    financial_summary = {

        "total_revenue_lakhs":
            financial_analysis.get("total_revenue_lakhs", 0),

        "total_profit_lakhs":
            financial_analysis.get("total_profit_lakhs", 0),

        "highest_revenue_year":
            highest_revenue["financial_year"]
            if highest_revenue else None,

        "highest_revenue_lakhs":
            highest_revenue["revenue_lakhs"]
            if highest_revenue else None,

        "highest_profit_year":
            highest_profit["financial_year"]
            if highest_profit else None,

        "highest_profit_lakhs":
            highest_profit["profit_lakhs"]
            if highest_profit else None,

        "loss_years": loss_years
    }

    # --------------------------------------------------
    # 4. GROUP FINANCIAL YEARS INTO BUSINESS PHASES
    # --------------------------------------------------

    phase_definitions = [
        {
            "id": "foundation",
            "title": "Foundation and Early Growth",
            "period": "2016-17 to 2018-19",
            "years": ["2016-17", "2017-18", "2018-19"]
        },
        {
            "id": "development",
            "title": "Capital and Financial Challenges",
            "period": "2019-20 to 2020-21",
            "years": ["2019-20", "2020-21"]
        },
        {
            "id": "expansion",
            "title": "Expansion and Recent Financial Movements",
            "period": "2021-22 to 2024-25",
            "years": ["2021-22", "2022-23", "2023-24", "2024-25"]
        }
    ]

    phases = []

    for definition in phase_definitions:

        phase_accounts = [
            item
            for item in yearly_data
            if item["financial_year"] in definition["years"]
        ]

        phase_filings = [
            filing
            for filing in filings
            if filing.get("financial_year") in definition["years"]
        ]

        phase_events = [
            event
            for event in events
            if event.get("financial_year") in definition["years"]
        ]

        phase_revenue = sum(
            item["revenue_lakhs"]
            for item in phase_accounts
        )

        phase_profit = sum(
            item["profit_lakhs"]
            for item in phase_accounts
        )

        # Extract filing references
        filing_references = list(dict.fromkeys(
            filing.get("id")
            for filing in phase_filings
            if filing.get("id")
        ))

        years_available = [
            item["financial_year"]
            for item in phase_accounts
        ]

        # --------------------------------------------------
        # Phase-specific narrative
        # --------------------------------------------------

        if definition["id"] == "foundation":

            narrative = (
                "The company moved from incorporation into its "
                "early operating years. Available accounts show "
                "revenue increasing across the reported period "
                "and a transition from an initial loss to "
                "positive reported profits."
            )

            owner_meaning = (
                "This period provides the starting point for "
                "understanding the company's early financial "
                "development and its movement towards profitability."
            )

        elif definition["id"] == "development":

            narrative = (
                "The company recorded a loss in FY 2019-20. "
                "The filing records also show share allotment "
                "and loan-related corporate events. No Accounts "
                "filing is available for FY 2020-21."
            )

            owner_meaning = (
                "The reported loss and missing financial year "
                "make this period important for reviewing "
                "financial performance and financing records."
            )

        else:

            narrative = (
                "The available accounts show a return to reported "
                "profitability, followed by further revenue growth. "
                "The records include a revised FY 2021-22 statement. "
                "FY 2023-24 reports unusually low revenue compared "
                "with the previous available year, followed by a "
                "substantial increase in FY 2024-25."
            )

            owner_meaning = (
                "The latest financial movements are significant. "
                "The FY 2023-24 decline and FY 2024-25 increase "
                "should be verified against the underlying "
                "financial statements before drawing conclusions "
                "about the company's growth."
            )

        phase = {

            "id": definition["id"],

            "title": definition["title"],

            "period": definition["period"],

            "years_available": years_available,

            "narrative": narrative,

            "owner_meaning": owner_meaning,

            "financial_highlights": {
                "reported_years": len(phase_accounts),
                "total_revenue_lakhs": round(phase_revenue, 2),
                "total_profit_lakhs": round(phase_profit, 2)
            },

            "filing_references": filing_references,

            "events": phase_events
        }

        phases.append(phase)

    # --------------------------------------------------
    # 5. GENERATE BUSINESS INSIGHTS
    # --------------------------------------------------

    business_insights = []

    if highest_revenue:

        business_insights.append({
            "category": "Revenue",
            "title": "Highest reported revenue",
            "message": (
                f"The highest reported revenue is "
                f"Rs. {highest_revenue['revenue_lakhs']:,.2f} lakh "
                f"in FY {highest_revenue['financial_year']}."
            ),
            "financial_year": highest_revenue["financial_year"],
            "type": "financial_highlight"
        })

    if highest_profit:

        business_insights.append({
            "category": "Profitability",
            "title": "Highest reported profit",
            "message": (
                f"The highest reported profit is "
                f"Rs. {highest_profit['profit_lakhs']:,.2f} lakh "
                f"in FY {highest_profit['financial_year']}."
            ),
            "financial_year": highest_profit["financial_year"],
            "type": "financial_highlight"
        })

    if loss_years:

        business_insights.append({
            "category": "Profitability",
            "title": "Reported loss years",
            "message": (
                "Reported losses were identified in: "
                + ", ".join(loss_years)
                + "."
            ),
            "financial_years": loss_years,
            "type": "financial_observation"
        })

    # --------------------------------------------------
    # 6. IDENTIFY UNUSUAL REVENUE MOVEMENTS
    # --------------------------------------------------

    for item in yearly_data:

        growth = item.get("revenue_growth_percentage")

        if growth is None:
            continue

        if abs(growth) >= 50:

            business_insights.append({
                "category": "Revenue movement",
                "title": "Unusual revenue movement",
                "financial_year": item["financial_year"],
                "change_percentage": growth,
                "comparison_financial_year": item.get(
                    "comparison_financial_year"
                ),
                "message": (
                    f"Revenue changed by {growth:.2f}% in "
                    f"FY {item['financial_year']} compared with "
                    f"the previous available financial year."
                ),
                "type": "investigation"
            })

    # --------------------------------------------------
    # 7. FINAL RESPONSE
    # --------------------------------------------------

    story = {

        "company": company,

        "financial_summary": financial_summary,

        "company_events": events,

        "business_phases": phases,

        "business_insights": business_insights
    }

    return story
