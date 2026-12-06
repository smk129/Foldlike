import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBankSms } from './smsParser.mjs';
import { deduplicateEvent, autoSettleFromCreditSms } from './dedupeEngine.mjs';
import { calculateXIRR, forecastCashFlowClashes } from './xirr.mjs';
import { computeUnequalSplit, buildUpiReminderLinks } from './splitEngine.mjs';

test('drops OTP SMS in memory', () => {
  const res = parseBankSms('482910 is your OTP for Slice login. Do not share.');
  assert.equal(res.dropped, true);
});

test('parses Slice UPI debit SMS accurately', () => {
  const res = parseBankSms('Rs. 1,850.00 debited from **9104 via Slice UPI to Zomato on 06-12-26. Ref 6334891201.');
  assert.equal(res.dropped, false);
  assert.equal(res.bank, 'Slice');
  assert.equal(res.amountPaise, 185000);
  assert.equal(res.accountLast4, '9104');
  assert.equal(res.merchant, 'Zomato');
});

test('deduplicates SMS and Email into one transaction', () => {
  const ledger = [];
  const now = Date.now();
  deduplicateEvent(ledger, { amountPaise: 118000, merchant: 'PVR Palazzo', accountLast4: '4821', timestampMs: now, source: 'SMS' });
  const second = deduplicateEvent(ledger, { amountPaise: 118000, merchant: 'PVR Palazzo IMAX', accountLast4: '4821', timestampMs: now + 60000, source: 'Email' });
  assert.equal(second.action, 'MERGED');
  assert.equal(ledger.length, 1);
  assert.deepEqual(ledger[0].sources, ['SMS', 'Email']);
});

test('auto-settles open group split from credit SMS', () => {
  const splits = [{ id: 's1', friendName: 'Arjun', owedPaise: 100000 }];
  const res = autoSettleFromCreditSms(splits, { txType: 'CREDIT', amountPaise: 100000, merchant: 'Arjun' });
  assert.equal(res.settledSplitId, 's1');
  assert.equal(splits[0].owedPaise, 0);
});

test('computes accurate annual XIRR and cash flow clashes', () => {
  const xirr = calculateXIRR([
    { date: '2025-01-01', amount: -100000 },
    { date: '2026-01-01', amount: 115000 }
  ]);
  assert.ok(xirr >= 14.9 && xirr <= 15.1);

  const forecast = forecastCashFlowClashes(500000, [
    { name: 'Rent', dayOfMonth: 5, amountPaise: 800000 }
  ]);
  assert.equal(forecast.clashes.length, 1);
  assert.equal(forecast.clashes[0].shortfallPaise, 300000);
});

test('builds unequal split and WhatsApp UPI reminder', () => {
  const split = computeUnequalSplit(100000, [{ name: 'Surya', amountPaise: 40000 }, { name: 'Arjun', amountPaise: 60000 }]);
  assert.equal(split.length, 2);
  const links = buildUpiReminderLinks('surya@slice', 'Arjun', 600, 'Dinner');
  assert.ok(links.upiUrl.startsWith('upi://pay?pa=surya%40slice'));
  assert.ok(links.whatsappUrl.startsWith('https://wa.me/?text='));
});
