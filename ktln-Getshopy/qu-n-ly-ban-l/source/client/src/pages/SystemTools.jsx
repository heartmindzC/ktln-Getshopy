// Trang "Công cụ hệ thống" (30/11/2026): ô điều hướng sang giao diện web của hạ tầng — Grafana,
// Kafka UI, MinIO Console, ClickHouse Play, Swagger của AI-Rec, GitHub Actions — kèm trạng thái.
//
// Danh sách + trạng thái lấy từ GET /api/b2b/system-tools (server/src/services/systemTools.js).
// Server chỉ trả cổng + đường dẫn; tên máy là tên quản trị viên đang dùng để vào trang admin
// (location.hostname), nên liên kết đúng dù vào bằng tên MagicDNS hay IP trong tailnet.
// Tông đơn sắc của khu quản trị (theme/monochrome.js): không icon trang trí, đỏ chỉ cho lỗi.
import { useState, useEffect, useCallback } from 'react';
import { Row, Col, Button, Spin, Empty, message } from 'antd';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { mono } from '../theme/monochrome';

const GROUP_ORDER = ['Giám sát', 'Dữ liệu', 'AI', 'Triển khai'];

function hrefOf(link) {
  if (!link) return '#';
  if (link.url) return link.url;
  if (link.sameOrigin) return link.path;
  return `${link.scheme}://${window.location.hostname}:${link.port}${link.path || '/'}`;
}

function addressOf(link) {
  if (!link) return '';
  if (link.url) return link.url.replace(/^https?:\/\//, '');
  if (link.sameOrigin) return `${window.location.host}${link.path}`;
  return `${window.location.hostname}:${link.port}${link.path && link.path !== '/' ? link.path : ''}`;
}

function StatusText({ tool, c }) {
  if (tool.status === 'up') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: c.sub, whiteSpace: 'nowrap' }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: c.fg }} />
        Đang chạy{tool.latency_ms != null ? ` · ${tool.latency_ms} ms` : ''}
      </span>
    );
  }
  if (tool.status === 'down') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: c.danger, whiteSpace: 'nowrap' }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', border: `1.5px solid ${c.danger}`, boxSizing: 'border-box' }} />
        Không phản hồi
      </span>
    );
  }
  return <span style={{ color: c.mute, whiteSpace: 'nowrap' }}>Dịch vụ bên ngoài</span>;
}

function ToolTile({ tool, c }) {
  const [hover, setHover] = useState(false);
  return (
    <a
      href={hrefOf(tool.link)}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', flexDirection: 'column', gap: 8, height: '100%',
        padding: '18px 20px', borderRadius: 12, textDecoration: 'none',
        background: c.surface, border: `1px solid ${hover ? c.fg : c.line}`,
        transition: 'border-color .15s',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: c.mute }}>{tool.group}</span>
        <span style={{ fontSize: 12 }}><StatusText tool={tool} c={c} /></span>
      </div>
      <span style={{ fontSize: 16, fontWeight: 600, color: c.fg }}>{tool.name}</span>
      <div style={{ fontSize: 13, color: c.sub, lineHeight: 1.5, flex: 1 }}>{tool.description}</div>
      <div style={{ fontSize: 12, color: c.mute, fontFamily: "'Cascadia Mono', Consolas, monospace", wordBreak: 'break-all' }}>
        {addressOf(tool.link)} ↗
      </div>
      {tool.login && <div style={{ fontSize: 12, color: c.mute }}>Đăng nhập: {tool.login}</div>}
    </a>
  );
}

export default function SystemTools() {
  const { isDark } = useApp();
  const c = mono(isDark);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.b2b.getSystemTools());
    } catch (e) {
      message.error(e.message || 'Không tải được danh sách công cụ');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Một lưới duy nhất, xếp theo nhóm (nhóm ghi trong từng ô): ít công cụ nên chia khối theo nhóm
  // để lại nhiều chỗ trống.
  const rank = (g) => (GROUP_ORDER.includes(g) ? GROUP_ORDER.indexOf(g) : GROUP_ORDER.length);
  const tools = [...(data?.tools || [])].sort((a, b) => rank(a.group) - rank(b.group));
  const downCount = tools.filter((t) => t.status === 'down').length;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, color: c.fg, fontSize: 22, fontWeight: 700 }}>Công cụ hệ thống</h2>
          <p style={{ margin: '4px 0 0', color: c.sub, fontSize: 13 }}>
            Giao diện quản trị của hạ tầng — chỉ mở được từ thiết bị trong mạng riêng (tailnet) của nhóm.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {data?.checked_at && (
            <span style={{ fontSize: 12, color: downCount ? c.danger : c.mute }}>
              {downCount ? `${downCount} dịch vụ không phản hồi · ` : ''}
              kiểm tra lúc {new Date(data.checked_at).toLocaleTimeString('vi-VN')}
            </span>
          )}
          <Button onClick={load} loading={loading}>Kiểm tra lại</Button>
        </div>
      </div>

      {loading && !data ? (
        <div style={{ padding: 60, textAlign: 'center' }}><Spin /></div>
      ) : tools.length === 0 ? (
        <Empty description="Không có công cụ nào" />
      ) : (
        <Row gutter={[16, 16]}>
          {tools.map((tool) => (
            <Col key={tool.key} xs={24} sm={12} xl={8}>
              <ToolTile tool={tool} c={c} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
