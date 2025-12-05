import React, { useMemo, useState, useEffect } from 'react'
import { Modal, Typography, Button, Image, Tag, Divider, Rate, InputNumber, Row, Col } from 'antd'

const { Title, Text } = Typography

function fmtPrice(v) {
  if (v == null) return ''
  const n = Number(v)
  if (Number.isNaN(n)) return String(v)
  return n.toLocaleString('vi-VN') + '₫'
}

function getImageSrc(item) {
  if (!item) return null
  if (typeof item === 'string') return item
  return item.url ?? item.src ?? item.path ?? null
}

export default function ProductDetailModal({ open, loading, product, onClose, onAdd }) {
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [mainImage, setMainImage] = useState(null)

  // initialize when product changes
  useEffect(() => {
    setSelectedColor(product?.availableColors?.[0] ?? product?.variants?.[0]?.color ?? null)
    setSelectedSize(product?.availableSizes?.[0] ?? null)
    setQuantity(1)
    setMainImage(product?._image ?? getImageSrc(product?.image) ?? getImageSrc(product?.img) ?? getImageSrc(product?.variants?.[0]?.images?.[0]))
  }, [product])

  // derive sizes available for the selected color (using colorSizeMap if present)
  const sizesForColor = useMemo(() => {
    if (!product) return []
    if (product.colorSizeMap && selectedColor) {
      return product.colorSizeMap[selectedColor] ?? []
    }
    return product.availableSizes ?? []
  }, [product, selectedColor])

  // find matching variant by color (variants contain sizes array)
  const selectedVariant = useMemo(() => {
    if (!product || !Array.isArray(product.variants)) return null
    return product.variants.find((v) => {
      const matchColor = !selectedColor || v.color === selectedColor || v.colorName === selectedColor || v.colorCode === selectedColor
      return matchColor
    })
  }, [product, selectedColor])

  // find specific size data within the variant's sizes array
  const selectedSizeData = useMemo(() => {
    if (!selectedVariant || !selectedSize) return null
    if (Array.isArray(selectedVariant.sizes)) {
      return selectedVariant.sizes.find((s) => s.size === selectedSize || s.sizeName === selectedSize)
    }
    // fallback: if variant has top-level size field (old structure)
    if (selectedVariant.size === selectedSize || selectedVariant.sizeName === selectedSize) {
      return selectedVariant
    }
    return null
  }, [selectedVariant, selectedSize])

  // calculate stock early (needed in effects below)
  const totalStock = product?.totalStock ?? product?.stock ?? 0
  // prefer size-specific stock, then variant stock, then total
  const sizeStock = selectedSizeData?.stock ?? selectedSizeData?.quantity ?? selectedSizeData?.qty ?? null
  const variantStock = selectedVariant?.stock ?? selectedVariant?.quantity ?? selectedVariant?.qty ?? null
  const displayedStock = sizeStock != null ? sizeStock : (variantStock != null ? variantStock : totalStock)

  // prefer variant image when variant selected
  useEffect(() => {
    if (selectedVariant) {
      const vImg = Array.isArray(selectedVariant.images) ? getImageSrc(selectedVariant.images[0]) : getImageSrc(selectedVariant.image) || null
      if (vImg) setMainImage(vImg)
    }
  }, [selectedVariant])

  // if sizes for the chosen color has exactly one option, auto-select it
  useEffect(() => {
    if (sizesForColor && sizesForColor.length === 1) {
      setSelectedSize(sizesForColor[0])
    }
  }, [sizesForColor])

  // clamp quantity when displayedStock changes
  useEffect(() => {
    if (displayedStock != null && quantity > displayedStock) {
      setQuantity(displayedStock)
    }
  }, [displayedStock, quantity])

  // build thumbnails from product + variants
  const thumbnails = useMemo(() => {
    const t = []
    if (Array.isArray(product?.images)) product.images.forEach((it) => t.push(getImageSrc(it)))
    if (Array.isArray(product?.variants)) {
      product.variants.forEach((v) => {
        if (Array.isArray(v.images)) v.images.forEach((it) => t.push(getImageSrc(it)))
      })
    }
    if (product?._image) t.unshift(getImageSrc(product._image))
    return t.filter(Boolean)
  }, [product])

  // price label: prefer size-specific price, then variant price, then product price
  const priceLabel = useMemo(() => {
    if (!product) return ''
    // try size-specific price first
    const sizePrice = selectedSizeData?.finalPrice ?? selectedSizeData?.price ?? selectedSizeData?.retailPrice
    if (sizePrice != null) return fmtPrice(sizePrice)
    // fallback to variant price
    const vPrice = selectedVariant?.price ?? selectedVariant?.retailPrice ?? selectedVariant?.priceAmount
    if (vPrice != null) return fmtPrice(vPrice)
    // fallback to product price range
    if (product.minPrice != null && product.maxPrice != null) {
      if (product.minPrice === product.maxPrice) return fmtPrice(product.minPrice)
      return `${fmtPrice(product.minPrice)} - ${fmtPrice(product.maxPrice)}`
    }
    if (product._price) return fmtPrice(product._price)
    return ''
  }, [product, selectedVariant, selectedSizeData])

  function handleAddClick() {
    const v = selectedVariant
    // prefer size-specific price from selectedSizeData
    const sizePrice = selectedSizeData?.finalPrice ?? selectedSizeData?.price ?? selectedSizeData?.retailPrice
    const price = sizePrice ?? v?.price ?? v?.retailPrice ?? v?.priceAmount ?? product?.price ?? product?._price ?? product?.minPrice ?? 0
    // get variant image or use main image
    const variantImage = (Array.isArray(v?.images) && v.images.length > 0) ? (v.images[0]?.url ?? v.images[0]) : v?.image
    const image = variantImage ?? mainImage ?? product?._image ?? product?.image
    const payload = {
      productId: product?._id ?? product?.id,
      variantId: v?._id ?? v?.id ?? v?.sku ?? null,
      name: product?.name,
      color: selectedColor,
      size: selectedSize,
      quantity,
      price,
      sku: v?.sku ?? v?.code ?? selectedSizeData?.sku ?? null,
      image,
    }
    onAdd && onAdd(product, payload)
  }

  if (!product) {
    return (
      <Modal open={open} onCancel={onClose} footer={null} centered>
        <div style={{ minHeight: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {loading ? 'Loading...' : 'No product selected'}
        </div>
      </Modal>
    )
  }

  return (
    <Modal open={open} onCancel={onClose} footer={null} width={900} centered styles={{ body: { padding: 20 } }}>
      <Row gutter={20}>
        <Col span={10}>
          <div style={{ borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
            {mainImage ? (
              <Image src={mainImage} style={{ width: '100%', height: 360, objectFit: 'cover' }} preview />
            ) : (
              <div style={{ width: '100%', height: 360, background: '#f3f4f6' }} />
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            {thumbnails.slice(0, 8).map((t, i) => (
              <div key={i} style={{ width: 64, height: 64, borderRadius: 6, overflow: 'hidden', cursor: 'pointer', border: '1px solid #eee' }} onClick={() => setMainImage(t)}>
                <img src={t} alt="thumb" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        </Col>

        <Col span={14} style={{ display: 'flex', flexDirection: 'column' }}>
          <Title level={4} style={{ margin: 0 }}>{product.name}</Title>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Text strong style={{ fontSize: 20 }}>{priceLabel}</Text>
              {selectedVariant ? (
                <div style={{ marginTop: 6, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Text type="secondary">SKU: </Text>
                  <Text code>{selectedVariant?.sku ?? selectedVariant?.code ?? selectedVariant?.id ?? selectedVariant?._id ?? '—'}</Text>
                </div>
              ) : null}
              {/* low stock hint */}
              {displayedStock != null && displayedStock > 0 && displayedStock <= 5 ? (
                <div style={{ marginTop: 6 }}><Text type="danger">Còn ít hàng: {displayedStock}</Text></div>
              ) : null}
            </div>
            <Rate disabled allowHalf value={product.rating?.average ?? 0} />
            <Text type="secondary">({product.rating?.count ?? 0})</Text>
          </div>

          <div style={{ marginTop: 12 }}>
            <Text type="secondary">Brand:</Text> <Tag>{product.brand}</Tag>
            {product.tags && product.tags.length ? (
              <div style={{ marginTop: 8 }}>
                {product.tags.map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
            ) : null}
          </div>

          <Divider />

          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div>
              <Text strong>Color</Text>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                {(product.availableColors || []).map((c) => (
                  <div key={c} onClick={() => { setSelectedColor(c); setSelectedSize(null); }} style={{ padding: 6, borderRadius: 6, cursor: 'pointer', border: selectedColor === c ? '2px solid #1677ff' : '1px solid #e6e6e6', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 18, height: 18, borderRadius: 4, background: (product.variants?.find(v => v.color === c)?.colorCode) || '#ddd', border: '1px solid #ccc' }} />
                    <Text>{c}</Text>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Text strong>Size</Text>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                {(sizesForColor || []).map((s) => (
                  <Button key={s} type={selectedSize === s ? 'primary' : 'default'} onClick={() => setSelectedSize(s)}>{s}</Button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div>
              <Text strong>Quantity</Text>
              <div>
                <InputNumber min={1} max={displayedStock || 9999} value={quantity} onChange={(v) => setQuantity(v)} />
              </div>
              {displayedStock != null && displayedStock <= 0 ? (
                <div style={{ marginTop: 6 }}><Text type="danger">Hết hàng cho lựa chọn này</Text></div>
              ) : null}
            </div>

            <div>
              <Text type="secondary">Tồn kho:</Text> <Text strong>{displayedStock}</Text>
            </div>
          </div>

          <div style={{ flex: 1, marginTop: 12, overflowY: 'auto' }}>
            <Text>{product.shortDescription ?? product.description}</Text>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
            <div />
            <div style={{ display: 'flex', gap: 8 }}>
              <Button onClick={onClose}>Close</Button>
              <Button
                type="primary"
                onClick={handleAddClick}
                disabled={
                  (((product.availableColors && product.availableColors.length > 0) && !selectedColor) || ((sizesForColor && sizesForColor.length > 0) && !selectedSize))
                  || (displayedStock != null && displayedStock <= 0)
                  || (displayedStock != null && quantity > displayedStock)
                }
              >Add to cart</Button>
            </div>
          </div>
        </Col>
      </Row>
    </Modal>
  )
}
