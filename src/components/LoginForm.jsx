import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Alert,
  Space,
  Row,
  Col,
  Checkbox,
} from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

export default function LoginForm() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [staffs, setStaffs] = useState([])
  const [loadingStaffs, setLoadingStaffs] = useState(false)
  const [staffsError, setStaffsError] = useState('')
  const [selectedStaff, setSelectedStaff] = useState(null)
  const navigate = useNavigate()

  async function onFinish(values) {
    setError('')
    setLoading(true)
    try {
      // Demo/login behaviour:
      // - If a staff is selected, use their email as the login identifier.
      // - For the demo local check accept password '123' for staff selection.
      // - Otherwise fallback to existing mock user check.
      const loginEmail = selectedStaff?.email || values.username

      if (selectedStaff) {
        if (values.password === '123') {
          localStorage.setItem('auth', 'true')
          localStorage.setItem('user_email', loginEmail)
          navigate('/', { replace: true })
        } else {
          setError('Mật khẩu không đúng cho nhân viên đã chọn')
        }
      } else {
        const res = await fetch('/mockupdataa/user.json')
        if (!res.ok) throw new Error('Không tải được dữ liệu người dùng')
        const user = await res.json()
        if (loginEmail === user.username && values.password === user.password) {
          localStorage.setItem('auth', 'true')
          navigate('/', { replace: true })
        } else {
          setError('Tên đăng nhập hoặc mật khẩu không đúng')
        }
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function fetchStaffs() {
    setStaffsError('')
    setLoadingStaffs(true)
    try {
      const base = import.meta.env.VITE_API_BASE_URL || ''
      const url = `${base.replace(/\/$/, '')}/users/public/staffs`
      console.debug('[fetchStaffs] url=', url)
      const res = await fetch(url)
      console.debug('[fetchStaffs] response status=', res.status)
      if (!res.ok) throw new Error(`Không tải được danh sách nhân viên (status ${res.status})`)
      const data = await res.json()
      console.debug('[fetchStaffs] data=', data)
      // API may return an object wrapper { data: [...], meta: {...} }
      let list = []
      if (Array.isArray(data)) list = data
      else if (data && Array.isArray(data.data)) list = data.data
      else if (data && Array.isArray(data.results)) list = data.results
      console.debug('[fetchStaffs] parsed list length=', list.length)
      setStaffs(list)
    } catch (err) {
      console.error('[fetchStaffs] error=', err)
      setStaffsError(err.message || String(err))
    } finally {
      setLoadingStaffs(false)
    }
  }

  useEffect(() => {
    fetchStaffs()
  }, [])

  function selectStaff(s) {
    setSelectedStaff(s)
    try {
      form.setFieldValue('username', s.email)
    } catch {}
  }

  function clearSelection() {
    setSelectedStaff(null)
    try {
      form.setFieldValue('username', undefined)
    } catch {}
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(180deg,#0ea5e9 0%, #3b82f6 60%)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 980 }}>
        <Card style={{ borderRadius: 12, overflow: 'hidden' }} bodyStyle={{ padding: 0 }}>
          <Row gutter={0}>
            <Col
              xs={0}
              sm={8}
              style={{
                background:
                  'linear-gradient(180deg, rgba(14,165,233,0.95), rgba(59,130,246,0.95))',
                color: 'white',
                padding: 36,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'flex-start',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 20 }}>ARC POS</div>
              <div style={{ fontSize: 14, opacity: 0.95, marginBottom: 16 }}>
                Hệ thống thanh toán nhanh cho cửa hàng của bạn
              </div>
              <div style={{ marginTop: 12 }}>
                <svg width="140" height="100" viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="140" height="100" rx="8" fill="rgba(255,255,255,0.06)" />
                  <g fill="rgba(255,255,255,0.18)">
                    <rect x="12" y="18" width="40" height="8" rx="2" />
                    <rect x="12" y="36" width="80" height="8" rx="2" />
                    <rect x="12" y="54" width="100" height="8" rx="2" />
                  </g>
                </svg>
              </div>
            </Col>

            <Col xs={24} sm={16} style={{ padding: 36, background: 'white' }}>
              <div style={{ maxWidth: 420, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <Title level={3} style={{ margin: 0, color: '#0f172a' }}>
                    Chào mừng trở lại
                  </Title>
                  <Text type="secondary">Đăng nhập để tiếp tục vào bảng quản trị ARC POS</Text>
                </div>

                {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}

                <Form
                  form={form}
                  layout="vertical"
                  onFinish={onFinish}
                  initialValues={{ remember: true }}
                >
                  <div style={{ marginBottom: 12 }}>
                    <Text strong>Đăng nhập bằng nhân viên</Text>
                    <div style={{ marginTop: 8 }}>
                      {loadingStaffs ? (
                        <Text type="secondary">Đang tải nhân viên...</Text>
                      ) : staffsError ? (
                        <Alert message={staffsError} type="warning" showIcon />
                      ) : (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {staffs.map((s, idx) => {
                            const initials = `${s.firstName || ''} ${s.lastName || ''}`
                              .split(' ')
                              .map((t) => t?.[0])
                              .filter(Boolean)
                              .slice(0, 2)
                              .join('')
                            const isSelected = selectedStaff && (selectedStaff._id || selectedStaff.email) === (s._id || s.email)
                            return (
                              <div key={s._id || s.email || idx} style={{ textAlign: 'center' }}>
                                <div
                                  onClick={() => selectStaff(s)}
                                  title={`${s.firstName || ''} ${s.lastName || ''} (${s.email})`}
                                  style={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: '50%',
                                    background: isSelected ? '#3b82f6' : '#e6eefc',
                                    color: isSelected ? 'white' : '#0f172a',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    border: isSelected ? '2px solid #1e40af' : '2px solid transparent',
                                  }}
                                >
                                  <span style={{ fontWeight: 700 }}>{initials || 'U'}</span>
                                </div>
                                <div style={{ fontSize: 12, marginTop: 6, maxWidth: 80, wordBreak: 'break-word' }}>
                                  <Text type="secondary">{s.firstName} {s.lastName}</Text>
                                </div>
                              </div>
                            )
                          })}
                          {staffs.length === 0 && <Text type="secondary">Không có nhân viên sẵn có</Text>}
                        </div>
                      )}
                    </div>
                    {selectedStaff && (
                      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Text>Đã chọn:</Text>
                        <Text strong>{selectedStaff.firstName} {selectedStaff.lastName}</Text>
                        <Text type="secondary">({selectedStaff.email})</Text>
                        <a onClick={clearSelection} style={{ marginLeft: 8 }}>Bỏ chọn</a>
                      </div>
                    )}
                  </div>

                  <Form.Item
                    label="Mật khẩu"
                    name="password"
                    rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
                  >
                    <Input.Password size="large" placeholder="123" prefix={<LockOutlined />} />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Form.Item name="remember" valuePropName="checked" noStyle>
                        <Checkbox>Ghi nhớ</Checkbox>
                      </Form.Item>
                      <a onClick={() => alert('Chức năng quên mật khẩu tạm chưa có')}>Quên mật khẩu?</a>
                    </div>
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                      Đăng nhập
                    </Button>
                  </Form.Item>

                  <div style={{ textAlign: 'center', marginTop: 6 }}>
                    <Text type="secondary">Hoặc đăng nhập bằng tài khoản demo: admin / 123</Text>
                  </div>
                </Form>

                <div style={{ marginTop: 18 }}>
                  {loadingStaffs ? (
                    <Text type="secondary">Đang tải danh sách nhân viên...</Text>
                  ) : staffsError ? (
                    <Alert message={staffsError} type="warning" showIcon />
                  ) : (
                    <div style={{ textAlign: 'left', marginTop: 8 }}>
                      <Text strong>Nhân viên ({staffs.length})</Text>
                      <div style={{ marginTop: 8 }}>
                        {staffs.slice(0, 5).map((s, idx) => (
                          <div key={s.id || s._id || idx} style={{ fontSize: 13 }}>
                            - {s.name || s.username || s.email || JSON.stringify(s)}
                          </div>
                        ))}
                        {staffs.length > 5 && (
                          <div style={{ fontSize: 12, color: '#6b7280' }}>... và {staffs.length - 5} nữa</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  )
}
