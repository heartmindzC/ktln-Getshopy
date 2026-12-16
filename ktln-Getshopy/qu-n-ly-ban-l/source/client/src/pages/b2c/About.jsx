import { Button, Col, Row, Typography } from 'antd';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const { Title, Paragraph } = Typography;

const features = [
  {
    title: 'Cửa hàng trực tuyến',
    description: 'Duyệt, lọc và so sánh thiết bị công nghệ. Cửa hàng cũng có giỏ hàng, đặt hàng và theo dõi trạng thái đơn.',
  },
  {
    title: 'Gợi ý và tìm kiếm',
    description: 'Gợi ý sản phẩm dựa trên lịch sử mua và sở thích. Cửa hàng hỗ trợ tìm kiếm bằng mô tả và hình ảnh.',
  },
  {
    title: 'Phân tích dữ liệu',
    description: 'Dữ liệu đơn hàng được đưa vào nền tảng Lakehouse để tổng hợp báo cáo quản trị và chuẩn bị dữ liệu cho hệ gợi ý.',
  },
];

export default function About() {
  const { isDark } = useApp();
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash === '#footer-contact') {
      document.getElementById('footer-contact')?.scrollIntoView({ block: 'center' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash, key]);

  const text = isDark ? '#f4f4f5' : '#18181b';
  const mutedText = isDark ? '#a1a1aa' : '#52525b';
  const surface = isDark ? '#18181b' : '#fafafa';
  const border = isDark ? '#3f3f46' : '#e4e4e7';

  return (
    <div style={{ maxWidth: 1060, margin: '0 auto', padding: 'clamp(40px, 7vw, 88px) 24px' }}>
      <header style={{ maxWidth: 740, marginBottom: 40 }}>
        <Title
          level={1}
          style={{ color: text, fontSize: 'clamp(32px, 5vw, 48px)', letterSpacing: -1, margin: '0 0 16px' }}
        >
          Về GetShopy
        </Title>
        <Paragraph style={{ color: text, fontSize: 17, lineHeight: 1.7, marginBottom: 12 }}>
          GetShopy là dự án về thương mại điện tử bán lẻ thiết bị công nghệ.
          Dự án kết nối cửa hàng trực tuyến với hệ thống phân tích dữ liệu, gợi ý sản phẩm và tìm kiếm.
        </Paragraph>
        <Paragraph style={{ color: mutedText, lineHeight: 1.7, marginBottom: 24 }}>
          Bộ dữ liệu dùng để đánh giá hệ thống trong khóa luận là dữ liệu mô phỏng.
        </Paragraph>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <Link
            to="/shop"
            onClick={() => window.scrollTo(0, 0)}
            style={{
              background: isDark ? '#f4f4f5' : '#18181b',
              color: isDark ? '#18181b' : '#ffffff',
              borderRadius: 10,
              padding: '10px 16px',
              fontWeight: 600,
            }}
          >
            Xem cửa hàng
          </Link>
          <Button href="#footer-contact" style={{ height: 'auto', padding: '9px 16px', borderColor: border, color: text }}>
            Liên hệ
          </Button>
        </div>
      </header>

      <section aria-labelledby="about-features">
        <Title id="about-features" level={2} style={{ color: text, fontSize: 24, margin: '0 0 16px' }}>
          Tính năng đã triển khai
        </Title>
        <Row gutter={[16, 16]}>
          {features.map(({ title, description }) => (
            <Col key={title} xs={24} lg={8}>
              <div style={{ height: '100%', padding: 20, borderRadius: 14, border: '1px solid ' + border, background: surface }}>
                <Title level={3} style={{ color: text, fontSize: 17, margin: '0 0 8px' }}>{title}</Title>
                <Paragraph style={{ color: mutedText, lineHeight: 1.7, margin: 0 }}>{description}</Paragraph>
              </div>
            </Col>
          ))}
        </Row>
      </section>
    </div>
  );
}
