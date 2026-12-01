// Kiểm thử lịch sử cảnh báo từ Grafana (services/grafanaAlerts.js, 01/12/2026). Không cần ClickHouse:
//   node --test tests/grafana-alerts.test.js
// Phần SQL (activeAlertsSql / alertHistorySql) đã chạy thử trên ClickHouse với dữ liệu mẫu nạp bằng
// format(JSONEachRow, …); ở đây chỉ kiểm vài bất biến của câu lệnh.
const test = require('node:test');
const assert = require('node:assert/strict');
const ga = require('../src/services/grafanaAlerts');

const alert = (over = {}) => ({
  status: 'firing',
  fingerprint: 'abc123',
  labels: { alertname: 'Server treo', severity: 'critical', hostname: 'srv-1', nhom: 'server' },
  annotations: { summary: 'Bản server srv-1 không trả lời hơn 1 phút.' },
  startsAt: '2026-12-01T12:37:39.000Z',
  endsAt: '0001-01-01T00:00:00Z',
  generatorURL: 'http://localhost:3001/alerting/grafana/x/view',
  ...over,
});

test('checkWebhookAuth: đúng khoá mới qua; chưa đặt khoá thì luôn từ chối', () => {
  assert.equal(ga.checkWebhookAuth('Bearer bi-mat', 'bi-mat'), true);
  assert.equal(ga.checkWebhookAuth('bearer  bi-mat ', 'bi-mat'), true);
  for (const h of ['Bearer sai', 'bi-mat', 'Basic bi-mat', '', undefined]) {
    assert.equal(ga.checkWebhookAuth(h, 'bi-mat'), false, `phải từ chối ${JSON.stringify(h)}`);
  }
  assert.equal(ga.checkWebhookAuth('Bearer ', ''), false);
  assert.equal(ga.checkWebhookAuth('Bearer x', undefined), false);
});

test('rowsFromGrafanaPayload: cảnh báo đang báo -> một dòng firing, mức CRITICAL, thời điểm = startsAt', () => {
  const [r] = ga.rowsFromGrafanaPayload({ status: 'firing', alerts: [alert()] });
  assert.equal(r.rule_name, 'Server treo');
  assert.equal(r.severity, 'CRITICAL');
  assert.equal(r.branch_id, 'srv-1');
  assert.equal(r.message, 'Bản server srv-1 không trả lời hơn 1 phút.');
  assert.equal(r.triggered_at, '2026-12-01T12:37:39.000Z');
  assert.equal(r.acknowledged, 0);
  const d = JSON.parse(r.details);
  assert.equal(d.source, 'grafana');
  assert.equal(d.status, 'firing');
  assert.equal(d.fingerprint, 'abc123');
  assert.equal(d.labels.nhom, 'server');
});

test('rowsFromGrafanaPayload: hết lỗi -> dòng resolved tại endsAt, cùng lần cảnh báo (fingerprint, startsAt)', () => {
  const [f] = ga.rowsFromGrafanaPayload({ alerts: [alert()] });
  const [r] = ga.rowsFromGrafanaPayload({ alerts: [alert({ status: 'resolved', endsAt: '2026-12-01T12:40:00.000Z' })] });
  assert.equal(JSON.parse(r.details).status, 'resolved');
  assert.equal(r.triggered_at, '2026-12-01T12:40:00.000Z');
  assert.equal(JSON.parse(r.details).startsAt, JSON.parse(f.details).startsAt);
  assert.notEqual(r.alert_id, f.alert_id);
});

test('rowsFromGrafanaPayload: Grafana nhắc lại cùng cảnh báo -> cùng mã sự kiện', () => {
  const a = ga.rowsFromGrafanaPayload({ alerts: [alert()] })[0];
  const b = ga.rowsFromGrafanaPayload({ alerts: [alert({ annotations: { summary: 'nhắc lại' } })] })[0];
  assert.equal(a.alert_id, b.alert_id);
  assert.match(a.alert_id, /^[0-9a-f]{20}$/);
});

test('rowsFromGrafanaPayload: đổi mức warning -> MEDIUM, nhãn lạ -> MEDIUM, thiếu hostname thì lấy instance', () => {
  const [w] = ga.rowsFromGrafanaPayload({ alerts: [alert({ labels: { alertname: 'Thiếu server', severity: 'warning' } })] });
  assert.equal(w.severity, 'MEDIUM');
  assert.equal(w.branch_id, '');
  const [x] = ga.rowsFromGrafanaPayload({ alerts: [alert({ labels: { alertname: 'Đường public', severity: 'la', instance: 'https://x' } })] });
  assert.equal(x.severity, 'MEDIUM');
  assert.equal(x.branch_id, 'https://x');
});

