import type { FormEvent } from 'react'

export interface AccountLoginFormProps {
  title: string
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
      <h2 className="dshAccountTitle">{title}</h2>
      <p className="dshAccountIntro">{intro}</p>
      <label className="dshAccountField">
        <span>{usernameLabel}</span>
        <input
          autoComplete="username"
          value={username}
          disabled={blocked}
          onChange={event => { onUsername(event.target.value) }}
        />
      </label>
      <label className="dshAccountField">
        <span>{passwordLabel}</span>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={blocked}
          onChange={event => { onPassword(event.target.value) }}
        />
      </label>
      {error === null ? null : <p className="dshAccountError" role="alert">{error}</p>}
      <button className="dshAccountSubmit" type="submit" disabled={blocked || username.trim().length === 0 || password.length === 0}>
        {busy ? submittingLabel : submitLabel}
      </button>
    </form>
  )
}
