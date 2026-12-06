const OTP_RE = /\b(otp|one\s*time\s*password|verification\s*code|cvv|mpin)\b/i;

const BANK_TEMPLATES = [
  {
    bank: 'Slice',
    re: /(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)\s+(debited|credited).*?\*\*(\d{4}).*?(?:to|at|from)\s+([A-Za-z0-9 :&._-]+?)(?:\s+on|\.|,|$).*?(?:Ref|UTR)\s*[:#]?\s*(\d{6,16})?/i
  },
  {
    bank: 'HDFC',
    re: /(?:INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)\s+(spent|debited|credited).*?(?:Card|a\/c)\s*\*\*(\d{4}).*?(?:at|to|from)\s+([A-Za-z0-9 :&._-]+?)(?:\s+on|\.|,|$)/i
  },
  {
    bank: 'ICICI',
    re: /Acct\s*\*\*(\d{4})\s+(debited|credited)\s+(?:with\s+)?(?:INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?).*?(?:Info:|at|to)\s*([A-Za-z0-9 :&._-]+?)(?:\s+on|\.|,|$)/i,
    iciciOrder: true
  },
  {
    bank: 'Generic',
    re: /(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)\s+(debited|credited|spent|paid).*?\*\*(\d{4}).*?(?:to|at|from)\s+([A-Za-z0-9 :&._-]+?)(?:\s+on|\.|,|$)/i
  }
];

export function parseBankSms(rawText, timestampMs = Date.now()) {
  if (!rawText || OTP_RE.test(rawText)) {
    return { dropped: true, reason: 'OTP_OR_AUTH_DROPPED_IN_MEMORY' };
  }

  for (const tpl of BANK_TEMPLATES) {
    const m = rawText.match(tpl.re);
    if (!m) continue;

    const amountStr = tpl.iciciOrder ? m[3] : m[1];
    const verb = (tpl.iciciOrder ? m[2] : m[2]).toLowerCase();
    const last4 = tpl.iciciOrder ? m[1] : m[3];
    const merchant = (m[4] || 'Unknown').trim();
    const utrrn = m[5] || null;
    const amountPaise = Math.round(parseFloat(amountStr.replace(/,/g, '')) * 100);
    const txType = verb.includes('credit') ? 'CREDIT' : 'DEBIT';

    return {
      dropped: false,
      bank: tpl.bank,
      amountPaise,
      txType,
      accountLast4: last4,
      merchant,
      utrrn,
      timestampMs,
      source: 'SMS'
    };
  }
  return { dropped: true, reason: 'UNRECOGNIZED_FORMAT' };
}