test('rowsFromGrafanaPayload: bỏ qua cảnh báo sai định dạng, không làm hỏng cả lượt; tối đa 100 cảnh báo', () => {
  const rows = ga.rowsFromGrafanaPayload({ alerts: [null, 'x', alert({ status: 'pending' }), alert({ startsAt: 'không phải ngày' }), alert()] });
  assert.equal(rows.length, 1);
  assert.deepEqual(ga.rowsFromGrafanaPayload(null), []);
  assert.deepEqual(ga.rowsFromGrafanaPayload({ alerts: 'x' }), []);
  const many = Array.from({ length: 150 }, (_, i) => alert({ fingerprint: 'f' + i }));
  assert.equal(ga.rowsFromGrafanaPayload({ alerts: many }).length, ga.MAX_ALERTS_PER_CALL);
});

test('acknowledgeRow: dòng xác nhận cùng lần cảnh báo, ghi người và thời điểm, không sửa dòng cũ', () => {
  const [f] = ga.rowsFromGrafanaPayload({ alerts: [alert()] });
  const now = new Date('2026-12-01T13:00:00.000Z');
  const a = ga.acknowledgeRow(f, 'admin@example.invalid', now);
  const d = JSON.parse(a.details);
  assert.equal(d.status, 'acknowledged');
  assert.equal(d.fingerprint, 'abc123');
  assert.equal(d.startsAt, '2026-12-01T12:37:39.000Z');
  assert.equal(a.acknowledged, 1);
  assert.equal(a.acknowledged_by, 'admin@example.invalid');
  assert.equal(a.acknowledged_at, '2026-12-01T13:00:00.000Z');
  assert.equal(a.alert_id, ga.eventId('abc123', '2026-12-01T12:37:39.000Z', 'acknowledged'));
  assert.equal(JSON.parse(f.details).status, 'firing');
});

test('SQL: không đặt alias trùng tên cột trong hàm gộp (ClickHouse báo lỗi alias vòng); nguồn thay được', () => {
  const active = ga.activeAlertsSql('NGUON');
  const hist = ga.alertHistorySql('NGUON');
  for (const sql of [active, hist]) {
    assert.match(sql, /FROM NGUON/);
    assert.doesNotMatch(sql, /\b(anyIf|minIf)\((severity|message|branch_id|triggered_at)\b/);
  }
  assert.match(active, /HAVING countIf\(st = 'firing'\) > 0 AND countIf\(st IN \('resolved', 'acknowledged'\)\) = 0/);
  assert.match(hist, /LIMIT 1 BY a_id/);
});

test('rowsFromGrafanaPayload: DatasourceError -> tên luật thật từ nhãn rulename, nội dung lấy lỗi', () => {
  // Payload thật bắt từ Grafana 13.2.5 (01/12/2026), rút gọn.
  const [r] = ga.rowsFromGrafanaPayload({ alerts: [alert({
    fingerprint: 'c84216b5db83693c', startsAt: '2026-12-01T13:04:00Z',
    labels: { alertname: 'DatasourceError', datasource_uid: 'getshopy-loki', rulename: 'Request bị kẹt ở gateway', severity: 'warning' },
    annotations: { Error: '[sse.dataQueryError] failed to execute query [A]' },
  })] });
  assert.equal(r.rule_name, 'Request bị kẹt ở gateway (lỗi nguồn dữ liệu)');
  assert.equal(r.message, 'Không truy vấn được nguồn dữ liệu: [sse.dataQueryError] failed to execute query [A]');
  assert.equal(r.severity, 'MEDIUM');
});

test('rowsFromGrafanaPayload: endsAt có phần nano giây (Grafana gửi khi hết lỗi) vẫn đọc đúng', () => {
  const [r] = ga.rowsFromGrafanaPayload({ alerts: [alert({ status: 'resolved', startsAt: '2026-12-01T13:04:40Z', endsAt: '2026-12-01T13:05:50.024412267Z' })] });
  assert.equal(r.triggered_at, '2026-12-01T13:05:50.024Z');
  assert.equal(JSON.parse(r.details).startsAt, '2026-12-01T13:04:40.000Z');
});
