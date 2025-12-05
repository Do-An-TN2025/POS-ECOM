import React from 'react'
import { Card, Statistic, Space, Typography, Row, Col, Button, Segmented, Empty, Divider, InputNumber, Popconfirm, Input, Badge } from 'antd'
import { DollarOutlined, ShoppingCartOutlined, UserOutlined, TableOutlined, PercentageOutlined, SaveOutlined, MinusCircleOutlined, PlusCircleOutlined, DeleteOutlined, ClockCircleOutlined, PushpinOutlined, PhoneOutlined, MailOutlined, HomeOutlined, FileTextOutlined } from '@ant-design/icons'

const { TextArea } = Input

const { Text } = Typography

export default function StatsSidebar({ 
  cartItems = [], 
  subtotal = 0, 
  onUpdateQuantity, 
  onRemoveItem,
  onHoldOrder,
  onShowHoldOrders,
  holdOrdersCount = 0,
  customerInfo = {},
  onCustomerInfoChange
}) {
  const handleFieldChange = (field, value) => {
    if (onCustomerInfoChange) {
      onCustomerInfoChange(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  return (
    <Space direction="vertical" style={{ width: '100%', height: '80vh', display: 'flex', flexDirection: 'column' }} size="middle">
      <Card style={{ borderRadius: 10 }}>
        <Space direction="vertical" style={{ width: '100%' }} size={8}>
          <Text strong style={{ fontSize: 13, color: '#6b7280' }}>Thông tin khách hàng (*)</Text>
          
          {/* Full Name */}
          <Input
            placeholder="Họ và tên"
            prefix={<UserOutlined />}
            value={customerInfo.fullName || ''}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            allowClear
          />
          
          {/* Phone Number */}
          <Input
            placeholder="Số điện thoại"
            prefix={<PhoneOutlined />}
            value={customerInfo.phoneNumber || ''}
            onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
            allowClear
          />
          
          {/* Email */}
          <Input
            placeholder="Email"
            prefix={<MailOutlined />}
            value={customerInfo.email || ''}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            allowClear
            type="email"
          />
          
          {/* Address */}
          <Input
            placeholder="Địa chỉ giao hàng"
            prefix={<HomeOutlined />}
            value={customerInfo.address || ''}
            onChange={(e) => handleFieldChange('address', e.target.value)}
            allowClear
          />
          
          {/* Notes */}
          <TextArea
            placeholder="Ghi chú"
            value={customerInfo.notes || ''}
            onChange={(e) => handleFieldChange('notes', e.target.value)}
            rows={2}
            style={{ resize: 'none' }}
          />
          
          <Text type="secondary" style={{ fontSize: 11 }}>(*) Cần ít nhất 1 thông tin để giữ đơn</Text>
  
          <Row gutter={[8, 8]} style={{ marginTop: 4 }}>
            <Col span={12}>
              <Button 
                style={{ width: '100%' }} 
                icon={<SaveOutlined />}
                onClick={onHoldOrder}
                disabled={!cartItems || cartItems.length === 0}
              >
                Giữ đơn
              </Button>
            </Col>
            <Col span={12}>
              <Badge count={holdOrdersCount} offset={[-5, 5]}>
                <Button 
                  style={{ width: '100%' }} 
                  icon={<ClockCircleOutlined />}
                  onClick={onShowHoldOrders}
                >
                  Đơn đã giữ
                </Button>
              </Badge>
            </Col>
            <Col span={12}>
              <Button style={{ width: '100%' }} icon={<PercentageOutlined />}>Giảm giá</Button>
            </Col>
            <Col span={12}>
              <Button style={{ width: '100%' }} icon={<TableOutlined />}>Bàn</Button>
            </Col>
          </Row>
        </Space>
      </Card>

      <Card style={{ borderRadius: 10, flex: 1, overflowY: 'auto' }}>
        <Text strong>Order Details</Text>

        <Divider style={{ margin: '12px 0' }} />

        {/* Cart items or empty placeholder */}
        <div style={{ minHeight: 220 }}>
          {(!cartItems || cartItems.length === 0) ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 220 }}>
              <div style={{ textAlign: 'center' }}>
                <ShoppingCartOutlined style={{ fontSize: 48, color: '#e5e7eb', marginBottom: 12 }} />
                <div style={{ fontSize: 14, color: '#6b7280', fontWeight: 500 }}>Giỏ hàng trống</div>
                <div style={{ marginTop: 6, fontSize: 12, color: '#9ca3af' }}>Chọn sản phẩm bên trái để thêm</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {cartItems.map((it) => (
                <div key={it.key} style={{ 
                  background: '#f9fafb',
                  borderRadius: 8,
                  padding: '12px',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                  border: '1px solid #f3f4f6',
                  transition: 'all 0.2s',
                }}>
                  {/* Product thumbnail */}
                  <div style={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: 6, 
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: '#fff',
                    border: '1px solid #e5e7eb'
                  }}>
                    {it.image ? (
                      <img src={it.image} alt={it.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ShoppingCartOutlined style={{ fontSize: 24, color: '#d1d5db' }} />
                      </div>
                    )}
                  </div>

                  {/* Product info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ 
                      fontWeight: 600, 
                      fontSize: 14,
                      marginBottom: 6,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>{it.name}</div>
                    
                    {/* Variant info */}
                    {(it.color || it.size) && (
                      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                        {it.color && (
                          <span style={{ 
                            fontSize: 11, 
                            background: '#fff',
                            padding: '2px 8px',
                            borderRadius: 4,
                            border: '1px solid #e5e7eb',
                            color: '#6b7280'
                          }}>
                            {it.color}
                          </span>
                        )}
                        {it.size && (
                          <span style={{ 
                            fontSize: 11, 
                            background: '#fff',
                            padding: '2px 8px',
                            borderRadius: 4,
                            border: '1px solid #e5e7eb',
                            color: '#6b7280'
                          }}>
                            {it.size}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Price per unit */}
                    <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 8 }}>
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(it.price) || 0)} / cái
                    </div>

                    {/* Quantity controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Button 
                        size="small" 
                        icon={<MinusCircleOutlined />} 
                        onClick={() => onUpdateQuantity && onUpdateQuantity(it.key, Math.max(1, it.quantity - 1))}
                        disabled={it.quantity <= 1}
                        style={{ padding: '0 6px' }}
                      />
                      <InputNumber 
                        size="small" 
                        min={1} 
                        value={it.quantity} 
                        onChange={(val) => onUpdateQuantity && onUpdateQuantity(it.key, val || 1)}
                        style={{ width: 50, textAlign: 'center' }}
                      />
                      <Button 
                        size="small" 
                        icon={<PlusCircleOutlined />} 
                        onClick={() => onUpdateQuantity && onUpdateQuantity(it.key, it.quantity + 1)}
                        style={{ padding: '0 6px' }}
                      />
                      
                      <Popconfirm
                        title="Xóa sản phẩm?"
                        description="Bạn có chắc muốn xóa sản phẩm này khỏi giỏ?"
                        onConfirm={() => onRemoveItem && onRemoveItem(it.key)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <Button 
                          size="small" 
                          danger
                          icon={<DeleteOutlined />}
                          style={{ marginLeft: 'auto' }}
                        />
                      </Popconfirm>
                    </div>
                  </div>

                  {/* Total price for this line */}
                  <div style={{ textAlign: 'right', minWidth: 80 }}>
                    <div style={{ 
                      fontWeight: 700, 
                      fontSize: 15,
                      color: '#10b981'
                    }}>
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((Number(it.price) || 0) * Number(it.quantity || 1))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Divider style={{ margin: '12px 0' }} />

        {/* Order summary */}
        <div style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 10,
          padding: 16,
          color: '#fff'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9 }}>
              <div style={{ fontSize: 13 }}>Tạm tính</div>
              <div style={{ fontSize: 13 }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal || 0)}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9 }}>
              <div style={{ fontSize: 13 }}>Phí ship</div>
              <div style={{ fontSize: 13 }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(0)}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9 }}>
              <div style={{ fontSize: 13 }}>Giảm giá</div>
              <div style={{ fontSize: 13 }}>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(0)}</div>
            </div>

            <Divider style={{ margin: '8px 0', borderColor: 'rgba(255,255,255,0.3)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Tổng cộng</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal || 0)}</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <Button 
            size="large"
            icon={<PercentageOutlined />}
            style={{ flex: 1, borderRadius: 8 }}
            disabled={!cartItems || cartItems.length === 0}
          >
            Giảm giá
          </Button>
          <Button 
            type="primary" 
            size="large"
            style={{ 
              flex: 2, 
              borderRadius: 8,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              fontWeight: 600,
              height: 48
            }}
            disabled={!cartItems || cartItems.length === 0}
          >
            Thanh toán ({cartItems.length})
          </Button>
        </div>
      </Card>
    </Space>
  )
}
