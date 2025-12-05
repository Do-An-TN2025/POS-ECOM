import React from 'react'
import { Modal, List, Button, Empty, Typography, Space, Popconfirm, Tag, Descriptions } from 'antd'
import { ClockCircleOutlined, ShoppingCartOutlined, DeleteOutlined, ReloadOutlined, UserOutlined, PhoneOutlined, MailOutlined, HomeOutlined, FileTextOutlined } from '@ant-design/icons'

const { Text } = Typography

export default function HoldOrdersModal({ visible, onClose, holdOrders = [], onRestoreOrder, onDeleteOrder }) {
  return (
    <Modal
      title={
        <Space>
          <ClockCircleOutlined />
          <span>Đơn hàng đang giữ ({holdOrders.length})</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      {holdOrders.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <div style={{ fontSize: 14, color: '#6b7280', marginBottom: 4 }}>Chưa có đơn hàng nào được giữ</div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>Nhấn "Giữ đơn" để lưu đơn hàng hiện tại</div>
            </div>
          }
          style={{ padding: '40px 0' }}
        />
      ) : (
        <List
          dataSource={holdOrders}
          renderItem={(order, index) => {
            const totalAmount = order.items.reduce((sum, item) => sum + (Number(item.price) || 0) * Number(item.quantity || 1), 0)
            const totalItems = order.items.reduce((sum, item) => sum + Number(item.quantity || 1), 0)
            
            return (
              <List.Item
                key={order.id}
                style={{
                  background: '#f9fafb',
                  borderRadius: 8,
                  padding: 16,
                  marginBottom: 12,
                  border: '1px solid #e5e7eb',
                  transition: 'all 0.2s',
                }}
                actions={[
                  <Button
                    key="restore"
                    type="primary"
                    icon={<ReloadOutlined />}
                    onClick={() => {
                      onRestoreOrder(order)
                      onClose()
                    }}
                  >
                    Khôi phục
                  </Button>,
                  <Popconfirm
                    key="delete"
                    title="Xóa đơn đã giữ?"
                    description="Bạn có chắc muốn xóa đơn này? Hành động không thể hoàn tác."
                    onConfirm={() => onDeleteOrder(order.id)}
                    okText="Xóa"
                    cancelText="Hủy"
                    okButtonProps={{ danger: true }}
                  >
                    <Button danger icon={<DeleteOutlined />}>
                      Xóa
                    </Button>
                  </Popconfirm>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <div style={{
                      width: 60,
                      height: 60,
                      borderRadius: 8,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontSize: 20,
                      fontWeight: 700
                    }}>
                      #{index + 1}
                    </div>
                  }
                  title={
                    <Space direction="vertical" size={4} style={{ width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Text strong style={{ fontSize: 15 }}>
                          Đơn #{order.id.slice(-8).toUpperCase()}
                        </Text>
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <ClockCircleOutlined style={{ marginRight: 4 }} />
                        {new Date(order.timestamp).toLocaleString('vi-VN')}
                      </Text>
                      
                      {/* Customer Info Display */}
                      {order.customerInfo && (
                        <div style={{ marginTop: 8, padding: 8, background: '#fff', borderRadius: 6, border: '1px solid #e5e7eb' }}>
                          <Space direction="vertical" size={2} style={{ width: '100%' }}>
                            {order.customerInfo.fullName && (
                              <Text style={{ fontSize: 12 }}>
                                <UserOutlined style={{ marginRight: 6, color: '#6b7280' }} />
                                {order.customerInfo.fullName}
                              </Text>
                            )}
                            {order.customerInfo.phoneNumber && (
                              <Text style={{ fontSize: 12 }}>
                                <PhoneOutlined style={{ marginRight: 6, color: '#6b7280' }} />
                                {order.customerInfo.phoneNumber}
                              </Text>
                            )}
                            {order.customerInfo.email && (
                              <Text style={{ fontSize: 12 }}>
                                <MailOutlined style={{ marginRight: 6, color: '#6b7280' }} />
                                {order.customerInfo.email}
                              </Text>
                            )}
                            {order.customerInfo.address && (
                              <Text style={{ fontSize: 12 }}>
                                <HomeOutlined style={{ marginRight: 6, color: '#6b7280' }} />
                                {order.customerInfo.address}
                              </Text>
                            )}
                            {order.customerInfo.notes && (
                              <Text style={{ fontSize: 12 }} type="secondary">
                                <FileTextOutlined style={{ marginRight: 6 }} />
                                {order.customerInfo.notes}
                              </Text>
                            )}
                          </Space>
                        </div>
                      )}
                    </Space>
                  }
                  description={
                    <div style={{ marginTop: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <Space>
                          <ShoppingCartOutlined />
                          <Text style={{ fontSize: 13 }}>
                            {totalItems} sản phẩm
                          </Text>
                        </Space>
                        <Text strong style={{ fontSize: 15, color: '#10b981' }}>
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}
                        </Text>
                      </div>
                      
                      {/* Preview first 2 items */}
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        {order.items.slice(0, 2).map((item, idx) => (
                          <div key={idx} style={{ marginBottom: 4 }}>
                            • {item.name} {item.color ? `(${item.color})` : ''} {item.size ? `[${item.size}]` : ''} x{item.quantity}
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <div style={{ marginTop: 4, fontStyle: 'italic' }}>
                            ... và {order.items.length - 2} sản phẩm khác
                          </div>
                        )}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )
          }}
        />
      )}
    </Modal>
  )
}
