import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { AppSetup } from '@/features/account/account-api'
import { serverNow } from '@/shared/http'
import { profileQuery } from '@/shared/profile'
import type { Refusal } from './forms/auth-error'

/** `expiresAt` is when the backend forgets that the password was right. */
export type SecondStep = { email: string; expiresAt: string } & (
  | { name: 'mailCode' | 'appCode' | 'recoveryCode' | 'setupMail' }
  | { name: 'setupScan'; setup: AppSetup }
)

/** Kept in memory only: tokens, keys and recovery codes must not reach the address bar, history or storage. */
export type Step =
  | { name: 'login'; email: string; refusal?: Refusal }
  | { name: 'forgot'; email: string }
  | { name: 'resetCode'; email: string }
  | { name: 'newPassword'; token: string; email?: string }
  | { name: 'verifyEmail'; email?: string }
  | { name: 'recoveryCodes'; email: string; emailConfirmed: boolean; codes: string[] }
  | SecondStep

/** Lets the tick or the "verified" mark finish before the next step. */
const DONE_MS = 700
/** Lets red and white mix and the message show before the app appears. */
const ENTER_MS = 1900
/** Halfway through the move the red covers both sides, so the form can change unseen. */
const COVERED_MS = 500

const isLogin = (step: Step) => step.name === 'login'

/** Decides which step is open, and when the app may open. */
export function useLoginFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const state = location.state as { from?: string; deactivated?: boolean } | null
  const [step, setStep] = useState<Step>({
    name: 'login',
    email: '',
    refusal: state?.deactivated ? { kind: 'deactivated' } : undefined,
  })
  /** Set while the red moves to the other side. */
  const [next, setNext] = useState<Step>()
  const [entering, setEntering] = useState(false)
  // After the session ends the last profile is still there, next to the error.
  const { data: profile, isSuccess: signedIn } = useQuery(profileQuery)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Closing the dialog must not let a waiting step or page open afterwards.
  useEffect(() => () => clearTimeout(timer.current), [])

  // Set by RequireLogin, never by a link, so it always points inside the app.
  const from = state?.from ?? '/'

  // The invitation email links to `/login#activation=<token>`.
  const invitation = /^#activation=(.+)$/.exec(location.hash)?.[1]
  if (invitation && !(step.name === 'newPassword' && step.token === invitation)) {
    setStep({ name: 'newPassword', token: invitation })
  }
  useEffect(() => {
    if (invitation) void navigate({ hash: '' }, { replace: true })
  }, [invitation, navigate])

  if (isLogin(step) && !entering && !invitation && signedIn && !profile.emailConfirmed) {
    setStep({ name: 'verifyEmail' })
  }

  /** Only the latest plan counts, so a click during a pause wins over what was waiting. */
  const later = (run: () => void, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(run, ms)
  }

  const goTo = (target: Step) => {
    if (isLogin(target) === isLogin(step)) {
      setStep(target)
      return
    }
    setNext(target)
    later(() => {
      setStep(target)
      setNext(undefined)
    }, COVERED_MS)
  }

  const expire = useEffectEvent((email: string) =>
    goTo({ name: 'login', email, refusal: { kind: 'expired' } }),
  )
  const expiresAt = 'expiresAt' in step && !entering ? step.expiresAt : undefined
  const stepEmail = step.email ?? ''
  useEffect(() => {
    if (!expiresAt) return
    const timeout = setTimeout(() => expire(stepEmail), Date.parse(expiresAt) - serverNow())
    return () => clearTimeout(timeout)
  }, [expiresAt, stepEmail])

  const enter = () => {
    setEntering(true)
    // Whatever was loaded before belongs to nobody or to someone else. The new profile loads
    // during the animation, so the app opens without a blank moment.
    queryClient.removeQueries()
    void queryClient.prefetchQuery(profileQuery)
    later(() => void navigate(from, { replace: true }), ENTER_MS)
  }

  return {
    step,
    formSide: isLogin(step) ? 'right' : 'left',
    redSide: isLogin(next ?? step) ? 'left' : 'right',
    entering,
    /** Where to go right away, because this person has already logged in. */
    skipTo: isLogin(step) && !entering && !invitation && signedIn ? from : undefined,
    goTo,
    goToAfterDone: (target: Step) => later(() => goTo(target), DONE_MS),
    enter,
  } as const
}
