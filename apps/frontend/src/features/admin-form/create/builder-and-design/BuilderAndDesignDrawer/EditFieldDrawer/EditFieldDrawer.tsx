import { memo, useMemo } from 'react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import { FormResponseMode } from 'formsg-shared/types'
import {
  BasicField,
  FieldCreateDto,
  MyInfoAttribute,
} from 'formsg-shared/types/field'
import {
  getLoginIdentityAttr,
  isLoginIdentityField,
  LOGIN_IDENTITY_LABELS,
  LoginIdentityFieldBase,
} from 'formsg-shared/utils/login-identity'

import { useCreateTabForm } from '~features/admin-form/create/builder-and-design/useCreateTabForm'
import {
  BASICFIELD_TO_DRAWER_META,
  MYINFO_FIELD_TO_DRAWER_META,
} from '~features/admin-form/create/constants'
import { NON_RESPONSE_FIELD_SET } from '~features/form/constants'
import { isMyInfo } from '~features/myinfo/utils'

import { useBuilderFields } from '../../BuilderAndDesignContent/useBuilderFields'
import { useFieldAssignments } from '../../useFieldAssignments'
import {
  FieldBuilderState,
  stateDataSelector,
  useFieldBuilderStore,
} from '../../useFieldBuilderStore'
import { BuilderDrawerContainer } from '../common/BuilderDrawerContainer'

import { FieldAssignmentContext } from './edit-fieldtype/common/FieldAssignmentSection'
import {
  ChildrenCompoundFieldMyInfo,
  EditMyInfoChildren,
} from './edit-fieldtype/EditMyInfoChildren'
import {
  EditAddress,
  EditAttachment,
  EditCheckbox,
  EditCountryRegion,
  EditDate,
  EditDecimal,
  EditDropdown,
  EditEmail,
  EditHeader,
  EditHomeno,
  EditImage,
  EditLoginIdentity,
  EditLongText,
  EditMobile,
  EditMyInfo,
  EditNric,
  EditNumber,
  EditParagraph,
  EditRadio,
  EditRating,
  EditShortText,
  EditSignature,
  EditTable,
  EditUen,
  EditYesNo,
} from './edit-fieldtype'

export const EditFieldDrawer = (): JSX.Element | null => {
  const stateData = useFieldBuilderStore(stateDataSelector)

  const fieldToEdit: FieldCreateDto | undefined = useMemo(() => {
    if (
      stateData.state === FieldBuilderState.EditingField ||
      stateData.state === FieldBuilderState.CreatingField
    ) {
      return stateData.field
    }
  }, [stateData])

  const basicFieldText = useMemo(() => {
    if (!fieldToEdit?.fieldType) return ''
    const loginIdentityAttr = getLoginIdentityAttr(fieldToEdit)
    if (loginIdentityAttr) return LOGIN_IDENTITY_LABELS[loginIdentityAttr]
    if (isMyInfo(fieldToEdit)) {
      return MYINFO_FIELD_TO_DRAWER_META[fieldToEdit.myInfo.attr].label
    }
    return BASICFIELD_TO_DRAWER_META[fieldToEdit?.fieldType].label
  }, [fieldToEdit])

  // Hacky method of determining when to rerender the drawer,
  // i.e. when the user clicks into a different field.
  // We pass `${fieldIndex}-${numFields}` as the key. If the
  // user was creating a new field but clicked into an existing
  // field, causing the new field to be discarded, then numFields
  // changes. If the user was editing an existing field then clicked
  // into another existing field, causing the edits to be discarded,
  // then fieldIndex changes.
  const { builderFields } = useBuilderFields()
  const fieldIndex = useMemo(() => {
    if (stateData.state === FieldBuilderState.CreatingField) {
      return stateData.insertionIndex
    } else if (stateData.state === FieldBuilderState.EditingField) {
      return builderFields?.findIndex(
        (field) => field._id === stateData.field._id,
      )
    }
  }, [builderFields, stateData])
  const numFields = useMemo(() => builderFields?.length, [builderFields])

  const assignments = useFieldAssignments()
  const assignedSteps =
    assignments &&
    stateData.state === FieldBuilderState.EditingField &&
    !NON_RESPONSE_FIELD_SET.has(stateData.field.fieldType)
      ? (assignments.get(stateData.field._id) ?? [])
      : undefined
  if (!fieldToEdit) return null

  return (
    <BuilderDrawerContainer title={basicFieldText}>
      <FieldAssignmentContext.Provider value={assignedSteps}>
        <MemoFieldDrawerContent
          field={fieldToEdit}
          key={`${fieldIndex}-${numFields}`}
        />
      </FieldAssignmentContext.Provider>
    </BuilderDrawerContainer>
  )
}

