import { RequiredDeep } from 'type-fest'

import {
  BuilderDrawerContainer,
  Calendar,
  DatePicker,
  EmailSourceInput,
  FeatureBanner,
  MultiDropdownItem,
  Pagination,
  SecretKeyVerificationInput,
} from './components'
import { ValidationConstants } from './constants'
import {
  AdminForbiddenError,
  App,
  Assistance,
  Billing,
  BrandLanding,
  BrandMagnets,
  Collaborator,
  Common,
  CommonMutations,
  EmergencyContact,
  FeatureTour,
  Feedback,
  Fields,
  HeaderAndInstructions,
  Integration,
  LandingPage,
  LandingPayments,
  Logic,
  Login,
  Meta,
  Modals,
  Navbar,
  NavLabels,
  NotFoundError,
  Preview,
  PublicForm,
  ResponsesCharts,
  ResponsesComponents,
  ResponsesIndividualResponse,
  ResponsesResponsesPage,
  Settings,
  Share,
  Template,
  ThankYou,
  Toasts,
  TransferOwnership,
  Turnstile,
  Workflow,
  Workspace,
} from './features'
import { FieldValidation, FormValidation, WorkspaceValidation } from './utils'

interface Translation {
  translation: {
    features: {
      adminForm?: {
        sidebar?: {
          fields?: Fields
          headerAndInstructions?: HeaderAndInstructions
          integration?: Integration
          logic?: Logic
          navLabels?: NavLabels
          thankYou?: ThankYou
          workflow?: Workflow
        }
        navbar?: Navbar
        meta?: Meta
        modals?: Modals
        preview?: Preview
        toasts?: Toasts
        settings?: Settings
        feedback?: Feedback
        share?: Share
        featureTour?: FeatureTour
        collaborator?: Collaborator
        assistance?: Assistance
        commonMutations?: CommonMutations
        template?: Template
        responses?: {
          charts?: ResponsesCharts
          components?: ResponsesComponents
          individualResponse?: ResponsesIndividualResponse
          responsesPage?: ResponsesResponsesPage
        }
      }
      adminForbiddenError?: AdminForbiddenError
      app?: App
      common?: Common
      brandLanding?: BrandLanding
      brandMagnets?: BrandMagnets
      landingPage?: LandingPage
      landingPayments?: LandingPayments
      notFoundError?: NotFoundError
      publicForm?: PublicForm
      turnstile?: Turnstile
      login?: Login
      workspace?: Workspace
      user?: {
        billing: Billing
        emergencyContact: EmergencyContact
        transferOwnership: TransferOwnership
      }
    }
    utils: {
      fieldValidation?: FieldValidation
      formValidation?: FormValidation
      workspaceValidation?: WorkspaceValidation
    }
    components: {
      builderDrawerContainer?: BuilderDrawerContainer
      calendar?: Calendar
      datePicker?: DatePicker
      emailSourceInput?: EmailSourceInput
      featureBanner?: FeatureBanner
      multiDropdownItem?: MultiDropdownItem
      pagination?: Pagination
      secretKeyVerificationInput?: SecretKeyVerificationInput
    }
    constants: {
      validationConstants?: ValidationConstants
    }
  }
}

export interface FallbackTranslation extends Translation {
  translation: {
    features: RequiredDeep<Translation['translation']['features']>
    utils: RequiredDeep<Translation['translation']['utils']>
    components: RequiredDeep<Translation['translation']['components']>
    constants: RequiredDeep<Translation['translation']['constants']>
  }
}

export default Translation
