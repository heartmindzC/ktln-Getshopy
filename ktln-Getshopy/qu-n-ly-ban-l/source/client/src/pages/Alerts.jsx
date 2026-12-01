// Cảnh báo vận hành (01/12/2026): Grafana phát hiện sự cố (server treo, thiếu bản, web sập, lỗi 5xx,
// request kẹt, đường public hoặc webhook đứt), gửi email như trước và đồng thời ghi lịch sử qua
// webhook vào analytics.alert_events. Trang này đọc lại: các cảnh báo đang báo (xác nhận được) và
// toàn bộ sự kiện báo / hết lỗi / xác nhận.
import { useState, useEffect, useCallback } from 'react';
import { Card, List, Tag, Typography, Space, Button, Badge, Table, message } from 'antd';
import { AlertOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const { Text } = Typography;

const SEVERITY_COLOR = { CRITICAL: 'red', HIGH: 'volcano', MEDIUM: 'orange', LOW: 'blue' };
const STATUS_COLOR = { firing: 'red', resolved: 'green', acknowledged: 'blue' };

export default function Alerts() {
  const { t, isDark } = useApp();
  const [active, setActive] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [acking, setAcking] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [a, h] = await Promise.all([api.activeAlerts(), api.alertHistory()]);
      setActive(Array.isArray(a) ? a : []);
      setHistory(Array.isArray(h) ? h : []);
    } catch (e) {
      message.error(e.message || t('alerts.load_error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  const acknowledge = async (id) => {
    setAcking(id);
    try {
      await api.acknowledgeAlert(id);
      message.success(t('alerts.ack_ok'));
      await load();
    } catch (e) {
      message.error(e.message || t('alerts.ack_error'));
    } finally {
      setAcking(null);
    }
  };

  const textColor = isDark ? '#fff' : '#1a1a2e';
  const muted = isDark ? '#aaa' : '#666';
  const cardStyle = {
    borderRadius: 16,
    background: isDark ? 'rgba(255,255,255,0.04)' : '#fff',
    border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f0f0f0',
    marginBottom: 20,
  };
  const fmt = (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm:ss') : '');

  const columns = [
    { title: t('alerts.col.time'), dataIndex: 'triggered_at', width: 170, render: fmt },
    { title: t('alerts.col.rule'), dataIndex: 'event_type', width: 200 },
    {
      title: t('alerts.col.severity'), dataIndex: 'severity', width: 120,
      render: (s) => <Tag color={SEVERITY_COLOR[s] || 'default'}>{t(`alerts.severity.${s}`)}</Tag>,
    },
    {
      title: t('alerts.col.status'), dataIndex: 'status', width: 130,
      render: (s) => <Tag color={STATUS_COLOR[s] || 'default'}>{t(`alerts.status.${s}`)}</Tag>,
    },
    { title: t('alerts.col.message'), dataIndex: 'message' },
    { title: t('alerts.col.by'), dataIndex: 'acknowledged_by', width: 200 },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, color: textColor, fontSize: 22, fontWeight: 700 }}>{t('alerts.title')}</h2>
        <p style={{ margin: '4px 0 0', color: isDark ? 'rgba(255,255,255,0.5)' : '#888', fontSize: 13 }}>
          {t('alerts.subtitle')}
        </p>
      </div>

      <Card title={t('alerts.active')} style={cardStyle}>
        <List
          loading={loading}
          dataSource={active}
          rowKey="event_id"
          renderItem={(item) => {
            const color = SEVERITY_COLOR[item.severity] || 'default';
            return (
              <List.Item
                actions={[
                  <Button key="ack" type="primary" size="small" loading={acking === item.event_id}
                    onClick={() => acknowledge(item.event_id)}>
                    {t('alerts.acknowledge')}
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  avatar={<Badge dot color={color}><AlertOutlined style={{ fontSize: 24, color }} /></Badge>}
                  title={<Text style={{ color: textColor }}>{item.message}</Text>}
                  description={
                    <Space size="large" wrap>
                      <Tag color={color}>{t(`alerts.severity.${item.severity}`)}</Tag>
                      <Text type="secondary" style={{ color: muted }}>{item.event_type}</Text>
                      {item.branch_id && <Text type="secondary" style={{ color: muted }}>{item.branch_id}</Text>}
                      <Text type="secondary" style={{ color: muted }}>{fmt(item.triggered_at)}</Text>
                    </Space>
                  }
                />
              </List.Item>
            );
          }}
          locale={{ emptyText: t('alerts.no_alerts') }}
        />
      </Card>

      <Card title={t('alerts.history')} style={cardStyle}>
        <Table
          size="small"
          loading={loading}
          dataSource={history}
          rowKey="event_id"
          columns={columns}
          pagination={{ pageSize: 20, showSizeChanger: false }}
          scroll={{ x: 900 }}
          locale={{ emptyText: t('alerts.no_history') }}
        />
      </Card>
    </div>
  );
}