interface MemoFieldDrawerContentProps {
  field: FieldCreateDto
}

export const MemoFieldDrawerContent = memo<MemoFieldDrawerContentProps>(
  ({ field, ...props }) => {
    const { data: form } = useCreateTabForm()
    const isStorageChildrenEnabled = useFeatureIsOn(
      featureFlags.storageChildren,
    )
    const isMrfChildrenEnabled = useFeatureIsOn(featureFlags.mrfChildren)
    if (isLoginIdentityField(field)) {
      return (
        <EditLoginIdentity {...props} field={field as LoginIdentityFieldBase} />
      )
    }
    if (isMyInfo(field)) {
      if (
        field?.myInfo?.attr === MyInfoAttribute.ChildrenBirthRecords &&
        ((form?.responseMode === FormResponseMode.Encrypt &&
          isStorageChildrenEnabled) ||
          (form?.responseMode === FormResponseMode.Multirespondent &&
            isMrfChildrenEnabled))
      ) {
        return (
          <EditMyInfoChildren
            {...props}
            field={field as ChildrenCompoundFieldMyInfo}
          />
        )
      }
      return <EditMyInfo {...props} field={field} />
    }

    switch (field.fieldType) {
      case BasicField.Attachment:
        return <EditAttachment {...props} field={field} />
      case BasicField.Checkbox:
        return <EditCheckbox {...props} field={field} />
      case BasicField.Dropdown:
        return <EditDropdown {...props} field={field} />
      case BasicField.CountryRegion:
        return <EditCountryRegion {...props} field={field} />
      case BasicField.Mobile:
        return <EditMobile {...props} field={field} />
      case BasicField.HomeNo:
        return <EditHomeno {...props} field={field} />
      case BasicField.Email:
        return <EditEmail {...props} field={field} />
      case BasicField.Nric:
        return <EditNric {...props} field={field} />
      case BasicField.Number:
        return <EditNumber {...props} field={field} />
      case BasicField.Date:
        return <EditDate {...props} field={field} />
      case BasicField.Decimal:
        return <EditDecimal {...props} field={field} />
      case BasicField.Section:
        return <EditHeader {...props} field={field} />
      case BasicField.Uen:
        return <EditUen {...props} field={field} />
      case BasicField.YesNo:
        return <EditYesNo {...props} field={field} />
      case BasicField.Radio:
        return <EditRadio {...props} field={field} />
      case BasicField.Rating:
        return <EditRating {...props} field={field} />
      case BasicField.ShortText:
        return <EditShortText {...props} field={field} />
      case BasicField.Table:
        return <EditTable {...props} field={field} />
      case BasicField.LongText:
        return <EditLongText {...props} field={field} />
      case BasicField.Statement:
        return <EditParagraph {...props} field={field} />
      case BasicField.Image:
        return <EditImage {...props} field={field} />
      case BasicField.Address:
        return <EditAddress {...props} field={field} />
      case BasicField.Signature:
        return <EditSignature {...props} field={field} />
      default:
        return <div>TODO: Insert field options here</div>
    }
  },
)
