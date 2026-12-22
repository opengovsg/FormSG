import { Payment } from '.'

export const enSG: Payment = {
  modal: {
    header: 'You are about to make payment',
    body: 'Please ensure that your form information is accurate. You will not be able to edit your form after you proceed.',
    buttons: {
      cancel: 'Cancel',
      proceed: 'Proceed to pay',
      submitting: 'Submitting',
    },
  },
  summary: {
    total: 'Total:',
  },
  quantityModal: {
    header: 'Update quantity',
    buttons: {
      update: 'Update',
      saving: 'Saving',
      increment: 'Increment',
      decrement: 'Decrement',
    },
    errors: {
      minQuantity: 'Minimum quantity is {minQty}',
      wholeNumber: 'Please enter a whole number',
      maxQuantity: 'Maximum quantity is {maxQty}',
    },
  },
  productCard: {
    quantity: 'Qty: {quantity}',
    change: 'Change',
  },
  error: {
    header: 'Your payment could not be set up.',
    body: 'No payment has been taken. Contact the form admin who gave you this form link and give them the response ID below.',
    responseId: 'Response ID: {submissionId}',
    ariaLabel:
      'Error preparing payment for {formTitle}. Please contact the form creator for assistance and provide them the Response ID: {submissionId}.',
    ariaLabelNoTitle:
      'Error preparing payment. Please contact the form creator for assistance and provide them the Response ID: {submissionId}.',
  },
}
