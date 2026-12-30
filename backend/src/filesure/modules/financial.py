
def analyze_financials(selected_accounts):
    """
    Analyze selected annual financial statements.

    All financial amounts are in INR lakhs.
    Existing response fields are preserved for frontend compatibility.
    """

    accounts = sorted(
        selected_accounts,
        key=lambda x: x.get("financial_year") or ""
    )

    results = []

    previous_revenue = None
    previous_year = None

    total_revenue = 0
    total_profit = 0

    for filing in accounts:

        revenue = filing.get("revenue_lakhs")
        profit = filing.get("profit_lakhs")
        financial_year = filing.get("financial_year")

        if revenue is None or profit is None:
            continue

        revenue = float(revenue)
        profit = float(profit)

        # Calculate profit margin
        profit_margin = (
            (profit / revenue) * 100
            if revenue != 0 else None
        )

        # Calculate revenue growth against previous available year
        revenue_growth = None
        comparison_year = None
        comparison_note = None

        if previous_revenue is not None and previous_revenue != 0:

            revenue_growth = (
                (revenue - previous_revenue)
                / previous_revenue
            ) * 100

            comparison_year = previous_year

            # Check whether the comparison is consecutive
            try:
                previous_start = int(previous_year.split("-")[0])
                current_start = int(financial_year.split("-")[0])

                if current_start - previous_start == 1:
                    comparison_note = "Consecutive financial year comparison"
                else:
                    comparison_note = (
                        "Compared with previous available financial year; "
                        "one or more intervening years are unavailable."
                    )

            except (ValueError, AttributeError, TypeError):
                comparison_note = "Compared with previous available financial year."

        results.append({
            "financial_year": financial_year,

            "revenue_lakhs": round(revenue, 2),

            "profit_lakhs": round(profit, 2),

            "profit_margin_percentage": (
                round(profit_margin, 2)
                if profit_margin is not None else None
            ),

            "revenue_growth_percentage": (
                round(revenue_growth, 2)
                if revenue_growth is not None else None
            ),

            "comparison_financial_year": comparison_year,

            "comparison_note": comparison_note
        })

        total_revenue += revenue
        total_profit += profit

        previous_revenue = revenue
        previous_year = financial_year

    # Financial highlights
    highest_revenue = (
        max(results, key=lambda x: x["revenue_lakhs"])
        if results else None
    )

    highest_profit = (
        max(results, key=lambda x: x["profit_lakhs"])
        if results else None
    )

    loss_years = [
        item["financial_year"]
        for item in results
        if item["profit_lakhs"] < 0
    ]

    return {
        "total_revenue_lakhs": round(total_revenue, 2),

        "total_profit_lakhs": round(total_profit, 2),

        "financial_years_analyzed": len(results),

        "yearly_analysis": results,

        "highest_revenue_year": (
            highest_revenue["financial_year"]
            if highest_revenue else None
        ),

        "highest_revenue_lakhs": (
            highest_revenue["revenue_lakhs"]
            if highest_revenue else None
        ),

        "highest_profit_year": (
            highest_profit["financial_year"]
            if highest_profit else None
        ),

        "highest_profit_lakhs": (
            highest_profit["profit_lakhs"]
            if highest_profit else None
        ),

        "loss_years": loss_years
    }
