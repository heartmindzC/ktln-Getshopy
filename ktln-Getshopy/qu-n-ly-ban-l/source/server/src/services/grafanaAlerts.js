// Lịch sử cảnh báo vận hành (01/12/2026). Grafana vẫn gửi email như cũ; cùng điểm nhận đó có thêm
// một webhook gọi POST /api/alerts/grafana-webhook, và mỗi lần BÁO, HẾT LỖI, cùng mỗi lần quản trị
// viên XÁC NHẬN được ghi thành một dòng của bảng analytics.alert_events (ClickHouse, bảng đã có sẵn,
// không đổi lược đồ). Bảng chỉ ghi thêm: trạng thái của một lần cảnh báo suy ra từ các dòng cùng
// (fingerprint, startsAt) — xem truy vấn trong index.js.
//
// Tách khỏi index.js để kiểm thử không cần ClickHouse: tests/grafana-alerts.test.js.
const crypto = require('crypto');

const MAX_ALERTS_PER_CALL = 100;
const SEVERITY = { critical: 'CRITICAL', error: 'HIGH', high: 'HIGH', warning: 'MEDIUM', info: 'LOW', low: 'LOW' };

/** So khớp "Authorization: Bearer <token>" thời gian hằng. Chưa đặt token thì luôn từ chối. */
function checkWebhookAuth(header, token) {
  if (!token) return false;
  const m = /^Bearer\s+(.+)$/i.exec(String(header || ''));
  if (!m) return false;
  const a = crypto.createHash('sha256').update(m[1].trim()).digest();
  const b = crypto.createHash('sha256').update(String(token)).digest();
  return crypto.timingSafeEqual(a, b);
}

const str = (v, max = 500) => (typeof v === 'string' ? v : v == null ? '' : String(v)).slice(0, max);

/** Mã ổn định cho một sự kiện: cùng lần cảnh báo + cùng trạng thái -> cùng mã (Grafana nhắc lại thì không thành dòng mới khi đọc). */
function eventId(fingerprint, startsAt, status) {
  return crypto.createHash('sha1').update(`${fingerprint}|${startsAt}|${status}`).digest('hex').slice(0, 20);
}

function isoOrNull(s) {
  const t = Date.parse(s);
  return Number.isFinite(t) && t > 0 ? new Date(t).toISOString() : null;
}

/**
 * Payload webhook của Grafana (định dạng kiểu Alertmanager: { status, alerts: [{ status, labels,
 * annotations, startsAt, endsAt, fingerprint, generatorURL }] }) -> các dòng của alert_events.
 * Cảnh báo sai định dạng bị bỏ qua, không làm hỏng cả lượt.
 */
function rowsFromGrafanaPayload(payload) {
  const alerts = Array.isArray(payload && payload.alerts) ? payload.alerts.slice(0, MAX_ALERTS_PER_CALL) : [];
  const rows = [];
  for (const a of alerts) {
    if (!a || typeof a !== 'object') continue;
    const status = a.status === 'resolved' ? 'resolved' : a.status === 'firing' ? 'firing' : null;
    const startsAt = isoOrNull(a.startsAt);
    if (!status || !startsAt) continue;
    const labels = a.labels && typeof a.labels === 'object' ? a.labels : {};
    const annotations = a.annotations && typeof a.annotations === 'object' ? a.annotations : {};
    const fingerprint = str(a.fingerprint, 64) || crypto.createHash('sha1').update(JSON.stringify(labels)).digest('hex').slice(0, 16);
    const endsAt = isoOrNull(a.endsAt);
    const at = status === 'resolved' && endsAt ? endsAt : startsAt;
    // Luật không truy vấn được nguồn dữ liệu (Prometheus / Loki ngừng): Grafana báo dưới tên chung
    // DatasourceError / DatasourceNoData, tên luật thật nằm ở nhãn rulename (thấy khi thử 01/12/2026).
    const dsKind = { DatasourceError: 'lỗi nguồn dữ liệu', DatasourceNoData: 'không có dữ liệu' }[labels.alertname];
    const ruleName = dsKind && labels.rulename ? `${labels.rulename} (${dsKind})` : labels.alertname;
    const message = annotations.summary || annotations.description
      || (dsKind && annotations.Error ? `Không truy vấn được nguồn dữ liệu: ${annotations.Error}` : '')
      || ruleName;
    rows.push({
      alert_id: eventId(fingerprint, startsAt, status),
      rule_name: str(ruleName, 200) || 'Cảnh báo',
      branch_id: str(labels.hostname || labels.instance || '', 200),
      severity: SEVERITY[str(labels.severity).toLowerCase()] || 'MEDIUM',
      message: str(message, 1000) || 'Cảnh báo',
      details: JSON.stringify({ source: 'grafana', status, fingerprint, startsAt, endsAt, labels, annotations, generatorURL: str(a.generatorURL, 500) }),
      triggered_at: at,
      acknowledged: 0,
      acknowledged_by: '',
      acknowledged_at: null,
    });
  }
  return rows;
}

