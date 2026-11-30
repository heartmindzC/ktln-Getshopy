// Kiểm thử đơn vị cho trang "Công cụ hệ thống" (30/11/2026): services/systemTools.js.
//   node --test tests/system-tools.test.js
const test = require('node:test');
const assert = require('node:assert/strict');

const st = require('../src/services/systemTools');

test('buildTools: đủ công cụ, mỗi cái có đúng một kiểu liên kết', () => {
  const tools = st.buildTools({});
  assert.deepEqual(tools.map((t) => t.key), ['grafana', 'kafka-ui', 'minio', 'clickhouse', 'ai-rec', 'github-actions']);
  for (const t of tools) {
    const kinds = ['port' in t.link, 'sameOrigin' in t.link, 'url' in t.link].filter(Boolean).length;
    assert.equal(kinds, 1, t.key);
  }
  const byKey = Object.fromEntries(tools.map((t) => [t.key, t]));
  assert.equal(byKey.grafana.link.port, 3001);
  assert.equal(byKey['kafka-ui'].link.port, 8085);
  assert.equal(byKey.minio.link.port, 9001);
  assert.deepEqual(byKey.clickhouse.link, { scheme: 'http', port: 8123, path: '/play' });
  assert.deepEqual(byKey['ai-rec'].link, { sameOrigin: true, path: '/ai-rec/docs' });
});

test('buildTools: đổi cổng qua biến môi trường, giá trị lạ thì giữ mặc định', () => {
  const byKey = Object.fromEntries(st.buildTools({ KAFKA_UI_PORT: '8099', TOOLS_GRAFANA_PORT: 'abc' }).map((t) => [t.key, t]));
  assert.equal(byKey['kafka-ui'].link.port, 8099);
  assert.equal(byKey.grafana.link.port, 3001);
});

test('probeOne: < 500 là chạy, >= 500 hoặc lỗi mạng là không phản hồi, không có địa chỉ là bên ngoài', async () => {
  let t = 1000;
  const now = () => (t += 7);
  assert.deepEqual(await st.probeOne('http://x/', { fetchImpl: async () => ({ status: 200 }), now }), { status: 'up', latency_ms: 7 });
  assert.equal((await st.probeOne('http://x/', { fetchImpl: async () => ({ status: 302 }), now })).status, 'up');
  assert.equal((await st.probeOne('http://x/', { fetchImpl: async () => ({ status: 503 }), now })).status, 'down');
  assert.deepEqual(await st.probeOne('http://x/', { fetchImpl: async () => { throw new Error('ECONNREFUSED'); }, now }), { status: 'down', latency_ms: null });
  assert.deepEqual(await st.probeOne(null), { status: 'external', latency_ms: null });
});

test('createSystemTools: không lộ địa chỉ probe nội bộ, đệm kết quả trong TTL', async () => {
  let calls = 0;
  let t = 0;
  const list = st.createSystemTools({ env: {}, now: () => t, ttlMs: 20_000, fetchImpl: async () => { calls++; return { status: 200 }; } });
  const a = await list();
  assert.equal(a.tools.length, 6);
  for (const tool of a.tools) assert.equal('probe' in tool, false, tool.key);
  assert.equal(a.tools.find((x) => x.key === 'github-actions').status, 'external');
  assert.equal(calls, 5);
  t = 10_000; await list();
  assert.equal(calls, 5, 'trong TTL thì không gọi lại');
  t = 25_000; await list();
  assert.equal(calls, 10, 'quá TTL thì kiểm lại');
});
