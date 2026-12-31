import { Billing } from '.'

export const enSG: Billing = {
  title: 'Singpass transactions',
  subtitle: 'Export monthly transactions',
  loginCount:
    '<highlight>{count}</highlight> {count, plural, =1 {login} other {logins}} for <highlight>{esrvcId}</highlight>',
  loadingLoginCount: 'Loading logins for <highlight>{esrvcId}</highlight>...',
  searchPlaceholder: 'Search an e-service ID',
}