/** Dòng "đã xác nhận" cho một lần cảnh báo, từ dòng BÁO của nó (đọc từ bảng). */
function acknowledgeRow(firing, adminLabel, now = new Date()) {
  const d = JSON.parse(firing.details || '{}');
  const at = now.toISOString();
  return {
    alert_id: eventId(d.fingerprint, d.startsAt, 'acknowledged'),
    rule_name: firing.rule_name,
    branch_id: firing.branch_id,
    severity: firing.severity,
    message: firing.message,
    details: JSON.stringify({ ...d, status: 'acknowledged' }),
    triggered_at: at,
    acknowledged: 1,
    acknowledged_by: str(adminLabel, 200),
    acknowledged_at: at,
  };
}

// ── Truy vấn (nguồn `from` thay được để kiểm trên dữ liệu mẫu) ─────────────
// Truy vấn con đổi tên cột (a_*): ClickHouse báo lỗi alias vòng nếu viết anyIf(severity, …) AS severity.
const EVENT_COLS = `
  alert_id AS a_id, rule_name AS a_rule, severity AS a_sev, message AS a_msg, branch_id AS a_branch,
  triggered_at AS a_at, acknowledged_by AS a_by,
  if(JSONExtractString(details, 'status') = '', 'firing', JSONExtractString(details, 'status')) AS st,
  if(JSONExtractString(details, 'fingerprint') = '', alert_id, JSONExtractString(details, 'fingerprint')) AS fp,
  JSONExtractString(details, 'startsAt') AS starts`;

/** Lần cảnh báo còn hiệu lực: có dòng BÁO, chưa có dòng HẾT LỖI hay XÁC NHẬN (trong 30 ngày). */
function activeAlertsSql(from = 'analytics.alert_events') {
  return `
    SELECT
      anyIf(a_id, st = 'firing')     AS event_id,
      anyIf(a_rule, st = 'firing')   AS event_type,
      anyIf(a_sev, st = 'firing')    AS severity,
      anyIf(a_msg, st = 'firing')    AS message,
      anyIf(a_branch, st = 'firing') AS branch_id,
      minIf(a_at, st = 'firing')     AS triggered_at,
      0 AS acknowledged
    FROM (SELECT ${EVENT_COLS} FROM ${from} WHERE triggered_at >= now() - INTERVAL 30 DAY)
    GROUP BY fp, starts
    HAVING countIf(st = 'firing') > 0 AND countIf(st IN ('resolved', 'acknowledged')) = 0
    ORDER BY
      CASE severity WHEN 'CRITICAL' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END,
      triggered_at DESC
    LIMIT 50`;
}

/** Mọi sự kiện, mới nhất trước; Grafana nhắc lại cùng mã sự kiện mỗi 4 giờ -> LIMIT 1 BY. */
function alertHistorySql(from = 'analytics.alert_events') {
  return `
    SELECT a_id AS event_id, a_rule AS event_type, a_sev AS severity, a_msg AS message, a_branch AS branch_id,
           a_at AS triggered_at, st AS status, a_by AS acknowledged_by
    FROM (SELECT ${EVENT_COLS} FROM ${from})
    ORDER BY a_at DESC
    LIMIT 1 BY a_id
    LIMIT 200`;
}

module.exports = {
  checkWebhookAuth, rowsFromGrafanaPayload, acknowledgeRow, eventId, activeAlertsSql, alertHistorySql,
  MAX_ALERTS_PER_CALL,
};
