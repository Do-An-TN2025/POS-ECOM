import { useNavigate } from 'react-router-dom'
import { Row, Col, Typography, Button, Space, message } from 'antd'
import { LogoutOutlined } from '@ant-design/icons'
import PosPanel from '../components/Pos/PosPanel'
import StatsSidebar from '../components/Sidebar/StatsSidebar'
import HoldOrdersModal from '../components/Sidebar/HoldOrdersModal'
import { useState, useMemo, useEffect } from 'react'

const { Title, Text } = Typography

const HOLD_ORDERS_KEY = 'pos_hold_orders'

export default function Home() {
  const navigate = useNavigate()

  const [cartItems, setCartItems] = useState([])
  const [holdOrders, setHoldOrders] = useState(() => {
    // Initialize from localStorage
    try {
      const saved = localStorage.getItem(HOLD_ORDERS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        return Array.isArray(parsed) ? parsed : []
      }
    } catch (e) {
      console.error('Failed to load hold orders', e)
    }
    return []
  })
  const [holdModalVisible, setHoldModalVisible] = useState(false)
  const [customerInfo, setCustomerInfo] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    address: '',
    notes: ''
  })

  // Save hold orders to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(HOLD_ORDERS_KEY, JSON.stringify(holdOrders))
    } catch (e) {
      console.error('Failed to save hold orders', e)
    }
  }, [holdOrders])

  function handleAddToCart(product, payload) {
    // merge by productId + color + size
    const key = `${payload.productId}::${payload.color ?? ''}::${payload.size ?? ''}`
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((it) => it.key === key)
      if (existingIndex >= 0) {
        const copy = [...prev]
        copy[existingIndex] = { ...copy[existingIndex], quantity: copy[existingIndex].quantity + (payload.quantity || 1) }
        return copy
      }
      const item = {
        key,
        productId: payload.productId,
        name: payload.name || product.name,
        color: payload.color,
        size: payload.size,
        quantity: payload.quantity || 1,
        price: payload.price ?? product.minPrice ?? product._price ?? 0,
        image: payload.image ?? product._image ?? product.image ?? null,
      }
      return [item, ...prev]
    })
  }

  const subtotal = useMemo(() => cartItems.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 1), 0), [cartItems])

  function handleUpdateQuantity(key, newQuantity) {
    setCartItems((prev) => prev.map((it) => it.key === key ? { ...it, quantity: newQuantity } : it))
  }

  function handleRemoveItem(key) {
    setCartItems((prev) => prev.filter((it) => it.key !== key))
  }

  function handleHoldOrder() {
    if (!cartItems || cartItems.length === 0) {
      message.warning('Giỏ hàng trống, không thể giữ đơn')
      return
    }

    // Validate: At least one customer info field must be filled
    const hasCustomerInfo = Object.values(customerInfo).some(value => value && value.trim() !== '')
    if (!hasCustomerInfo) {
      message.warning('Vui lòng nhập ít nhất một thông tin khách hàng (Tên/SĐT/Email/Địa chỉ/Ghi chú)')
      return
    }

    const newOrder = {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      customerInfo: { ...customerInfo },
      items: cartItems.map(item => ({ ...item })),
      subtotal: subtotal
    }

    setHoldOrders(prev => [newOrder, ...prev])
    setCartItems([])
    setCustomerInfo({
      fullName: '',
      phoneNumber: '',
      email: '',
      address: '',
      notes: ''
    })
    message.success(`Đã giữ đơn hàng (${cartItems.length} sản phẩm)`)
  }

  function handleRestoreOrder(order) {
    if (cartItems.length > 0) {
      message.warning('Vui lòng xử lý hoặc giữ đơn hiện tại trước khi khôi phục đơn khác')
      return
    }

    setCartItems(order.items.map(item => ({ ...item })))
    setCustomerInfo(order.customerInfo || {
      fullName: '',
      phoneNumber: '',
      email: '',
      address: '',
      notes: ''
    })
    setHoldOrders(prev => prev.filter(o => o.id !== order.id))
    message.success('Đã khôi phục đơn hàng')
  }

  function handleDeleteOrder(orderId) {
    setHoldOrders(prev => prev.filter(o => o.id !== orderId))
    message.success('Đã xóa đơn hàng')
  }

  function handleShowHoldOrders() {
    setHoldModalVisible(true)
  }

  function handleSignOut() {
    localStorage.removeItem('auth')
    navigate('/login', { replace: true })
  }

  return (
    <div style={{  background: '#f3f4f6' }}>
      <div style={{ maxWidth: 1376, margin: '0 auto' , height: '100vh', padding: 20 }}>
        <Row gutter={[20, 20]}>
          <Col xs={24} md={17} lg={17} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '95vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <PosPanel onAddToCart={handleAddToCart} />
              </div>
            </div>
          </Col>

          <Col xs={24} md={7} lg={7} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '93vh', display: 'flex', flexDirection: 'column' , overflowX: 'auto' }}>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <StatsSidebar 
                  cartItems={cartItems} 
                  subtotal={subtotal} 
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onHoldOrder={handleHoldOrder}
                  onShowHoldOrders={handleShowHoldOrders}
                  holdOrdersCount={holdOrders.length}
                  customerInfo={customerInfo}
                  onCustomerInfoChange={setCustomerInfo}
                />
              </div>
            </div>
          </Col>
        </Row>
      </div>

      <HoldOrdersModal
        visible={holdModalVisible}
        onClose={() => setHoldModalVisible(false)}
        holdOrders={holdOrders}
        onRestoreOrder={handleRestoreOrder}
        onDeleteOrder={handleDeleteOrder}
      />
    </div>
  )
}
