export const MOBILE_SESSION_KEY = 'bingtuan-mobile-session-v1'
export const MOBILE_ACCOUNT_KEY = 'bingtuan-mobile-account-v1'

export interface MobileSession {
  account: string
  name: string
  role: string
  loginAt: string
}

export const hasMobileSession = () => Boolean(localStorage.getItem(MOBILE_SESSION_KEY))

export const saveMobileSession = (account: string) => {
  const session: MobileSession = {
    account,
    name: '陈志远',
    role: '兵团级河湖长',
    loginAt: new Date().toISOString(),
  }
  localStorage.setItem(MOBILE_SESSION_KEY, JSON.stringify(session))
  localStorage.setItem(MOBILE_ACCOUNT_KEY, account)
}

export const clearMobileSession = () => {
  localStorage.removeItem(MOBILE_SESSION_KEY)
}
