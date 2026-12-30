import { ResponsesResponsesPage } from '.'

export const enSG: ResponsesResponsesPage = {
  emptyResponses: {
    title: "You don't have any responses yet.",
    subtitle: 'Try using {link} to send out your form links!',
  },
  emailResponsesTab: {
    responsesToDate:
      '{responsesCount, plural, =1 {response} other {responses}} to date',
    responsesNotStoredInEmailMode:
      'FormSG does not store responses in Email mode.',
  },
  storage: {
    unlockedResponses: {
      downloadWithAttachmentModal: {
        canceledScreen: {
          downloadStopped: 'Download stopped',
          title:
            'Your responses and attachments have not been downloaded successfully.',
          backToResponses: 'Back to responses',
        },
        confirmationScreen: {
          pdfsDescription: 'All PDFs will be saved in a single .zip file.',
          attachmentsDescription:
            'Attachments will be saved in a separate .zip file for each response.',
          downloadVersionLabel: 'Download version',
          zipDescription:
            'All files will be saved in a single .zip file, with a folder for each response.',
          zipWithoutFoldersDescription:
            'All files will be saved in a single .zip file.',
          howFilesAreSaved: 'How files are saved',
          downloadTitle: 'Download files',
          filtersApplyToDownload:
            'Only responses matching your filters will be downloaded.',
          csvDescription: 'The CSV will be saved as a separate file.',
          numberOfResponses: 'Number of responses',
          intensiveOperationWarning:
            'Large downloads can take a while. Filter responses and use a stable connection.',
          noResponsesInSelectedDateRange:
            'The date range you selected does not contain any responses. Please select a date range containing responses and try again.',
          startDownload: 'Start download',
          folderNameLabel: 'Name folders by field',
          folderNameDescription:
            "Names will start with each person's answer to this field. You can use {fieldTypes} fields.",
          folderNamePlaceholder: 'Select a field',
          fileNamePreview: {
            formTitle: 'Form title',
            formId: 'Form ID',
            responseId: 'Response ID',
            questionNumber: 'Number',
            fileName: 'File name',
          },
          pdfNameLabel: 'Name PDFs by field',
        },
        modal: {
          progressMessage:
            'Downloading files for {responsesCount} responses. Keep this page open until the download finishes.',
          zipProgressMessage:
            'Adding {responsesCount} responses to a .zip file. Keep this page open until the download finishes, or nothing will be saved.',
        },
      },
      progressModal: {
        completeScreen: {
          downloadComplete: 'Download complete',
          allFilesDownloaded: 'All files have been downloaded successfully.',
          backToResponses: 'Back to responses',
          allResponsesSomeFilesFailed:
            'All responses have been downloaded. Some files could not be downloaded and are marked in the zip.',
          someResponsesSomeFilesFailed:
            '**{count, number}** {count, plural, =1 {response has} other {responses have}} been downloaded. Files that could not be downloaded are marked in the zip.',
          someResponsesDownloaded:
            '**{count, number}** {count, plural, =1 {response has} other {responses have}} been downloaded successfully, refer to the downloaded CSV file for more details.',
          someResponsesAndAttachmentsDownloaded:
            '**{count, number}** {count, plural, =1 {response and attachment has} other {responses and attachments have}} been downloaded successfully, refer to the downloaded CSV file for more details.',
          someResponsesFailed:
            '**{count}** {count, plural, =1 {response} other {responses}} could not be downloaded.',
          someResponsesAndAttachmentsFailed:
            '**{count}** {count, plural, =1 {response and attachment} other {responses and attachments}} could not be downloaded.',
          failedFilesTitle:
            '{count, plural, =1 {# file} other {# files}} could not be downloaded:',
          failedFileItem: 'RefNo {refNo} · {name}',
          otherFailedFiles:
            'and {count, plural, =1 {# other file} other {# other files}}',
        },
        content: {
          title: 'Downloading...',
          percentCompleted: '% completed',
          stopDownload: 'Stop download',
        },
      },
      responsesTable: {
        sendReminderButton: {
          sendReminder: 'Send reminder',
          reminderSent: 'Reminder sent',
        },
        rowActions: {
          heading: 'Actions',
          menuButton: 'More options for response {responseNumber}',
          view: 'View',
          retry: "Couldn't load actions. Try again",
        },
        signatureCaptured: 'Signature captured.',
      },
      submissionSearchbarPlaceholder: 'Search by response ID',
      searchResponsesPlaceholder: 'Search responses...',
      filterMenu: {
        dateRange: 'By date range',
        columns: 'By column',
        filterApplied: 'Filter applied',
        filterPlaceholder: 'Contains...',
        clearFilter: 'Clear filter',
        clearAllFilters: 'Clear all filters',
      },
      views: {
        countUnavailable: 'Count unavailable',
        loadingCount: 'Loading response count',
        allResponses: 'All responses',
        saveAsNewView: 'Save as new view',
        saveView: 'Save view',
        viewLimitReached: 'You can only save up to {MAX_VIEWS} views.',
        viewName: 'View name',
        viewNamePlaceholder: 'e.g. Pending approvals',
        viewNameRequired: 'View name is required',
        viewNameMinLength: 'View name must be at least {MIN_LENGTH} characters',
        viewNameMaxLength: 'View name must be at most {MAX_LENGTH} characters',
        deleteView: 'Delete view {VIEW_NAME}',
        deleteViewTitle: 'Delete {VIEW_NAME}?',
        deleteViewDescription:
          'This view will be removed for everyone with access to the form. The responses themselves are not deleted.',
        deleteViewSuccess: 'Your view has been successfully deleted.',
        saveViewSuccess: 'Your view has been successfully saved.',
      },
      sortMenu: {
        column: 'By column',
        direction: 'Direction',
        responseNumber: 'Response #',
        ascending: 'Ascending',
        descending: 'Descending',
        sortUnavailable:
          'Sort is not available for more than {MAX_RESPONSES} responses. Narrow the date range to sort.',
      },
      toolbar: {
        filter: 'Filter',
        sort: 'Sort',
        columns: 'Columns',
        all: 'All',
      },
      downloadButton: {
        label: 'Download options',
        startDownload: 'Start download',
        next: 'Next',
        navigateAwayPrompt: {
          title: 'Stop downloading responses?',
          description:
            'You are currently downloading form responses. The download will be aborted if you leave this page.',
          confirmButtonText: 'Yes, leave this page',
        },
        progressModalContent:
          'All responses are being processed. Navigating away from this page will stop the download.',
        menuItem: {
          all: 'All',
          csv: 'Spreadsheet of responses (.csv)',
          attachments: 'Respondent-uploaded attachments',
          pdfs: 'PDF copies of responses (.pdf)',
        },
        toast: {
          storageFull:
            'Not enough storage space. Free up space or download a shorter date range.',
          startFailed: 'Failed to start download. Please try again later.',
          noResponses: 'No responses to download',
          partialSuccess:
            'Partial success. {successCount}/{expectedCount} {successCount, plural, =1 {response was} other {responses were}} decrypted. {errorCount} failed.',
          success:
            'Success. {successCount}/{expectedCount} {successCount, plural, =1 {response was} other {responses were}} decrypted.',
          canceled: 'Responses download has been canceled.',
        },
      },
      unlockedResponses: {
        noMatchingResponses: 'No responses match your search or filters.',
        recentOnly: 'Only showing the most recent {limit} responses',
        recentOnlyWithView:
          'Only applying filters and sorting to the most recent {limit} responses',
        showMore: 'Show more',
        scanCapped:
          'Showing the first {limit} of {matches} matching responses. Download a CSV to get all of them.',
      },
    },
    storageResponsesTab: {
      secretKeyVerification: {
        ctaText: 'Unlock responses',
        label: 'Enter or upload Secret Key',
      },
    },
  },
}
