
def convert_to_lakhs(value, unit):

    if unit == "rupees":
        return value / 100000

    elif unit == "lakhs":
        return value

    elif unit == "crores":
        return value * 100

    return None


def normalize_filings(data):

    normalized_filings = []

    for filing in data["filings"]:

        record = filing.copy()

        # Process only financial statements
        if record.get("form") == "Accounts":

            unit = record.get("unit")

            record["revenue_lakhs"] = convert_to_lakhs(
                record.get("revenue"), unit
            )

            record["profit_lakhs"] = convert_to_lakhs(
                record.get("profit"), unit
            )

        normalized_filings.append(record)

    return normalized_filings
