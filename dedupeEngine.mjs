export function deduplicateEvent(existingLedger, incoming, windowMs = 5 * 60 * 1000) {
  const match = existingLedger.find(tx => {
    if (tx.utrrn && incoming.utrrn && tx.utrrn === incoming.utrrn) return true;
    const sameAmt = tx.amountPaise === incoming.amountPaise;
    const nearTime = Math.abs((tx.timestampMs || 0) - (incoming.timestampMs || 0)) <= windowMs;
    const sameAcc = !tx.accountLast4 || !incoming.accountLast4 || tx.accountLast4 === incoming.accountLast4;
    const similarMerch = tx.merchant.toLowerCase().includes(incoming.merchant.toLowerCase().split(' ')[0]) ||
                         incoming.merchant.toLowerCase().includes(tx.merchant.toLowerCase().split(' ')[0]);
    return sameAmt && nearTime && sameAcc && similarMerch;
  });

  if (match) {
    if (!match.sources.includes(incoming.source)) match.sources.push(incoming.source);
    if (incoming.source === 'AA') match.settled = true;
    return { action: 'MERGED', transaction: match };
  }

  const created = {
    id: 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    ...incoming,
    sources: [incoming.source],
    scope: 'PENDING',
    settled: incoming.source === 'AA'
  };
  existingLedger.unshift(created);
  return { action: 'INSERTED', transaction: created };
}

export function autoSettleFromCreditSms(openGroupSplits, creditEvent) {
  if (!creditEvent || creditEvent.txType !== 'CREDIT') return null;
  const match = openGroupSplits.find(s =>
    s.owedPaise >= creditEvent.amountPaise &&
    (s.friendName.toLowerCase().includes(creditEvent.merchant.toLowerCase()) ||
     creditEvent.merchant.toLowerCase().includes(s.friendName.toLowerCase()))
  );
  if (!match) return null;
  match.owedPaise -= creditEvent.amountPaise;
  return { settledSplitId: match.id, amountPaise: creditEvent.amountPaise };
}
