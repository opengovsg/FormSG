import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { FCC } from '~typings/react'

import { useIsMobile } from '~hooks/useIsMobile'

import { saveBeforeNavigation } from '~features/admin-form/common/navigationSave'

import { FieldListTabIndex } from '../../builder-and-design/constants'
import {
  DesignState,
  setStateSelector as setDesignStateSelector,
  useDesignStore,
} from '../../builder-and-design/useDesignStore'
import {
  FieldBuilderState,
  fieldBuilderStateSelector,
  setToInactiveSelector,
  useFieldBuilderStore,
} from '../../builder-and-design/useFieldBuilderStore'
import { useUsesStepLoginRules } from '../../workflow/hooks/useUsesStepLoginRules'
import type { FieldLoginHandoff } from '../../workflow/types'

export enum DrawerTabs {
  Builder,
  Design,
  Logic,
  EndPage,
  Workflow,
  Integration,
}

export type CreatePageSidebarContextProps = {
  activeTab: DrawerTabs | null
  pendingTab?: DrawerTabs | null
  movePendingToActiveTab: () => void
  clearPendingTab: () => void
  handleBuilderClick: (shouldBePending: boolean) => void
  handleDesignClick: (shouldBePending: boolean) => void
  handleLogicClick: (shouldBePending: boolean) => void
  handleEndpageClick: (shouldBePending: boolean) => void
  handleWorkflowClick: (
    shouldBePending: boolean,
    handoff?: FieldLoginHandoff,
  ) => void
  fieldLoginHandoff?: FieldLoginHandoff
  clearFieldLoginHandoff: () => void
  handleIntegrationClick: (shouldBePending: boolean) => void
  handleClose: (shouldBePending: boolean) => void
  isDrawerOpen: boolean
  fieldListTabIndex: FieldListTabIndex
  setFieldListTabIndex: (tabIndex: FieldListTabIndex) => void
  sidebarWidth: number
  reportSidebarWidth: (width: number) => void
}
const CreatePageSidebarContext = createContext<
  CreatePageSidebarContextProps | undefined
>(undefined)

export const useSidebarWidth = (): number =>
  useContext(CreatePageSidebarContext)?.sidebarWidth ?? 0

