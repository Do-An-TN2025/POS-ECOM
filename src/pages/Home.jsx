import { useNavigate } from 'react-router-dom'
import { Row, Col, Typography, Button, Space } from 'antd'
import { LogoutOutlined } from '@ant-design/icons'
import PosPanel from '../components/Pos/PosPanel'
import StatsSidebar from '../components/Sidebar/StatsSidebar'
import { useState, useMemo } from 'react'

const { Title, Text } = Typography

export default function Home() {
  const navigate = useNavigate()

  const [cartItems, setCartItems] = useState([])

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
      }
      return [item, ...prev]
    })
  }

  const subtotal = useMemo(() => cartItems.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 1), 0), [cartItems])

  function handleSignOut() {
    localStorage.removeItem('auth')
    navigate('/login', { replace: true })
  }

  return (
    <div style={{ minHeight: '100vh', padding: 24, background: '#f3f4f6' }}>
      <div style={{ maxWidth: 1376, margin: '0 auto' }}>
        <Row gutter={[20, 20]}>
          <Col xs={24} md={17} lg={17} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <PosPanel onAddToCart={handleAddToCart} />
              </div>
            </div>
          </Col>

          <Col xs={24} md={7} lg={7} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <StatsSidebar cartItems={cartItems} subtotal={subtotal} />
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  )
}
