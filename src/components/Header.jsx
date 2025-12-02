import React from 'react'
import { Row, Col, Input, Avatar, Button } from 'antd'
import { MenuOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons'

const { Search } = Input

export default function HeaderBar({ onSearch }) {
  return (
    <div style={{ background: 'white', padding: '12px 18px', borderRadius: 10, marginBottom: 16 }}>
      <Row align="middle" gutter={16}>
        <Col>
          <Button type="text" icon={<MenuOutlined />} />
        </Col>

        <Col>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
              ⚡
            </div>
            <div style={{ fontWeight: 700 }}>ClaPos</div>
          </div>
        </Col>

        <Col flex="auto">
          <Search placeholder="Search Product..." enterButton={<SearchOutlined />} onSearch={onSearch} />
        </Col>

        <Col>
          <Avatar size={36} icon={<UserOutlined />} />
        </Col>
      </Row>
    </div>
  )
}
