// Kiểm dữ liệu của hai route khách gửi lên (01/12/2026), tách khỏi routes/b2c.js để kiểm thử
// không cần Postgres:
//   POST /api/b2c/products/:id/reviews — mã sản phẩm, điểm 1–5, nội dung 1–2000 ký tự
//   POST /api/b2c/auth/set-password    — mật khẩu 6–128 ký tự (cùng quy tắc với đăng ký, đặt lại)

const MAX_REVIEW_COMMENT = 2000;

function validateReviewInput(productId, body) {
  const b = body || {};
  if (!/^\d{1,18}$/.test(String(productId))) return { ok: false, error: 'Mã sản phẩm không hợp lệ' };
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Điểm đánh giá phải là số nguyên từ 1 đến 5' };
  }
  const comment = typeof b.comment === 'string' ? b.comment.trim() : '';
  if (!comment || comment.length > MAX_REVIEW_COMMENT) {
    return { ok: false, error: `Nội dung đánh giá phải từ 1 đến ${MAX_REVIEW_COMMENT} ký tự` };
  }
  return { ok: true, value: { productId: BigInt(productId), rating, comment } };
}

function isValidNewPassword(pw) {
  return typeof pw === 'string' && pw.length >= 6 && pw.length <= 128;
}

module.exports = { validateReviewInput, isValidNewPassword, MAX_REVIEW_COMMENT };
