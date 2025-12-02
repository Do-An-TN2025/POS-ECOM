import React from 'react'
import { Card, Statistic, Space, Typography, Row, Col, Button, Segmented, Empty, Divider } from 'antd'
import { DollarOutlined, ShoppingCartOutlined, UserOutlined, TableOutlined, PercentageOutlined, SaveOutlined } from '@ant-design/icons'

const { Text } = Typography

export default function StatsSidebar({ cartItems = [], subtotal = 0 }) {
  return (
    <Space direction="vertical" style={{ width: '100%', height: '80vh', display: 'flex', flexDirection: 'column' }} size="middle">
      <Card style={{ borderRadius: 10 }}>
        <Row gutter={[8, 8]}>
          <Col span={12}>
            <Button style={{ width: '100%' }} icon={<UserOutlined />}>Customer</Button>
          </Col>
          <Col span={12}>
            <Button style={{ width: '100%' }} icon={<TableOutlined />}>Tables</Button>
          </Col>
          <Col span={12}>
            <Button style={{ width: '100%' }} icon={<PercentageOutlined />}>Discount</Button>
          </Col>
          <Col span={12}>
            <Button style={{ width: '100%' }} icon={<SaveOutlined />}>Save Bill</Button>
          </Col>
        </Row>
      </Card>

      <Card style={{ borderRadius: 10, flex: 1, overflowY: 'auto' }}>
        <Text strong>Order Details</Text>

        <Divider style={{ margin: '12px 0' }} />

        {/* Cart items or empty placeholder */}
        <div style={{ minHeight: 220 }}>
          {(!cartItems || cartItems.length === 0) ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <div style={{ textAlign: 'center' }}>
                <Empty description={<span>No items in cart</span>} />
                <div style={{ marginTop: 8, color: '#9ca3af' }}>Tap products on the left to add to the order</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {cartItems.map((it) => (
                <div key={it.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px dashed #f3f4f6' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{it.name}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{[it.color, it.size].filter(Boolean).join(' • ')}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>Qty: {it.quantity}</div>
                  </div>
                  <div style={{ marginLeft: 8, textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((Number(it.price) || 0) * Number(it.quantity || 1))}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(it.price) || 0)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Divider style={{ margin: '12px 0' }} />

        {/* Order summary (static placeholder) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ color: '#6b7280' }}>Subtotal</div>
            <div>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal || 0)}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ color: '#6b7280' }}>Shipping</div>
            <div>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(0)}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ color: '#6b7280' }}>Discount</div>
            <div>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(0)}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, paddingTop: 6, borderTop: '1px solid #f3f4f6', fontWeight: 700 }}>
            <div>Total</div>
            <div>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal || 0)}</div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <Button style={{ flex: 1 }}>Apply Discount</Button>
            <Button type="primary" style={{ flex: 1 }}>Checkout</Button>
          </div>
        </div>
      </Card>

      <Card style={{ borderRadius: 10, textAlign: 'center' }}>
        <Text strong>Thông tin cửa hàng</Text>
        <div style={{ marginTop: 8 }}>
          <Text type="secondary">Tên: Cửa hàng Demo</Text>
          <br />
          <Text type="secondary">Địa chỉ: Hà Nội</Text>
        </div>
      </Card>
    </Space>
  )
}
