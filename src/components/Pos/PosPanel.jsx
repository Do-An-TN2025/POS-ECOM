import React, { useState, useMemo, useEffect, useRef } from 'react'
import { Card, Typography, Row, Col, Input, Button, Badge, Empty, Spin } from 'antd'
import ProductDetailModal from './ProductDetailModal'
import {
  ShoppingCartOutlined,
  SearchOutlined,
  GiftOutlined,
  ShoppingOutlined,
  CrownOutlined,
  TagOutlined,
} from '@ant-design/icons'

const { Title, Text } = Typography
const { Search } = Input

const categories = [
  { key: 'all', label: 'Tất cả', icon: <GiftOutlined /> },
  { key: 'Quần áo', label: 'Quần áo', icon: <GiftOutlined /> },
  { key: 'shoes', label: 'Giày dép', icon: <ShoppingOutlined /> },
  { key: 'accessories', label: 'Phụ kiện', icon: <CrownOutlined /> },
  { key: 'bags', label: 'Túi xách', icon: <ShoppingOutlined /> },
  { key: 'sale', label: 'Khuyến mãi', icon: <TagOutlined /> },
]

export default function PosPanel({ onAddToCart }) {
  const [query, setQuery] = useState('')
   const [inputValue, setInputValue] = useState('')
  const [selectedCat, setSelectedCat] = useState('all')
  const [detailVisible, setDetailVisible] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailProduct, setDetailProduct] = useState(null)
  const [cartCount, setCartCount] = useState(0)
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtering, setFiltering] = useState(false)
  const filterTimer = useRef(null)
  const [debugOpen, setDebugOpen] = useState(false)

  useEffect(() => {
    let mounted = true
    async function loadProducts() {
      try {
        setLoading(true)
        // when selectedCat changes we consider this a filtering action
        setFiltering(true)
        const base = import.meta.env.VITE_API_BASE_URL || ''
        const baseTrim = base.replace(/\/$/, '')
        let url = `${baseTrim}/product/all`
        // build `key` param so backend can filter by search terms and/or category tags
        const keys = []
        if (selectedCat && selectedCat !== 'all') keys.push(selectedCat)
        if (query) keys.push(query)
        if (keys.length) {
          const sep = url.includes('?') ? '&' : '?'
          url = `${url}${sep}key=${encodeURIComponent(keys.join(' '))}`
        }
        console.debug('[PosPanel] fetch products url=', url)
        let res = await fetch(url)
        // some backends use plural/singular; try the other if 404
        if (!res.ok && res.status === 404) {
          url = `${baseTrim}/products/all`
          // if we retried the plural path, append the same key param there as well
          if (keys.length) {
            const sep = url.includes('?') ? '&' : '?'
            url = `${url}${sep}key=${encodeURIComponent(keys.join(' '))}`
          }
          console.debug('[PosPanel] retry products url=', url)
          res = await fetch(url)
        }
        // if still not ok, fall back to local mock file (useful for dev without backend)
        if (!res.ok) {
          console.warn('[PosPanel] product fetch failed, falling back to local mockupdataa/products.json')
          res = await fetch('/mockupdataa/products.json')
        }
        console.debug('[PosPanel] products status=', res.status)
        if (!res.ok) throw new Error(`Không tải sản phẩm (status ${res.status})`)
        const json = await res.json()
        console.debug('[PosPanel] products data=', json)
        let list = []
        if (Array.isArray(json)) list = json
        else if (json && Array.isArray(json.data)) list = json.data
        else if (json && Array.isArray(json.results)) list = json.results
        if (mounted) {
          // normalize some fields for rendering: _image and _price
          const mapped = list.map((p) => ({
            ...p,
            _image: getImageUrl(p),
            _price: fmtPrice(p),
          }))
          setAllProducts(mapped)
          console.debug('[PosPanel] first product sample=', mapped && mapped.length ? mapped[0] : null)
          // done filtering
          setFiltering(false)
        }
      } catch (err) {
        console.error('[PosPanel] fetch error', err)
        if (mounted) setAllProducts([])
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadProducts()
    return () => (mounted = false)
  }, [selectedCat, query])

  useEffect(() => {
    return () => {
      if (filterTimer.current) clearTimeout(filterTimer.current)
    }
  }, [])

  const products = useMemo(() => {
    return allProducts.filter((p) => {
      const matchesQ = !query || p.name.toLowerCase().includes(query.toLowerCase())
      const matchesCat = selectedCat === 'all' || p.category === selectedCat
      return matchesQ && matchesCat
    })
  }, [allProducts, query, selectedCat])

  function fmtPrice(p) {
    const fromDefault = p?.defaultVariant?.price ?? p?.default_variant?.price
    const fromTop = p?.price ?? p?.price_amount ?? p?.priceValue
    let fromVariant = undefined
    if (Array.isArray(p?.variants)) {
      const v = p.variants.find((x) => x?.price != null || x?.retailPrice != null || x?.priceAmount != null)
      if (v) fromVariant = v.price ?? v.retailPrice ?? v.priceAmount
    }
    const raw = fromDefault ?? fromTop ?? fromVariant ?? 0
    const num = Number(raw || 0)
    if (Number.isNaN(num)) return '0.00'
    return num.toFixed(2)
  }

  function getImageUrl(p) {
    return (
      p?.img ??
      p?.image ??
      p?.thumbnail ??
      // top-level images array (strings or objects)
      (Array.isArray(p?.images) ? (p.images[0]?.url ?? p.images[0]) : undefined) ??
      // defaultVariant images
      (Array.isArray(p?.defaultVariant?.images) ? p.defaultVariant.images[0] : undefined) ??
      // first variant images
      (Array.isArray(p?.variants) && Array.isArray(p?.variants[0]?.images) ? p.variants[0].images[0] : undefined) ??
      p?.photos?.[0]?.url ??
      p?.media?.[0]?.url ??
      null
    )
  }

  function handleAdd(product, payload) {
    const qty = payload?.quantity ? Number(payload.quantity) : 1
    setCartCount((c) => c + (Number.isNaN(qty) ? 1 : qty))
    // forward to parent handler if provided
    if (typeof onAddToCart === 'function') {
      try {
        onAddToCart(product, payload)
      } catch (e) {
        console.error('onAddToCart handler error', e)
      }
    }
  }

  async function fetchProductDetailsBySlug(slug) {
    if (!slug) throw new Error('missing slug')
    const base = import.meta.env.VITE_API_BASE_URL || ''
    const baseTrim = base.replace(/\/$/, '')
    const tryPaths = [
      `${baseTrim}/products/details/${encodeURIComponent(slug)}`,
      `${baseTrim}/product/details/${encodeURIComponent(slug)}`,
    ]
    for (const url of tryPaths) {
      try {
        const res = await fetch(url)
        if (!res.ok) continue
        const json = await res.json()
        return json
      } catch (e) {
        // try next
      }
    }
    throw new Error('Product details not found')
  }

  async function openDetail(p) {
    try {
      setDetailVisible(true)
      setDetailLoading(true)
      setDetailProduct(null)
      const slug = p?.slug ?? p?.handle ?? p?.name ?? p?.id
      const data = await fetchProductDetailsBySlug(slug)
      // backends often wrap result in .data or return the product directly
      const prod = data && data.data ? data.data : data
      // normalize image/price like list
      prod._image = prod._image ?? prod.img ?? prod.image ?? (Array.isArray(prod.images) ? (prod.images[0]?.url ?? prod.images[0]) : null)
      prod._price = prod._price ?? (prod.price ? String(prod.price) : null)
      setDetailProduct(prod)
    } catch (err) {
      console.error('detail fetch error', err)
      // fallback: show the small product object if available
      setDetailProduct(p)
    } finally {
      setDetailLoading(false)
    }
  }

  function handleQueryChange(value) {
    setInputValue(value)
    setFiltering(true)
    if (filterTimer.current) clearTimeout(filterTimer.current)
    // shorter debounce for snappier UX
    filterTimer.current = setTimeout(() => {
      setQuery(value)
      setFiltering(false)
    }, 150)
  }

  function handleCategorySelect(key) {
    setSelectedCat(key)
    setFiltering(true)
    if (filterTimer.current) clearTimeout(filterTimer.current)
    // shorter debounce when switching categories
    filterTimer.current = setTimeout(() => setFiltering(false), 300)
  }

  return (
    <Card style={{ borderRadius: 10 }} bodyStyle={{ padding: 0 }}>
      {/* Top header for left area: menu + logo + centered search + cart */}
      <div style={{ padding: 14, borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', flex: 1 , alignItems: 'center', gap: 10 }}>
          <Button type="text" style={{ fontSize: 18, padding: 6 }}>☰</Button>
          <div style={{ fontWeight: 700 }}>ARC</div>
        </div>

        <div style={{  }}>
          <Search
            placeholder="Tìm sản phẩm..."
              value={inputValue}
              onSearch={(v) => {
                // immediate apply on Enter / search button
                if (filterTimer.current) clearTimeout(filterTimer.current)
                setQuery(v)
                setInputValue(v)
                setFiltering(false)
              }}
              onChange={(e) => handleQueryChange(e.target.value)}
            enterButton={<SearchOutlined />}
            allowClear
          />
        </div>
      </div>
      <Row gutter={0}>
        <Col xs={0} sm={5} style={{ borderRight: '1px solid #f0f0f0', padding: 16 }}>
    

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', height: '80vh', justifyContent: 'center' }}>
              {categories.map((c) => {
              const active = selectedCat === c.key
              return (
                <div
                  key={c.key}
                  onClick={() => handleCategorySelect(c.key)}
                  role="button"
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 12,
                    background: active ? 'white' : '#f3f4f6',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: active ? '0 6px 18px rgba(2,6,23,0.08)' : 'none',
                    position: 'relative',
                    border: active ? '1px solid rgba(2,6,23,0.06)' : '1px solid transparent',
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    left: -10,
                    width: 6,
                    height: 44,
                    borderRadius: 6,
                    background: active ? '#10b981' : 'transparent',
                  }} />

                  <div style={{ fontSize: 20, color: active ? '#0f172a' : '#6b7280' }}>{c.icon}</div>
                  <div style={{ fontSize: 12, color: active ? '#0f172a' : '#6b7280', marginTop: 6 }}>{c.label}</div>
                </div>
              )
            })}
          </div>
        </Col>

        <Col xs={24} sm={19} style={{ padding: 16 }}>

          <div style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
              {loading || filtering ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ textAlign: 'center' }}>
                    <Spin size="small" tip={filtering ? 'Đang lọc...' : 'Đang tải...'} />
                  </div>
                </div>
              ) : products.length === 0 ? (
              <div style={{ padding: 32 }}>
                <Empty description="Không tìm thấy sản phẩm phù hợp" />
              </div>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))',
                    gap: 12,
                    gridAutoRows: products.length === 1 ? '1fr' : 'auto',
                    alignItems: 'stretch',
                  }}
                >
                  {products.map((p) => (
                    <Card
                      key={p.id ?? p._id ?? p.sku ?? p.name}
                      hoverable
                      bodyStyle={{ padding: 8, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                      style={{ borderRadius: 8, height: '100%', cursor: 'pointer' }}
                      onClick={() => openDetail(p)}
                    >
                      {(() => {
                        const image = p._image ?? getImageUrl(p)
                        if (image) {
                          return <div style={{ height: 160, backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 6 }} />
                        }
                        return <div style={{ height: 160, background: '#f8fafc', borderRadius: 6 }} />
                      })()}
                      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ flex: 1, paddingRight: 8 }}>
                          <Text
                            strong
                            style={{
                              // clamp product name to up to 3 lines, show ellipsis when too long
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              display: '-webkit-box',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              lineHeight: '1.2em',
                              maxHeight: '3.6em',
                            }}
                            title={p.name}
                          >
                            {p.name}
                          </Text>
                        </div>
                        
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Col>
      </Row>
        {/* product detail modal */}
        {(
          <ProductDetailModal
            open={detailVisible}
            loading={detailLoading}
            product={detailProduct}
            onClose={() => setDetailVisible(false)}
            onAdd={(prod, payload) => {
              handleAdd(prod, payload)
              setDetailVisible(false)
            }}
          />
        )}
    </Card>
  )
}
