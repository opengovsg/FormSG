// Config reads these on import. They differ so that a test can tell which bucket was used.
process.env.GUARDDUTY_QUARANTINE_S3_BUCKET = 'local-guardduty-quarantine-bucket'
process.env.GUARDDUTY_CLEAN_S3_BUCKET = 'local-guardduty-clean-bucket'
