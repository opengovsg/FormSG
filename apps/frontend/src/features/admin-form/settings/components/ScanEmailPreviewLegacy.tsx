import { Fragment } from 'react'

type LegacyEmailProps = {
  confirmation: boolean
  formTitle: string
  body: string
  responseId: string
  timestamp: string
  includeSummary: boolean
}

// These two older send paths use plain EJS emails with the mail client's
// default typography. The isolated preview document preserves that styling.
export function ScanEmailPreviewLegacy({
  confirmation,
  formTitle,
  body,
  responseId,
  timestamp,
  includeSummary,
}: LegacyEmailProps) {
  const details = confirmation
    ? [
        ['Form Title', formTitle],
        ['Form Link', 'https://form.gov.sg/example'],
        ['Response ID', responseId],
        ['Time Submitted', timestamp],
      ]
    : [
        ['Response ID', responseId],
        ['Timestamp', timestamp],
      ]
  const summary = (
    <table
      width={confirmation ? undefined : '100%'}
      cellPadding={confirmation ? 4 : 5}
      style={{
        borderCollapse: 'collapse',
        fontSize: confirmation ? 14 : undefined,
      }}
    >
      <tbody>
        {[...details, ['Example question', 'Example answer']].map(
          ([label, value]) => (
            <tr key={label} style={{ borderTop: '1px solid #eee' }}>
              <td width={confirmation ? '50%' : '40%'}>
                <strong>{label}</strong>
              </td>
              <td>{label === 'Form Link' ? <u>{value}</u> : value}</td>
            </tr>
          ),
        )}
      </tbody>
    </table>
  )

  if (confirmation) {
    return (
      <html lang="en">
        <body>
          Response ID: {responseId}
          <hr style={{ margin: '20px 0' }} />
          {body.split('\n').map((line, index) => (
            <Fragment key={index}>
              {line}
              <br />
            </Fragment>
          ))}
          {includeSummary && (
            <>
              <br />
              <br />
              ---
              <br />
              <br />
              A summary of your response is shown below. A PDF summary is also
              attached for your convenience.
              <br />
              <br />
              {summary}
            </>
          )}
        </body>
      </html>
    )
  }

  return (
    <html lang="en">
      <body>
        <p>Hello there,</p>
        <p>
          A &quot;{formTitle}&quot; form was submitted on {timestamp}.
        </p>
        <br />
        <br />
        <br />
        {summary}
        <br />
        <br />
        <br />
        <p>The FormSG Support Team</p>
      </body>
    </html>
  )
}
