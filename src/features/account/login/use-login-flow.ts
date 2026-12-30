import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { profileQuery } from '@/features/account/account-api'

/** Kept in memory only: reset tokens must not reach the address bar, history or storage. */
export type Step =
  | { name: 'login'; email: string }
  | { name: 'forgot'; email: string }
  | { name: 'resetCode'; email: string }
  | { name: 'newPassword'; token: string; email?: string }
  | { name: 'verifyEmail'; email?: string }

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
  const [step, setStep] = useState<Step>({ name: 'login', email: '' })
  /** Set while the red moves to the other side. */
  const [next, setNext] = useState<Step>()
  const [entering, setEntering] = useState(false)
  // After the session ends the last profile is still there, next to the error.
  const { data: profile, isSuccess: signedIn } = useQuery(profileQuery)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Closing the dialog must not let a waiting step or page open afterwards.
  useEffect(() => () => clearTimeout(timer.current), [])

  // Set by RequireLogin, never by a link, so it always points inside the app.
  const from = (location.state as { from?: string } | null)?.from ?? '/'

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
