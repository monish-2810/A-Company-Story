
def manage_filings(filings):

    unique_filings = []
    seen_records = set()
    duplicate_filings = []

    # Step 1: Identify exact duplicate records
    for filing in filings:

        record_key = (
            filing.get("id"),
            filing.get("form"),
            filing.get("financial_year")
        )

        if record_key in seen_records:
            duplicate_filings.append(filing)
            continue

        seen_records.add(record_key)
        unique_filings.append(filing)

    # Step 2: Identify revised financial statements
    financial_filings = []

    for filing in unique_filings:

        if filing.get("form") == "Accounts":
            financial_filings.append(filing)

    # Step 3: Select the latest filing for each financial year
    selected_filings = {}

    for filing in financial_filings:

        year = filing.get("financial_year")

        if year not in selected_filings:
            selected_filings[year] = filing

        elif filing.get("note") == "Revised":
            selected_filings[year] = filing

    return {
        "unique_filings": unique_filings,
        "duplicate_filings": duplicate_filings,
        "selected_accounts": list(selected_filings.values())
    }
