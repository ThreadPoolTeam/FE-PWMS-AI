import {
  CheckOutlined,
  CloseOutlined,
  ExclamationOutlined,
  InfoOutlined,
  ReloadOutlined,
  RollbackOutlined,
} from '@ant-design/icons'
import { Loader } from '@/shared/loader/loader'

export const toastIcons = {
  loading: <Loader />,
  success: <CheckOutlined aria-hidden />,
  error: <CloseOutlined aria-hidden />,
  warning: <ExclamationOutlined aria-hidden />,
  info: <InfoOutlined aria-hidden />,
}

export const actionIcons = {
  retry: <ReloadOutlined aria-hidden />,
  undo: <RollbackOutlined aria-hidden />,
}
