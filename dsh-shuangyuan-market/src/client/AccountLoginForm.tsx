import type { FormEvent } from 'react'
import { Button, Input } from '@deepseek-ai/dsh-client-ui-primitives'

export interface AccountLoginFormProps {
  title?: string
  intro: string
  usernameLabel: string
  passwordLabel: string
  submitLabel: string
  submittingLabel: string
  username: string
  password: string
  error: string | null
  busy: boolean
  disabled?: boolean
  autoFocus?: boolean
  onUsername: (value: string) => void
  onPassword: (value: string) => void
  onSubmit: () => void
}

export function AccountLoginForm({
  title,
  intro,
  usernameLabel,
  passwordLabel,
  submitLabel,
  submittingLabel,
  username,
  password,
  error,
  busy,
  disabled = false,
  autoFocus = false,
  onUsername,
  onPassword,
  onSubmit,
}: AccountLoginFormProps) {
  const blocked = busy || disabled
  return (
    <form
      className="dshAccountForm"
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      {title === undefined ? null : <h2 className="dshAccountTitle">{title}</h2>}
      <p className="dshAccountIntro">{intro}</p>
      <label className="dshAccountField">
        <span>{usernameLabel}</span>
        <Input
          autoComplete="username"
          autoFocus={autoFocus}
          value={username}
          disabled={blocked}
          aria-label={usernameLabel}
          onChange={event => { onUsername(event.currentTarget.value) }}
        />
      </label>
      <label className="dshAccountField">
        <span>{passwordLabel}</span>
        <Input
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={blocked}
          aria-label={passwordLabel}
          onChange={event => { onPassword(event.currentTarget.value) }}
        />
      </label>
      {error === null ? null : <p className="dshAccountError" role="alert">{error}</p>}
      <div className="dshAccountActions">
        <Button
          type="submit"
          variant="primary"
          disabled={blocked || username.trim().length === 0 || password.length === 0}
        >
          {busy ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  )
}
