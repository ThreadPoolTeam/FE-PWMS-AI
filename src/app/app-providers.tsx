import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { useState, type ReactNode } from 'react'
import '@/shared/date'
import '@/shared/i18n'
import { ToastProvider } from '@/shared/toast/toast-provider'
import { createQueryClient } from './query-client'
import { paletteCss, theme } from './theme'

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <ConfigProvider locale={viVN} theme={theme} wave={{ disabled: true }}>
      <style href="palette" precedence="default">
        {paletteCss}
      </style>
      <AntdApp>
        <ToastProvider>
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </ToastProvider>
      </AntdApp>
    </ConfigProvider>
  )
}
