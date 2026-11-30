import { useTranslation } from 'react-i18next'

import { AdminFormDto } from 'formsg-shared/types/form'

import { useCreatePageSidebar } from '~features/admin-form/create/common/CreatePageSidebarContext'
import { NON_RESPONSE_FIELD_SET } from '~features/form/constants'
import { augmentFieldWithQuestionNo } from '~features/form/utils'
import { FieldIdSet } from '~features/logic/types'

import { PENDING_CREATE_FIELD_ID } from '../constants'
import { isDirtySelector, useDirtyFieldStore } from '../useDirtyFieldStore'
import { useFieldAssignments } from '../useFieldAssignments'
import {
  FieldBuilderState,
  stateDataSelector,
  useFieldBuilderStore,
} from '../useFieldBuilderStore'
import { useDesignColorTheme } from '../utils/useDesignColorTheme'

import FieldRow from './FieldRow'

interface BuilderFieldsProps {
  responseMode: AdminFormDto['responseMode']
  fields: AdminFormDto['form_fields']
  visibleFieldIds: FieldIdSet
  highlightFieldIds: FieldIdSet
  isDraggingOver: boolean
}

export const BuilderFields = ({
  responseMode,
  fields,
  visibleFieldIds,
  highlightFieldIds,
  isDraggingOver,
}: BuilderFieldsProps) => {
  const assignments = useFieldAssignments()
  const { t, i18n } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.sidebar.fields.fieldRowContainer',
  })
  const fieldsWithQuestionNos = augmentFieldWithQuestionNo(fields)
  const stateData = useFieldBuilderStore(stateDataSelector)

  const { handleBuilderClick } = useCreatePageSidebar()

  const activeFieldId =
    stateData.state === FieldBuilderState.EditingField
      ? stateData.field._id
      : stateData.state === FieldBuilderState.CreatingField
        ? PENDING_CREATE_FIELD_ID
        : null

  const colorTheme = useDesignColorTheme()

  const isDirty = useDirtyFieldStore(isDirtySelector)

  return (
    <>
      {fieldsWithQuestionNos.map((f, i) => {
        const assigned = assignments?.get(f._id)
        const assignmentLabel =
          assignments &&
          f._id !== PENDING_CREATE_FIELD_ID &&
          !NON_RESPONSE_FIELD_SET.has(f.fieldType)
            ? assigned?.length
              ? t('assignedTooltip', {
                  steps: new Intl.ListFormat(i18n.language).format(assigned),
                })
              : t('unassigned')
            : undefined
        const activeFieldExtraProps =
          f._id === activeFieldId
            ? {
                isDraggingOver,
                fieldBuilderState: stateData.state,
              }
            : {}
        return (
          <FieldRow
            responseMode={responseMode}
            index={i}
            key={f._id}
            field={f}
            isHiddenByLogic={!visibleFieldIds.has(f._id)}
            handleBuilderClick={handleBuilderClick}
            assignmentLabel={assignmentLabel}
            isDirty={isDirty}
            colorTheme={colorTheme}
            isHighlighted={highlightFieldIds.has(f._id)}
            {...activeFieldExtraProps}
          />
        )
      })}
    </>
  )
}
