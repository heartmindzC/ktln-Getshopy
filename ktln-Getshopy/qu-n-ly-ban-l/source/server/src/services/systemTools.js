'use strict';
/**
 * Công cụ hệ thống (30/11/2026) — trang admin "Công cụ hệ thống" mở các giao diện web của hạ tầng.
 *
 * Danh sách nằm ở SERVER (GET /api/b2b/system-tools, sau requireAdmin) chứ không viết cứng trong
 * client: bundle JS của client được phục vụ cả ra đường công khai, còn cổng và đường dẫn nội bộ chỉ
 * trả cho quản trị viên đã đăng nhập.
 *
 * Server KHÔNG trả tên máy. Trình duyệt ghép `location.hostname` (tên máy quản trị viên đang dùng
 * để vào trang admin — tên MagicDNS hoặc IP trong tailnet) với `port` + `path`. Đổi tên máy hay
 * vào bằng IP thì liên kết vẫn đúng, không cần cấu hình.
 *
 * Trạng thái: server gọi thử từng dịch vụ qua mạng nội bộ Docker (tên service), quá 1,5 s coi như
 * không phản hồi; kết quả đệm 20 s để mở trang nhiều lần không dồn yêu cầu vào các dịch vụ.
 *
 * Cổng lấy theo cấu hình đang chạy (đọc 30/11/2026): Grafana qua Tailscale Serve :3001, MinIO
 * Console :9001, ClickHouse :8123, Kafka UI :8085 (docker-compose.yml, KAFKA_UI_PORT), Swagger
 * của AI-Rec qua gateway /ai-rec/docs (cùng origin với trang admin trong tailnet).
 * Không có trong danh sách: Prometheus, Loki (không publish cổng, xem qua Grafana), ai-bot (không có
 * giao diện), Kafka Connect (chỉ API JSON).
 */

// 4 s chứ không 1,5 s (01/12/2026): Kafka UI (JVM) trả lời lượt đầu sau khi để yên rất chậm — đo
// từ container server: /actuator/health lượt đầu 2,3 s, các lượt sau ~20 ms — nên với 1,5 s trang
// báo "Không phản hồi" dù dịch vụ vẫn chạy. Các probe chạy song song nên trang chờ tối đa 4 s.
const PROBE_TIMEOUT_MS = 4000;
const CACHE_TTL_MS = 20_000;

const num = (v, d) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : d);

/**
 * @param {object} env  process.env (tiêm vào để kiểm thử)
 * @returns {Array<object>} công cụ: key, group, name, description, login, link {scheme, port, path} | {sameOrigin, path} | {url}, probe
 */
function buildTools(env = process.env) {
  return [
    {
      key: 'grafana', group: 'Giám sát', name: 'Grafana',
      description: 'Dashboard số đo các bản server, log tập trung, luật cảnh báo email',
      login: 'Tài khoản admin của Grafana',
      link: { scheme: 'http', port: num(env.TOOLS_GRAFANA_PORT, 3001), path: '/' },
      probe: 'http://grafana:3000/api/health',
    },
    {
      key: 'kafka-ui', group: 'Dữ liệu', name: 'Kafka UI',
      description: 'Topic CDC, consumer group, connector Debezium và S3 sink',
      login: null,
      link: { scheme: 'http', port: num(env.KAFKA_UI_PORT, 8085), path: '/' },
      probe: 'http://kafka-ui:8080/actuator/health', // nhẹ hơn trang chủ (không render HTML)
    },
    {
      key: 'minio', group: 'Dữ liệu', name: 'MinIO Console',
      description: 'Data lake: bucket và các file Parquet do S3 sink ghi',
      login: 'Khoá truy cập MinIO trong .env của máy chủ',
      link: { scheme: 'http', port: num(env.TOOLS_MINIO_CONSOLE_PORT, 9001), path: '/' },
      probe: 'http://minio:9001/',
    },
    {
      key: 'clickhouse', group: 'Dữ liệu', name: 'ClickHouse Play',
      description: 'Chạy câu SQL trên kho phân tích (staging, warehouse, serving, realtime)',
      login: null,
      link: { scheme: 'http', port: num(env.TOOLS_CLICKHOUSE_PORT, 8123), path: '/play' },
      probe: 'http://clickhouse:8123/ping',
    },
    {
      key: 'ai-rec', group: 'AI', name: 'AI-Rec API',
      description: 'Swagger: thử API gợi ý sản phẩm và dự đoán mua lại 7 ngày',
      login: null,
      link: { sameOrigin: true, path: '/ai-rec/docs' },
      probe: 'http://ai-rec:8000/health',
    },
    {
      key: 'github-actions', group: 'Triển khai', name: 'GitHub Actions',
      description: 'CI, build image lên GHCR, lịch sử các lần /rebuild',
      login: 'Tài khoản GitHub',
      link: { url: env.TOOLS_GITHUB_ACTIONS_URL || 'https://github.com/heartmindzC/ktln-Getshopy/actions' },
      probe: null, // dịch vụ bên ngoài — không kiểm từ server
    },
  ];
}

/**
 * Gọi thử một địa chỉ nội bộ. 'up' khi trả lời bất kỳ mã < 500 trong thời hạn.
 * @returns {Promise<{status: 'up'|'down'|'external', latency_ms: number|null}>}
 */
async function probeOne(url, { fetchImpl = fetch, timeoutMs = PROBE_TIMEOUT_MS, now = Date.now } = {}) {
  if (!url) return { status: 'external', latency_ms: null };
  const t0 = now();
  try {
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs), redirect: 'manual' });
    return { status: res.status < 500 ? 'up' : 'down', latency_ms: now() - t0 };
  } catch {
    return { status: 'down', latency_ms: null };
  }
}

/** Danh sách + trạng thái, đệm CACHE_TTL_MS. Không trả địa chỉ `probe` nội bộ ra ngoài. */
function createSystemTools({ env = process.env, fetchImpl = fetch, now = Date.now, ttlMs = CACHE_TTL_MS } = {}) {
  let cache = null;
  return async function list() {
    if (cache && now() - cache.at < ttlMs) return cache.value;
    const tools = buildTools(env);
    const results = await Promise.all(tools.map((t) => probeOne(t.probe, { fetchImpl, now })));
    const value = {
      checked_at: new Date(now()).toISOString(),
      tools: tools.map(({ probe, ...t }, i) => ({ ...t, ...results[i] })),
    };
    cache = { at: now(), value };
    return value;
  };
}

module.exports = { buildTools, probeOne, createSystemTools, PROBE_TIMEOUT_MS, CACHE_TTL_MS };
