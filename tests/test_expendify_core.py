"""
Expendify Core Processing & Financial Integrity Verification Suite
Validates:
- Heuristic offline OCR parsing of store names, dates, items, subtotals, tax, and totals
- Calculation consistency (Subtotal + Tax = Total)
- Resilient recovery from noisy / corrupted OCR inputs
- CSV export formatting and RFC-4180 compliance
- Local storage schema validation and corruption fallback
"""

import unittest
import json
import re
from datetime import datetime


def parse_receipt_locally(raw_text: str) -> dict:
    """Python reference implementation of the TS parseReceiptLocally logic."""
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    if not lines:
        return {
            "storeName": "Unknown Store",
            "date": datetime.now().strftime("%m/%d/%Y"),
            "items": [],
            "subtotal": 0.0,
            "tax": 0.0,
            "total": 0.0,
            "rawText": raw_text
        }

    # 1. Store name: first clean line
    store_name = "Unknown Store"
    for line in lines[:5]:
        if re.search(r"[a-zA-Z]{3,}", line) and not re.search(r"receipt|invoice|welcome|order", line, re.I):
            store_name = re.sub(r"[^a-zA-Z0-9 &',.-]", "", line).strip()
            break

    # 2. Date
    date = datetime.now().strftime("%m/%d/%Y")
    date_match = re.search(r"(\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b)|(\b\d{4}[/-]\d{1,2}[/-]\d{1,2}\b)", raw_text)
    if date_match:
        date = date_match.group(0)

    # 3. Items and financial amounts
    total = 0.0
    subtotal = 0.0
    tax = 0.0
    items = []
    price_pattern = re.compile(r"\$?\s*([0-9]+\.[0-9]{2})\b")

    for line in lines:
        upper = line.upper()
        if "TOTAL" in upper and "SUB" not in upper and "TAX" not in upper:
            m = price_pattern.search(line)
            if m:
                total = float(m.group(1))
                continue
        if "SUBTOTAL" in upper or "SUB TOTAL" in upper or "SUB-TOTAL" in upper:
            m = price_pattern.search(line)
            if m:
                subtotal = float(m.group(1))
                continue
        if any(w in upper for w in ["TAX", "VAT", "GST", "HST"]):
            m = price_pattern.search(line)
            if m:
                tax = float(m.group(1))
                continue

        # Line item
        item_match = re.match(r"^(.+?)\s+\$?([0-9]+\.[0-9]{2})$", line)
        if item_match and not re.search(r"total|tax|subtotal|balance|change|cash|visa|mastercard|amex|card", item_match.group(1), re.I):
            name = item_match.group(1).strip()
            price = float(item_match.group(2))
            if len(name) > 1 and 0 < price < 10000:
                items.append({"name": name, "price": price})

    if subtotal == 0.0 and items:
        subtotal = round(sum(it["price"] for it in items), 2)

    if total == 0.0:
        total = round(subtotal + tax, 2)

    return {
        "storeName": store_name,
        "date": date,
        "items": items,
        "subtotal": subtotal,
        "tax": tax,
        "total": total,
        "rawText": raw_text
    }


def generate_csv_export(receipts: list) -> str:
    """Generates RFC-4180 compliant CSV export from receipt data list."""
    headers = ["ID", "Store Name", "Date", "Subtotal", "Tax", "Total", "Item Count", "Status"]
    rows = []
    for r in receipts:
        clean_name = r["storeName"].replace('"', '""')
        rows.append(f'"{r["id"]}","{clean_name}","{r["date"]}",{r["subtotal"]:.2f},{r["tax"]:.2f},{r["total"]:.2f},{len(r.get("items", []))},"{r.get("status", "scanned")}"')
    return "\n".join([",".join(headers)] + rows)


def safe_parse_receipts(raw_json: str, default_history: list) -> list:
    """Safe schema validation for receipts stored in localStorage."""
    if not raw_json:
        return default_history
    try:
        parsed = json.loads(raw_json)
        if isinstance(parsed, list) and all(isinstance(x, dict) and "id" in x for x in parsed):
            return parsed
    except Exception:
        pass
    return default_history


