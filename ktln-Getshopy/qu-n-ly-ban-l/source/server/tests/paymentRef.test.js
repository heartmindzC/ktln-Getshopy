// Kiểm thử services/payment/paymentRef.js (25/12/2026). Không cần node_modules:
//   node --test tests/paymentRef.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  generatePaymentRef,
  isValidPaymentRef,
  normalizeContent,
  extractPaymentRefs,
} = require('../src/services/payment/paymentRef');

test('mã sinh ra luôn hợp lệ và dò lại được từ nội dung', () => {
  for (let i = 0; i < 200; i++) {
    const ref = generatePaymentRef();
    assert.equal(isValidPaymentRef(ref), true);
    assert.deepEqual(extractPaymentRefs(`Thanh toan don hang ${ref.toLowerCase()}`), [ref]);
  }
});

test('GS giả chồng lên mã thật vẫn tìm ra mã thật (giao dịch SePay 110399778)', () => {
  const content = 'ZP7DIKNO6E2G SEVQR GSREBJZ8DWK';
  assert.equal(normalizeContent(content), 'ZP7DIKNO6E2GSEVQRGSREBJZ8DWK');
  assert.equal(isValidPaymentRef('GSREBJZ8DWK'), true);
  assert.deepEqual(extractPaymentRefs(content), ['GSREBJZ8DWK']);
});

test('chuỗi trùng mẫu nhưng sai checksum bị loại', () => {
  assert.deepEqual(extractPaymentRefs('GSEVQRGSREB'), []);
  assert.deepEqual(extractPaymentRefs('GSREBJZ8DWA'), []);
});

test('nội dung chứa hai mã hợp lệ trả về cả hai để caller đưa vào hàng đợi', () => {
  const a = generatePaymentRef();
  let b = generatePaymentRef();
  while (b === a) b = generatePaymentRef();
  assert.deepEqual(extractPaymentRefs(`${a} ${b}`).sort(), [a, b].sort());
});

test('không có nội dung thì không có mã', () => {
  assert.deepEqual(extractPaymentRefs(''), []);
  assert.deepEqual(extractPaymentRefs(null), []);
});
