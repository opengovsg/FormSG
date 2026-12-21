import { enSG as responsesCharts } from './responses/charts'
import { enSG as responsesComponents } from './responses/components'
import { enSG as responsesIndividualResponse } from './responses/individual-response'
import { enSG as responsesResponsesPage } from './responses/responses-page'
import { enSG as collaborator } from './collaborator'
import { enSG as featureTour } from './feature-tour'
import { enSG as feedback } from './feedback'
import { enSG as meta } from './meta'
import { enSG as modals } from './modals'
import { enSG as navbar } from './navbar'
import { enSG as settings } from './settings'
import { enSG as share } from './share'
import { enSG as sidebar } from './sidebar'
import { enSG as template } from './template'
import { enSG as toasts } from './toasts'

export const enSG = {
  backendSuccess: {
    archived: 'Form has been archived',
    submission: 'Form submission successful.',
  },
  backendErrors: {
    unknown: 'Your request could not be completed. Please try again.',
    collaborators: {
      invalidEmail: 'Please enter a valid email',
    },
    exports: {
      databaseRetrieval:
        'Your download could not be prepared. Please try again.',
      feedback: {
        stream: 'The feedback could not be downloaded. Please try again.',
        jsonConversion:
          'Your download could not be prepared. Please try again.',
      },
      issue: {
        stream:
          'The reported issues could not be downloaded. Please try again.',
        jsonConversion:
          'There was a problem preparing the issue export. Please try again.',
      },
    },
    fields: {
      notFound: 'This field is no longer in your form. Refresh the page.',
      createFailed: 'Your fields could not be created. Please try again.',
    },
    whitelist: {
      missingPublicKey: 'Form does not have a public key',
      fileTooLarge: 'This file is over the {{limitKb}} kB limit.',
      invalidCharacters: 'Your csv has one or more invalid characters.',
      emptyCsv: 'This CSV file is empty.',
    },
    template: {
      mustBePublic: 'Form must be public to be copied',
    },
    payments: {
      channelNotFound:
        'Connect your Stripe account in Settings to save this field.',
      invalidAmount: 'Invalid payment amount',
      productAmountLimitExceeded:
        'The price multiplied by the maximum quantity is over the payment limit.',
    },
    endPage: {
      invalidUrl: 'Enter a full URL (starting with http:// or https://).',
    },
    assets: {
      unsupportedFileType: 'Unsupported file type',
    },
  },
  responses: {
    charts: responsesCharts,
    components: responsesComponents,
    individualResponse: responsesIndividualResponse,
    responsesPage: responsesResponsesPage,
  },
  navbar,
  sidebar,
  meta,
  modals,
  toasts,
  settings,
  feedback,
  share,
  featureTour,
  collaborator,
  template,
}