class TestExpendifyCore(unittest.TestCase):
    def setUp(self):
        self.sample_raw_receipt = """
        WHOLE FOODS MARKET
        Store #10492 - Seattle, WA
        Date: 08/24/2026 14:32

        Organic Avocados      4.99
        Almond Milk           3.49
        Artisan Sourdough     5.25
        Dark Chocolate Bar    2.99

        SUBTOTAL             16.72
        TAX 8.5%              1.42
        TOTAL                18.14

        Thank you for shopping local!
        """

    def test_heuristic_receipt_parser_complete(self):
        """Validates extraction of store name, date, items, subtotal, tax, and total."""
        parsed = parse_receipt_locally(self.sample_raw_receipt)
        self.assertEqual(parsed["storeName"], "WHOLE FOODS MARKET")
        self.assertEqual(parsed["date"], "08/24/2026")
        self.assertEqual(len(parsed["items"]), 4)
        self.assertAlmostEqual(parsed["subtotal"], 16.72, places=2)
        self.assertAlmostEqual(parsed["tax"], 1.42, places=2)
        self.assertAlmostEqual(parsed["total"], 18.14, places=2)
        # Check financial consistency
        self.assertAlmostEqual(parsed["subtotal"] + parsed["tax"], parsed["total"], places=2)

    def test_missing_totals_automatic_inference(self):
        """When subtotal or total are missing from OCR text, they are computed automatically from items."""
        raw_text = """
        STARBUCKS COFFEE
        10/12/2026

        Caffe Latte       4.75
        Butter Croissant  3.25
        """
        parsed = parse_receipt_locally(raw_text)
        self.assertEqual(parsed["storeName"], "STARBUCKS COFFEE")
        self.assertEqual(len(parsed["items"]), 2)
        self.assertAlmostEqual(parsed["subtotal"], 8.00, places=2)
        self.assertAlmostEqual(parsed["total"], 8.00, places=2)

    def test_noisy_empty_input_resilience(self):
        """Empty or completely noisy OCR input gracefully returns default structure without crashing."""
        parsed = parse_receipt_locally("   \n\n  ###$$$%%%  \n  ")
        self.assertEqual(parsed["items"], [])
        self.assertEqual(parsed["subtotal"], 0.0)
        self.assertEqual(parsed["total"], 0.0)

    def test_csv_export_formatting(self):
        """CSV export outputs proper headers and escapes quotes in store names."""
        receipts = [
            {
                "id": "rec-1",
                "storeName": 'Trader Joe\'s "Super" Market',
                "date": "09/01/2026",
                "subtotal": 24.50,
                "tax": 2.00,
                "total": 26.50,
                "items": [{"name": "Bananas", "price": 1.50}],
                "status": "scanned"
            }
        ]
        csv_out = generate_csv_export(receipts)
        self.assertIn("ID,Store Name,Date,Subtotal,Tax,Total,Item Count,Status", csv_out)
        self.assertIn('"rec-1"', csv_out)
        self.assertIn('"Trader Joe\'s ""Super"" Market"', csv_out)
        self.assertIn("26.50", csv_out)

    def test_local_storage_recovery_from_corruption(self):
        """Corrupted JSON in localStorage falls back to default history rather than throwing unhandled exceptions."""
        default_history = [{"id": "init-1", "storeName": "Target", "total": 10.0}]
        
        # Test 1: malformed JSON string
        res = safe_parse_receipts("INVALID_JSON_CORRUPT{[[", default_history)
        self.assertEqual(res, default_history)

        # Test 2: JSON is a valid string/number instead of a list of objects
        res2 = safe_parse_receipts('"just a string"', default_history)
        self.assertEqual(res2, default_history)

        # Test 3: Valid JSON list
        valid_json = json.dumps([{"id": "rec-99", "storeName": "Costco", "total": 120.0}])
        res3 = safe_parse_receipts(valid_json, default_history)
        self.assertEqual(len(res3), 1)
        self.assertEqual(res3[0]["storeName"], "Costco")


if __name__ == "__main__":
    unittest.main()