export const useCreatePageSidebar = (): CreatePageSidebarContextProps => {
  const context = useContext(CreatePageSidebarContext)
  if (!context) {
    throw new Error(
      `useCreatePageSidebar must be used within a CreatePageSidebarProvider component`,
    )
  }
  return context
}
export const useCreatePageSidebarContext =
  (): CreatePageSidebarContextProps => {
    const isMobile = useIsMobile()
    const [sidebarWidth, setSidebarWidth] = useState(0)
    const reportSidebarWidth = useCallback(
      (width: number) =>
        setSidebarWidth((current) => (current === width ? current : width)),
      [],
    )

    const [activeTab, setActiveTab] = useState<DrawerTabs | null>(null)
    // Any pending tab due to unsaved changes.
    // Pending tab can be `null` if the next tab state is to be closed.
    const [pendingTab, setPendingTab] = useState<
      DrawerTabs | null | undefined
    >()
    const isDrawerOpen = useMemo(
      () =>
        activeTab !== null &&
        activeTab !== DrawerTabs.Logic &&
        activeTab !== DrawerTabs.Integration,
      [activeTab],
    )
    const fieldBuilderState = useFieldBuilderStore(fieldBuilderStateSelector)
    const setFieldsToInactive = useFieldBuilderStore(setToInactiveSelector)

    const setDesignState = useDesignStore(setDesignStateSelector)

    const [fieldListTabIndex, setFieldListTabIndex] =
      useState<FieldListTabIndex>(FieldListTabIndex.Basic)

    // Set state to inactive whenever active tab is not builder
    useEffect(() => {
      if (activeTab !== null && activeTab !== DrawerTabs.Builder) {
        setFieldsToInactive()
      }
    }, [activeTab, setFieldsToInactive])

    useEffect(() => {
      if (activeTab !== DrawerTabs.Design) setDesignState(DesignState.Inactive)
    }, [activeTab, setDesignState])

    const applyTab = useCallback(
      (tab: DrawerTabs | null, shouldBePending?: boolean) => {
        if (shouldBePending) {
          setPendingTab(tab)
        } else {
          setActiveTab(tab)
          if (
            tab === null &&
            // Always want to set to inactive if the state was creating, even in mobile
            (fieldBuilderState === FieldBuilderState.CreatingField || !isMobile)
          ) {
            setFieldsToInactive()
          }
        }
      },
      [fieldBuilderState, isMobile, setFieldsToInactive],
    )

    // Leaving the Workflow tab saves the open step first, like leaving the
    // page does. Only the step login editor registers that save.
    const isStepLoginEnabled = useUsesStepLoginRules()
    const setActiveOrPendingTab = useCallback(
      (tab: DrawerTabs | null, shouldBePending?: boolean) => {
        if (
          isStepLoginEnabled &&
          activeTab === DrawerTabs.Workflow &&
          tab !== DrawerTabs.Workflow
        ) {
          void saveBeforeNavigation().then((saved) => {
            if (saved) applyTab(tab, shouldBePending)
          })
          return
        }
        applyTab(tab, shouldBePending)
      },
      [activeTab, applyTab, isStepLoginEnabled],
    )

    const [fieldLoginHandoff, setFieldLoginHandoff] =
      useState<FieldLoginHandoff>()
    const clearFieldLoginHandoff = useCallback(
      () => setFieldLoginHandoff(undefined),
      [],
    )
    const clearPendingTab = useCallback(() => {
      setFieldLoginHandoff(undefined)
      setPendingTab(undefined)
    }, [])

    const handleBuilderClick = useCallback(
      (shouldBePending: boolean) =>
        setActiveOrPendingTab(DrawerTabs.Builder, shouldBePending),
      [setActiveOrPendingTab],
    )

    const handleDesignClick = useCallback(
      (shouldBePending: boolean) =>
        setActiveOrPendingTab(DrawerTabs.Design, shouldBePending),
      [setActiveOrPendingTab],
    )

    const handleLogicClick = useCallback(
      (shouldBePending: boolean) =>
        setActiveOrPendingTab(DrawerTabs.Logic, shouldBePending),
      [setActiveOrPendingTab],
    )

    const handleEndpageClick = useCallback(
      (shouldBePending: boolean) =>
        setActiveOrPendingTab(DrawerTabs.EndPage, shouldBePending),
      [setActiveOrPendingTab],
    )

    const handleWorkflowClick = useCallback(
      (shouldBePending: boolean, handoff?: FieldLoginHandoff) => {
        setFieldLoginHandoff(handoff)
        setActiveOrPendingTab(DrawerTabs.Workflow, shouldBePending)
      },
      [setActiveOrPendingTab],
    )

    const handleIntegrationClick = useCallback(
      (shouldBePending: boolean) =>
        setActiveOrPendingTab(DrawerTabs.Integration, shouldBePending),
      [setActiveOrPendingTab],
    )

    const handleClose = useCallback(
      (shouldBePending: boolean) => {
        setActiveOrPendingTab(null, shouldBePending)
      },
      [setActiveOrPendingTab],
    )

    const movePendingToActiveTab = useCallback(() => {
      if (pendingTab === undefined) return
      setActiveTab(pendingTab)
      if (pendingTab === null && !isMobile) {
        setFieldsToInactive()
      }
      setPendingTab(undefined)
    }, [isMobile, pendingTab, setFieldsToInactive])

    return {
      sidebarWidth,
      reportSidebarWidth,
      activeTab,
      pendingTab,
      clearPendingTab,
      movePendingToActiveTab,
      isDrawerOpen,
      handleBuilderClick,
      handleDesignClick,
      handleLogicClick,
      handleEndpageClick,
      handleWorkflowClick,
      fieldLoginHandoff,
      clearFieldLoginHandoff,
      handleIntegrationClick,
      handleClose,
      fieldListTabIndex,
      setFieldListTabIndex,
    }
  }

/**
 * Provider component that makes drawer context object available to any
 * child component that calls `useCreatePageDrawer()`.
 */
export const CreatePageSidebarProvider: FCC = ({ children }) => {
  const context = useCreatePageSidebarContext()

  return (
    <CreatePageSidebarContext.Provider value={context}>
      {children}
    </CreatePageSidebarContext.Provider>
  )
}
