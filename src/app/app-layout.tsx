import { HomeOutlined } from '@ant-design/icons'
import { Flex, Layout, Menu, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation } from 'react-router'

export function AppLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: <Link to="/">{t('menu.home')}</Link> },
  ]

  return (
    <Layout style={{ minHeight: '100dvh' }}>
      <Layout.Sider breakpoint="lg" collapsible theme="light">
        <Menu mode="inline" selectedKeys={[pathname]} items={menuItems} />
      </Layout.Sider>
      <Layout>
        <Layout.Header style={{ background: 'transparent', paddingInline: 24 }}>
          <Flex align="center" style={{ height: '100%' }}>
            <Typography.Text strong>{t('app.name')}</Typography.Text>
          </Flex>
        </Layout.Header>
        <Layout.Content style={{ padding: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
