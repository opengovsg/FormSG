import { enSG as builderDrawerContainer } from './components/builder-drawer-container'
import { enSG as calendar } from './components/calendar'
import { enSG as datePicker } from './components/date-picker'
import { enSG as emailSourceInput } from './components/email-source-input'
import { enSG as featureBanner } from './components/feature-banner'
import { enSG as multiDropdownItem } from './components/multi-dropdown-item'
import { enSG as pagination } from './components/pagination'
import { enSG as secretKeyVerificationInput } from './components/secret-key-verification-input'
import { enSG as validationConstants } from './constants/validation'
import { enSG as adminForbiddenError } from './features/admin-forbidden-error'
import { enSG as adminForm } from './features/admin-form'
import { enSG as app } from './features/app'
import { enSG as brandLanding } from './features/brand-landing'
import { enSG as brandMagnets } from './features/brand-magnets'
import { enSG as common } from './features/common'
import { enSG as landingPage } from './features/landing-page'
import { enSG as landingPayments } from './features/landing-payments'
import { enSG as login } from './features/login'
import { enSG as notFoundError } from './features/not-found-error'
import { enSG as publicForm } from './features/public-form'
import { enSG as turnstile } from './features/turnstile'
import { enSG as user } from './features/user'
import { enSG as workspace } from './features/workspace'
import { enSG as fieldValidation } from './utils/field-validation'
import { enSG as formValidation } from './utils/form-validation'
import { enSG as workspaceValidation } from './utils/workspace-validation'
import { FallbackTranslation } from './types'

export const enSG: FallbackTranslation = {
  translation: {
    features: {
      adminForm,
      adminForbiddenError,
      app,
      brandLanding,
      brandMagnets,
      common,
      landingPage,
      landingPayments,
      notFoundError,
      login,
      publicForm,
      turnstile,
      workspace,
      user,
    },
    utils: {
      formValidation,
      workspaceValidation,
      fieldValidation,
    },
    components: {
      builderDrawerContainer,
      calendar,
      datePicker,
      emailSourceInput,
      featureBanner,
      multiDropdownItem,
      pagination,
      secretKeyVerificationInput,
    },
    constants: {
      validationConstants,
    },
  },
}
