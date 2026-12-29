import { useTranslation } from 'react-i18next'

export const Testimonial = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.quote',
  })
  return (
    <figure className="v6b-panel v6b-quote">
      <svg
        width="72"
        viewBox="0 0 64 48"
        aria-hidden="true"
        fill="currentColor"
      >
        <path d="M0 48V28Q0 4 28 0V12Q15 14 15 24H28V48ZM36 48V28Q36 4 64 0V12Q51 14 51 24H64V48Z" />
      </svg>
      <blockquote data-display="quote">{t('text')}</blockquote>
      <figcaption>
        <strong>{t('name')}</strong>
        <br />
        {t('role')}
      </figcaption>
    </figure>
  )
}
