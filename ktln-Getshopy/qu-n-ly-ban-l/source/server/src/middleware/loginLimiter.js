// Hạn mức riêng cho đăng nhập (01/12/2026) — chống dò mật khẩu. Trước đó hai route đăng nhập
// (/api/auth/login của quản trị, /api/b2c/auth/login của khách) chỉ chịu hạn mức chung
// 2000 lượt/phút/IP. skipSuccessfulRequests: chỉ lượt THẤT BẠI (mã >= 400) bị đếm, nên người
// đăng nhập đúng không bị chặn; sai quá `max` lần trong `windowMs` thì trả 429.
// Đếm trong Redis (chung cho mọi bản server), Redis lỗi thì về bộ nhớ — middleware/rateLimitStore.js.
const rateLimit = require('express-rate-limit');
const { createRateLimitStore } = require('./rateLimitStore');

const MSG_TOO_MANY_LOGINS = 'Đăng nhập sai quá nhiều lần, vui lòng thử lại sau 15 phút.';

function createLoginLimiter({ client = null, max, windowMs } = {}) {
  return rateLimit({
    windowMs: windowMs || 15 * 60 * 1000,
    max: max || Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
    skipSuccessfulRequests: true,
    message: { error: MSG_TOO_MANY_LOGINS },
    standardHeaders: true,
    legacyHeaders: false,
    store: createRateLimitStore({ client, prefix: 'rl:login:' }),
    passOnStoreError: true,
  });
}

module.exports = { createLoginLimiter, MSG_TOO_MANY_LOGINS };
