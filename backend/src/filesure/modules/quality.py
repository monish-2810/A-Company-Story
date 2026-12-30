
def analyze_data_quality(filings, selected_accounts):
    """
    Identify potential data quality and financial review observations.

    Observations are not automatically treated as confirmed errors.
    Original filing values are not modified.
    """

    issues = []

    # 1. Identify missing financial years

    expected_years = [
        "2016-17",
        "2017-18",
        "2018-19",
        "2019-20",
        "2020-21",
        "2021-22",
        "2022-23",
        "2023-24",
        "2024-25"
    ]

    available_years = {
        filing.get("financial_year")
        for filing in filings
        if (
            filing.get("form") == "Accounts"
            and filing.get("financial_year")
        )
    }

    for year in expected_years:

        if year not in available_years:

            issues.append({
                "type": "Missing financial year",
                "year": year,
                "severity": "High",

                "message": (
                    f"No Accounts filing found for {year}."
                ),

                "recommendation": (
                    "Verify whether the filing is unavailable, "
                    "delayed or missing."
                )
            })

    # 2. Identify unusual revenue fluctuations

    accounts = [
        filing
        for filing in selected_accounts
        if (
            filing.get("revenue_lakhs") is not None
            and filing.get("financial_year")
        )
    ]

    accounts.sort(
        key=lambda x: x.get("financial_year") or ""
    )

    for index in range(1, len(accounts)):

        previous = accounts[index - 1]
        current = accounts[index]

        previous_revenue = float(previous["revenue_lakhs"])
        current_revenue = float(current["revenue_lakhs"])

        previous_year = previous.get("financial_year")
        current_year = current.get("financial_year")

        if previous_revenue <= 0:
            continue

        change = (
            (current_revenue - previous_revenue)
            / previous_revenue
        ) * 100

        if abs(change) >= 50:

            # Determine whether the comparison is consecutive
            try:
                previous_start = int(previous_year.split("-")[0])
                current_start = int(current_year.split("-")[0])

                consecutive = (
                    current_start - previous_start == 1
                )

            except (ValueError, AttributeError, TypeError):
                consecutive = False

            comparison_note = (
                "the previous consecutive financial year"
                if consecutive
                else "the previous available financial year"
            )

            issues.append({
                "type": "Unusual revenue fluctuation",

                "year": current_year,

                "severity": "Medium",

                "change_percentage": round(change, 2),

                "comparison_financial_year": previous_year,

                "message": (
                    f"Revenue changed by {round(change, 2)}% "
                    f"compared with {comparison_note} "
                    f"({previous_year})."
                ),
                "recommendation": (
                    "Review the financial statement and verify "
                    "the reason for the movement. Check whether "
                    "the change reflects actual business activity "
                    "or a reporting difference."
                )
            })

    # 3. Identify revised accounts

    for filing in filings:

        if (
            filing.get("form") == "Accounts"
            and str(filing.get("note", "")).strip().lower() == "revised"
        ):

            issues.append({
                "type": "Revised financial statement",

                "year": filing.get("financial_year"),

                "severity": "Medium",

                "filing_id": filing.get("id"),

                "message": (
                    "A revised Accounts filing was identified."
                ),

                "recommendation": (
                    "Compare the original and revised financial "
                    "figures and use the appropriate revised "
                    "statement for financial analysis."
                )
            })

    return issues
