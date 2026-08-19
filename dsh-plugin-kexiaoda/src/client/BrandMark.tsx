import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'

export type BrandMarkProps = PropsRuntime<'sidebar.footer.action'>
  & PropsLocale<'kexiaoda'>

/** Product mascot used by the read-only sidebar footer mark. */
function BrandLogo() {
  return (
    <svg
      className="kexiaodaBrandLogo"
      viewBox="0 0 50 50"
      aria-hidden="true"
    >
      <path
        className="kexiaodaBrandLogo-face"
        d="M14 8C9.58172 8 6 11.5817 6 16V28C6 32.4183 9.58172 36 14 36H21.2L24.4 40.4C24.9 41.1 25.95 41.1 26.45 40.4L29.65 36H36C40.4183 36 44 32.4183 44 28V16C44 11.5817 40.4183 8 36 8H14Z"
      />
      <circle className="kexiaodaBrandLogo-eyeLeft" cx="22.5" cy="19.5" r="3.5" />
      <circle className="kexiaodaBrandLogo-eyeRight" cx="31.5" cy="19.5" r="3.5" />
      <path
        className="kexiaodaBrandLogo-face"
        d="M8 41C11.5 45.4 18.4 48 25 48C31.6 48 38.5 45.4 42 41C37.2 44.2 31.4 45.6 25 45.2C18.6 45.6 12.8 44.2 8 41Z"
      />
      <path
        className="kexiaodaBrandLogo-sparkle"
        d="M39 7L40.6 11.4L45 13L40.6 14.6L39 19L37.4 14.6L33 13L37.4 11.4L39 7Z"
      />
    </svg>
  )
}

/** Read-only product logo in the official sidebar footer. */
export function BrandMark({ wide, t }: BrandMarkProps) {
  return (
    <span
      className="kexiaodaBrandMark"
      data-wide={wide ? 'true' : 'false'}
      aria-label={t('productName')}
    >
      <BrandLogo />
    </span>
  )
}
