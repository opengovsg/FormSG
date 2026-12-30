export * from './en-sg'

export interface ResponsesResponsesPage {
  emptyResponses: {
    title: string
    subtitle: string
  }
  emailResponsesTab: {
    responsesToDate: string
    responsesNotStoredInEmailMode: string
  }
  storage: {
    unlockedResponses: {
      downloadWithAttachmentModal: {
        canceledScreen: {
          downloadStopped: string
          title: string
          backToResponses: string
        }
        confirmationScreen: {
          downloadTitle: string
          filtersApplyToDownload: string
          csvDescription: string
          attachmentsDescription: string
          pdfsDescription: string
          downloadVersionLabel: string
          zipDescription: string
          zipWithoutFoldersDescription: string
          howFilesAreSaved: string
          numberOfResponses: string
          intensiveOperationWarning: string
          noResponsesInSelectedDateRange: string
          startDownload: string
          folderNameLabel: string
          folderNameDescription: string
          folderNamePlaceholder: string
          fileNamePreview: {
            formTitle: string
            formId: string
            responseId: string
            questionNumber: string
            fileName: string
          }
          pdfNameLabel: string
        }
        modal: {
          progressMessage: string
          zipProgressMessage: string
        }
      }
      progressModal: {
        completeScreen: {
          downloadComplete: string
          allFilesDownloaded: string
          backToResponses: string
          allResponsesSomeFilesFailed: string
          someResponsesSomeFilesFailed: string
          someResponsesDownloaded: string
          someResponsesAndAttachmentsDownloaded: string
          someResponsesFailed: string
          someResponsesAndAttachmentsFailed: string
          failedFilesTitle: string
          failedFileItem: string
          otherFailedFiles: string
        }
        content: {
          title: string
          percentCompleted: string
          stopDownload: string
        }
      }
      responsesTable: {
        sendReminderButton: {
          sendReminder: string
          reminderSent: string
        }
        rowActions: {
          heading: string
          menuButton: string
          view: string
          retry: string
        }
        signatureCaptured: string
      }
      submissionSearchbarPlaceholder: string
      searchResponsesPlaceholder: string
      filterMenu: {
        dateRange: string
        columns: string
        filterApplied: string
        filterPlaceholder: string
        clearFilter: string
        clearAllFilters: string
      }
      views: {
        countUnavailable: string
        loadingCount: string
        allResponses: string
        saveAsNewView: string
        saveView: string
        viewLimitReached: string
        viewName: string
        viewNamePlaceholder: string
        viewNameRequired: string
        viewNameMinLength: string
        viewNameMaxLength: string
        deleteView: string
        deleteViewTitle: string
        deleteViewDescription: string
        deleteViewSuccess: string
        saveViewSuccess: string
      }
      sortMenu: {
        column: string
        direction: string
        responseNumber: string
        ascending: string
        descending: string
        sortUnavailable: string
      }
      toolbar: {
        filter: string
        sort: string
        columns: string
        all: string
      }
      downloadButton: {
        label: string
        startDownload: string
        next: string
        navigateAwayPrompt: {
          title: string
          description: string
          confirmButtonText: string
        }
        progressModalContent: string
        menuItem: {
          all: string
          csv: string
          attachments: string
          pdfs: string
        }
        toast: {
          storageFull: string
          startFailed: string
          noResponses: string
          partialSuccess: string
          success: string
          canceled: string
        }
      }
      unlockedResponses: {
        noMatchingResponses: string
        recentOnly: string
        recentOnlyWithView: string
        showMore: string
        scanCapped: string
      }
    }
    storageResponsesTab: {
      secretKeyVerification: {
        ctaText: string
        label: string
      }
    }
  }
}
