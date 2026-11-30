import {
  DrawerTabs,
  useCreatePageSidebar,
} from '~features/admin-form/create/common/CreatePageSidebarContext'

import { BuilderAndDesignTab } from '../../builder-and-design/BuilderAndDesignTab'
import MagicFormBuilderProvider from '../../builder-and-design/MagicFormBuilder/MagicFormBuilderProvider'
import { EndPageTab } from '../../end-page/EndPageTab'
import { CreatePageIntegrationTab } from '../../integration/CreatePageIntegrationTab'
import { CreatePageLogicTab } from '../../logic/CreatePageLogicTab'
import { FieldLoginHandoffOnArrival } from '../../workflow/components/FieldLoginHandoffOnArrival'
import { CreatePageWorkflowTab } from '../../workflow/CreatePageWorkflowTab'

export const CreatePageContent = (): JSX.Element => {
  const { activeTab, fieldLoginHandoff, clearFieldLoginHandoff } =
    useCreatePageSidebar()
  switch (activeTab) {
    case DrawerTabs.Logic:
      return <CreatePageLogicTab />
    case DrawerTabs.EndPage:
      return <EndPageTab />
    case DrawerTabs.Workflow:
      return (
        <>
          <CreatePageWorkflowTab />
          {fieldLoginHandoff && (
            <FieldLoginHandoffOnArrival
              handoff={fieldLoginHandoff}
              onHandled={clearFieldLoginHandoff}
            />
          )}
        </>
      )
    case DrawerTabs.Integration:
      return <CreatePageIntegrationTab />
    default:
      // builder or design
      return (
        <MagicFormBuilderProvider>
          <BuilderAndDesignTab />
        </MagicFormBuilderProvider>
      )
  }
}
