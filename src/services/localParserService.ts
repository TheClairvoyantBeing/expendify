import { ReceiptData, ReceiptItem } from '../types';

/**
 * Heuristic Local Receipt Parser
 * Parses raw OCR text locally using regex patterns without external API dependencies.
 */
export const parseReceiptLocally = (rawText: string): Partial<ReceiptData> => {
  const lines = rawText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (lines.length === 0) {
    return {
      storeName: 'Unknown Store',
      date: new Date().toLocaleDateString(),
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
      rawText
    };
  }

  // 1. Store name: First valid alphanumeric line (skip standalone symbols/numbers)
  let storeName = 'Unknown Store';
  for (const line of lines.slice(0, 5)) {
    if (/[a-zA-Z]{3,}/.test(line) && !/receipt|invoice|welcome|order/i.test(line)) {
      storeName = line.replace(/[^a-zA-Z0-9 &',.-]/g, '').trim();
      break;
    }
  }

  // 2. Date extraction: MM/DD/YYYY, DD/MM/YYYY, or YYYY-MM-DD
  let date = new Date().toLocaleDateString();
  const dateRegex = /(\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b)|(\b\d{4}[/-]\d{1,2}[/-]\d{1,2}\b)/;
  for (const line of lines) {
    const match = line.match(dateRegex);
    if (match) {
      date = match[0];
      break;
    }
  }

  // 3. Totals and line items
  let total = 0;
  let subtotal = 0;
  let tax = 0;
  const items: ReceiptItem[] = [];

  const priceRegex = /\$?\s*([0-9]+\.[0-9]{2})\b/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const upper = line.toUpperCase();

    // Look for Total
    if (upper.includes('TOTAL') && !upper.includes('SUB') && !upper.includes('TAX')) {
      const match = line.match(priceRegex);
      if (match) {
        total = parseFloat(match[1]);
        continue;
      }
    }

    // Look for Subtotal
    if (upper.includes('SUBTOTAL') || upper.includes('SUB TOTAL') || upper.includes('SUB-TOTAL')) {
      const match = line.match(priceRegex);
      if (match) {
        subtotal = parseFloat(match[1]);
        continue;
      }
    }

    // Look for Tax
    if (upper.includes('TAX') || upper.includes('VAT') || upper.includes('GST') || upper.includes('HST')) {
      const match = line.match(priceRegex);
      if (match) {
        tax = parseFloat(match[1]);
        continue;
      }
    }

    // Potential Item line: Has description and ends with price
    const itemMatch = line.match(/^(.+?)\s+\$?([0-9]+\.[0-9]{2})$/);
    if (itemMatch && !/total|tax|subtotal|balance|change|cash|visa|mastercard|amex|card/i.test(itemMatch[1])) {
      const name = itemMatch[1].trim();
      const price = parseFloat(itemMatch[2]);
      if (name.length > 1 && price > 0 && price < 10000) {
        items.push({
          id: `local-${Date.now()}-${items.length}`,
          name,
          price,
          confidence: 0.85
        });
      }
    }
  }

  // If subtotal is missing, sum items
  if (subtotal === 0 && items.length > 0) {
    subtotal = parseFloat(items.reduce((sum, it) => sum + it.price, 0).toFixed(2));
  }

  // If total is missing, subtotal + tax
  if (total === 0) {
    total = parseFloat((subtotal + tax).toFixed(2));
  }

  return {
    storeName,
    date,
    time: '',
    items,
    subtotal,
    tax,
    total,
    rawText
  };
};
