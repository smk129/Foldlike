export function computeUnequalSplit(totalPaise, shares) {
  const allocated = shares.reduce((s, x) => s + x.amountPaise, 0);
  if (allocated !== totalPaise) {
    throw new Error(`Split mismatch: allocated ${allocated} !== total ${totalPaise}`);
  }
  return shares;
}

export function buildUpiReminderLinks(upiId, friendName, amountInr, note) {
  const pa = encodeURIComponent(upiId);
  const tn = encodeURIComponent(note || 'Split settlement');
  const upiUrl = `upi://pay?pa=${pa}&pn=Personal%20CFO&am=${amountInr}&cu=INR&tn=${tn}`;
  const msg = `Hi ${friendName}, ₹${amountInr} is pending for ${note}. Pay via UPI: ${upiUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  return { upiUrl, whatsappUrl, message: msg };
}
