import {
  EditOutlined,
  EllipsisOutlined,
  LockOutlined,
  LogoutOutlined,
  MailOutlined,
  MobileOutlined,
  StopOutlined,
  TeamOutlined,
  UndoOutlined,
  UnlockOutlined,
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, Dropdown } from 'antd'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RecentEvents } from '@/features/admin/audit/events/recent-events'
import { Blocked, Facts } from '@/features/admin/details/facts'
import { Avatar } from '@/features/admin/details/people/person'
import { LoadFailed } from '@/features/admin/details/load-failed'
import { DrawerSection, SideDrawer } from '@/features/admin/details/side-drawer'
import { StatusTag } from '@/features/admin/details/status-tag'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import { useLast } from '@/features/admin/list/use-last'
import { formatDateTime } from '@/shared/date'
import { can, profileQuery } from '@/shared/profile'
import { RolesDialog } from './form/roles-dialog'
import styles from './user-drawer.module.css'
import { UserFormDrawer } from './form/user-form-drawer'
import { stateOf, stateTones } from './user-state'
import { PhoneText } from '@/shared/phone/phone-input'
import { runUserAction, userQuery, type User, type UserAction } from './users-api'

type UserDrawerProps = { userId: string | undefined; onClose: () => void }

const icons: Record<UserAction, ReactNode> = {
  'resend-invitation': <MailOutlined aria-hidden />,
  unlock: <UnlockOutlined aria-hidden />,
  'revoke-sessions': <LogoutOutlined aria-hidden />,
  'reset-two-step': <MobileOutlined aria-hidden />,
  activate: <UndoOutlined aria-hidden />,
  deactivate: <StopOutlined aria-hidden />,
}

/** Only what the backend would accept in the state the account is in. */
function actionsFor(user: User, isSelf: boolean): UserAction[] {
  if (!user.isActive) return ['activate']
  const actions: UserAction[] = user.isActivated ? ['revoke-sessions'] : ['resend-invitation']
  if (stateOf(user) === 'locked') actions.unshift('unlock')
  if (isSelf) return actions
  if (user.hasAuthenticatorApp) actions.push('reset-two-step')
  return [...actions, 'deactivate']
}

export function UserDrawer({ userId, onClose }: UserDrawerProps) {
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const shownId = useLast(userId)
  const query = useQuery({ ...userQuery(shownId ?? ''), enabled: userId !== undefined })
  const { data: user } = query

  const [editing, setEditing] = useState(false)
  const [choosingRoles, setChoosingRoles] = useState(false)
  const [asking, setAsking] = useState(false)
  const [action, setAction] = useState<UserAction>('deactivate')

  const change = useChange({
    task: () => t(`admin.users.actions.${action}.task`, { name: user?.fullName }),
    run: (values: { user: User; reason: string }) =>
      runUserAction(values.user, action, values.reason),
    onDone: () => setAsking(false),
  })

  return (
    <>
      <SideDrawer
        open={userId !== undefined}
        title={user?.fullName ?? t('admin.users.one')}
        onClose={onClose}
        footer={
          user && (
            <>
              <Dropdown
                trigger={['click']}
                placement="topLeft"
                menu={{
                  items: actionsFor(user, user.id === profile?.id).map((key) => ({
                    key,
                    icon: icons[key],
                    label: t(`admin.users.actions.${key}.label`),
                    danger: key === 'deactivate',
                  })),
                  onClick: ({ key }) => {
                    setAction(key as UserAction)
                    setAsking(true)
                  },
                }}
              >
                <Button icon={<EllipsisOutlined aria-hidden />} aria-label={t('admin.more')} />
              </Dropdown>
              <span className={styles.space} />
              <Button icon={<TeamOutlined aria-hidden />} onClick={() => setChoosingRoles(true)}>
                {t('admin.users.changeRoles')}
              </Button>
              <Button
                type="primary"
                icon={<EditOutlined aria-hidden />}
                onClick={() => setEditing(true)}
              >
                {t('admin.edit')}
              </Button>
            </>
          )
        }
      >
        {query.isPending && <Skeleton rows={5} />}
        {query.isError && !user && <LoadFailed query={query} onClose={onClose} />}
        {user && <Details user={user} showEvents={can(profile, 'AUDIT_VIEW')} />}
      </SideDrawer>
      {user && (
        <>
          <UserFormDrawer user={user} open={editing} onClose={() => setEditing(false)} />
          <RolesDialog user={user} open={choosingRoles} onClose={() => setChoosingRoles(false)} />
          <ReasonDialog
            open={asking}
            title={t(`admin.users.actions.${action}.title`, { name: user.fullName })}
            description={t(`admin.users.actions.${action}.effect`)}
            confirm={t(`admin.users.actions.${action}.confirm`)}
            reasons={`admin.users.actions.${action}.reasons`}
            pending={change.isPending}
            onSubmit={(reason) => change.mutate({ user, reason })}
            onClose={() => setAsking(false)}
          />
        </>
      )}
    </>
  )
}

function Details({ user, showEvents }: { user: User; showEvents: boolean }) {
  const { t } = useTranslation()
  const state = stateOf(user)

  return (
    <>
      <div className={styles.identity}>
        <Avatar name={user.fullName} userId={user.hasAvatar ? user.id : undefined} size="large" />
        <div>
          <StatusTag tone={stateTones[state]}>{t(`admin.users.states.${state}`)}</StatusTag>
          <p>{user.roles.map(({ name }) => name).join(', ') || t('admin.users.noRole')}</p>
        </div>
      </div>
      {state === 'inactive' && (
        <Blocked
          icon={<StopOutlined aria-hidden />}
          title={t('admin.users.blocked.inactive')}
          reason={user.deactivationReason ?? undefined}
        />
      )}
      {state === 'locked' && user.lockoutEnd && (
        <Blocked
          icon={<LockOutlined aria-hidden />}
          title={t('admin.users.blocked.locked')}
          reason={t('admin.users.blocked.until', { time: formatDateTime(user.lockoutEnd) })}
        />
      )}
      {state === 'invited' && user.invitationStatus === 'FAILED' && (
        <Blocked
          icon={<MailOutlined aria-hidden />}
          title={t('admin.users.blocked.mail')}
          reason={t('admin.users.blocked.mailHint')}
        />
      )}
      <DrawerSection title={t('admin.users.about')}>
        <Facts
          items={[
            { label: t('admin.users.employeeCode'), value: user.employeeCode },
            { label: t('admin.users.department'), value: user.department },
            { label: t('admin.users.email'), value: user.email },
            {
              label: t('admin.users.emailState'),
              value: t(user.emailConfirmed ? 'admin.users.confirmed' : 'admin.users.unconfirmed'),
            },
            {
              label: t('admin.users.phoneNumber'),
              value: user.phoneNumber && <PhoneText value={user.phoneNumber} />,
            },
            ...(user.hasAuthenticatorApp
              ? [{ label: t('admin.users.twoStep'), value: t('admin.users.twoStepApp') }]
              : []),
            ...(state === 'invited' && user.invitationStatus
              ? [
                  {
                    label: t('admin.users.invitation'),
                    value: t(`admin.users.invitations.${user.invitationStatus}`),
                  },
                ]
              : []),
            { label: t('admin.users.createdAt'), value: formatDateTime(user.createdAt) },
            { label: t('admin.users.updatedAt'), value: formatDateTime(user.updatedAt) },
          ]}
        />
      </DrawerSection>
      {showEvents && <RecentEvents targetId={user.id} />}
    </>
  )
}
