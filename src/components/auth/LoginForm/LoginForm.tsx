import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { loginContent } from './data';
import type { AuthMode, LoginFormErrors, LoginFormValues } from './types';
import { hasErrors, validateLoginForm } from '../../../utils/validation';
import clsx from 'clsx';
import { Button } from '../../landingPage/ui/Button/Button';
import { TextField } from '../../landingPage/ui/TextField/TextField';
import styles from './LoginForm.module.css';

const emptyValues: LoginFormValues = { name: '', email: '', password: '' };

interface LoginFormProps {
  mode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  /** Called with the values once they pass validation. Reject to show the error on the form. */
  onSubmit?: (values: LoginFormValues, mode: AuthMode) => Promise<void> | void;
}

export function LoginForm({ mode: modeProp, onModeChange, onSubmit }: LoginFormProps) {
  const [uncontrolledMode, setUncontrolledMode] = useState<AuthMode>('login');
  const mode = modeProp ?? uncontrolledMode;
  const [values, setValues] = useState<LoginFormValues>(emptyValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('');
  const [statusTone, setStatusTone] = useState<'ok' | 'error'>('ok');
  const [pending, setPending] = useState(false);
  const copy = loginContent[mode];

  const switchMode = () => {
    const next: AuthMode = mode === 'login' ? 'register' : 'login';
    setErrors({});
    setStatus('');
    if (modeProp === undefined) setUncontrolledMode(next);
    onModeChange?.(next);
  };

  const handleChange = (field: keyof LoginFormValues) => (event: ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateLoginForm(values, mode);
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setStatus('');
      return;
    }

    setPending(true);
    setStatusTone('ok');
    setStatus(copy.pendingLabel);
    try {
      await onSubmit?.(values, mode);
    } catch (error) {
      setStatusTone('error');
      setStatus(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>
      </div>

      {mode === 'register' && (
        <TextField
          id="login-name"
          label="Username"
          type="text"
          autoComplete="username"
          placeholder="john_doe"
          value={values.name}
          error={errors.name}
          onChange={handleChange('name')}
        />
      )}
      <TextField
        id="login-email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={values.email}
        error={errors.email}
        onChange={handleChange('email')}
      />
      <TextField
        id="login-password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
        placeholder="At least 8 characters"
        value={values.password}
        error={errors.password}
        onChange={handleChange('password')}
        trailingAction={{
          label: showPassword ? 'Hide' : 'Show',
          ariaLabel: showPassword ? 'Hide password' : 'Show password',
          onClick: () => setShowPassword((visible) => !visible),
        }}
      />

      {mode === 'login' && (
        <div className={styles.forgotRow}>
          <button type="button" className={styles.linkButton}>
            {loginContent.forgotPasswordLabel}
          </button>
        </div>
      )}

      <Button type="submit" className={styles.submit} disabled={pending}>
        {pending ? copy.pendingLabel : copy.submitLabel}
      </Button>

      <p className={clsx(styles.status, statusTone === 'error' && styles.statusError)} role="status">
        {status}
      </p>
      <p className={styles.signUp}>
        {mode === 'login' ? loginContent.signUpPrompt : loginContent.loginPrompt}{' '}
        <button type="button" className={styles.linkButton} onClick={switchMode}>
          {mode === 'login' ? loginContent.signUpLabel : loginContent.loginLabel}
        </button>
      </p>
    </form>
  );
}
