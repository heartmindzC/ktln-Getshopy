// Kiểm thử các bản vá bảo mật ngày 01/12/2026:
//   services/reviewInput.js      dữ liệu gửi đánh giá, quy tắc mật khẩu đặt lần đầu
//   middleware/loginLimiter.js   chỉ đếm lượt đăng nhập thất bại, quá hạn mức thì 429
// Không cần Postgres hay Redis (limiter chạy MemoryStore khi không có client):
//   node --test tests/security-fixes.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

const { validateReviewInput, isValidNewPassword, MAX_REVIEW_COMMENT } = require('../src/services/reviewInput');
const { createLoginLimiter, MSG_TOO_MANY_LOGINS } = require('../src/middleware/loginLimiter');

// ─── Đánh giá sản phẩm ──────────────────────────────────────────────────────

test('validateReviewInput: dữ liệu đúng -> mã BigInt, điểm số nguyên, nội dung đã cắt khoảng trắng', () => {
  const r = validateReviewInput('123', { rating: '5', comment: '  Máy chạy êm  ' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.value, { productId: 123n, rating: 5, comment: 'Máy chạy êm' });
});

test('validateReviewInput: từ chối mã sản phẩm lạ', () => {
  for (const id of ['abc', '-1', '1.5', '', '1234567890123456789', '1 OR 1=1']) {
    assert.equal(validateReviewInput(id, { rating: 4, comment: 'ok' }).ok, false, `phải từ chối mã ${JSON.stringify(id)}`);
  }
});

test('validateReviewInput: điểm phải là số nguyên 1–5', () => {
  for (const rating of [0, 6, 4.5, '', null, undefined, 'năm', -3]) {
    assert.equal(validateReviewInput('1', { rating, comment: 'ok' }).ok, false, `phải từ chối điểm ${JSON.stringify(rating)}`);
  }
  for (const rating of [1, 3, '5']) assert.equal(validateReviewInput('1', { rating, comment: 'ok' }).ok, true);
});

test('validateReviewInput: nội dung rỗng, chỉ khoảng trắng, không phải chuỗi hoặc quá dài bị từ chối', () => {
  for (const comment of ['', '   ', undefined, { a: 1 }, 'x'.repeat(MAX_REVIEW_COMMENT + 1)]) {
    assert.equal(validateReviewInput('1', { rating: 5, comment }).ok, false);
  }
  assert.equal(validateReviewInput('1', { rating: 5, comment: 'x'.repeat(MAX_REVIEW_COMMENT) }).ok, true);
});

test('validateReviewInput: không lấy tên người đánh giá từ body', () => {
  const r = validateReviewInput('1', { rating: 5, comment: 'ok', reviewer: 'Quản trị viên' });
  assert.equal('reviewer' in r.value, false);
});

// ─── Mật khẩu đặt lần đầu ───────────────────────────────────────────────────

test('isValidNewPassword: 6–128 ký tự, phải là chuỗi', () => {
  assert.equal(isValidNewPassword('123456'), true);
  assert.equal(isValidNewPassword('x'.repeat(128)), true);
  for (const pw of ['', '12345', 'x'.repeat(129), undefined, null, 123456, ['123456']]) {
    assert.equal(isValidNewPassword(pw), false, `phải từ chối ${JSON.stringify(pw)}`);
  }
});

// ─── Giới hạn đăng nhập ─────────────────────────────────────────────────────

function post(port, path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port, path, method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } }, (res) => {
      let buf = '';
      res.on('data', (c) => { buf += c; });
      res.on('end', () => resolve({ status: res.statusCode, body: buf ? JSON.parse(buf) : null }));
    });
    req.on('error', reject);
    req.end(data);
  });
}

async function withLoginApp(max, fn) {
  const app = express();
  app.use(express.json());
  app.use('/login', createLoginLimiter({ max }));
  app.post('/login', (req, res) => (req.body.password === 'dung' ? res.json({ ok: true }) : res.status(401).json({ error: 'sai' })));
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  try { await fn(server.address().port); } finally { await new Promise((r) => server.close(r)); }
}

test('loginLimiter: sai quá hạn mức thì 429, kể cả khi lần sau gõ đúng', async () => {
  await withLoginApp(3, async (port) => {
    for (let i = 0; i < 3; i++) assert.equal((await post(port, '/login', { password: 'sai' })).status, 401);
    const blocked = await post(port, '/login', { password: 'dung' });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.error, MSG_TOO_MANY_LOGINS);
  });
});

test('loginLimiter: lượt đăng nhập đúng không bị đếm', async () => {
  await withLoginApp(3, async (port) => {
    for (let i = 0; i < 10; i++) assert.equal((await post(port, '/login', { password: 'dung' })).status, 200);
    for (let i = 0; i < 3; i++) assert.equal((await post(port, '/login', { password: 'sai' })).status, 401);
    assert.equal((await post(port, '/login', { password: 'sai' })).status, 429);
  });
});

// ─── Đánh dấu đã giao (orderLifecycle.markDelivered) ────────────────────────

const lifecycle = require('../src/services/payment/orderLifecycle');

function fakeTx(order) {
  const writes = [];
  return {
    writes,
    order: {
      findUnique: async () => order,
      update: async (args) => { writes.push(['order.update', args]); return { ...order, ...args.data }; },
    },
    loyaltyTransaction: { count: async () => 0, create: async (a) => { writes.push(['loyalty.create', a]); } },
    b2CCustomer: { update: async (a) => { writes.push(['customer.update', a]); } },
  };
}

test('markDelivered: đơn chuyển khoản còn chờ thanh toán bị từ chối, không ghi gì, không tích điểm', async () => {
  const tx = fakeTx({ id: 'O1', status: 'PENDING_PAYMENT', payment_method: 'BANK_TRANSFER', payment_status: 'PENDING', total: 5_000_000, customer_id: 7n });
  await assert.rejects(() => lifecycle.markDelivered(tx, 'O1'), /chờ thanh toán/);
  assert.deepEqual(tx.writes, []);
});

test('markDelivered: chỉ nhận đơn CONFIRMED hoặc SHIPPING', async () => {
  for (const status of ['CONFIRMED', 'SHIPPING']) {
    const tx = fakeTx({ id: 'O2', status, payment_method: 'COD', payment_status: 'UNPAID', total: 1_000_000, customer_id: null });
    const r = await lifecycle.markDelivered(tx, 'O2');
    assert.equal(tx.writes[0][1].data.status, 'DELIVERED', status);
    assert.equal(tx.writes[0][1].data.payment_status, 'PAID', 'COD ghi nhận đã thu tiền lúc giao');
    assert.equal(r.earned, 0);
  }
  await assert.rejects(() => lifecycle.markDelivered(fakeTx({ id: 'O3', status: 'CANCELLED' }), 'O3'), /đã huỷ/);
});
