import { useEffect, useRef, type RefObject } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { LoginForm } from '../../components/auth/LoginForm/LoginForm';
import type { AuthMode } from '../../components/auth/LoginForm/types';
import { MoneyRain } from '../../components/landingPage/illustrations/MoneyRain/MoneyRain';
import { PiggyBankFrame } from '../../components/landingPage/illustrations/PiggyBankFrame/PiggyBankFrame';
import { Container } from '../../components/landingPage/layout/Container/Container';
import { Logo } from '../../components/landingPage/ui/Logo/Logo';
import { BUDGETS_HASH, LOGIN_HASH, REGISTER_HASH } from '../../hooks/useHashRoute';
import styles from './LoginPage.module.css';

interface LoginPageProps {
  mode: AuthMode;
}

export function LoginPage({ mode }: LoginPageProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const { login, register, isAuthenticated, isReady } = useAuth();

  useEffect(() => {
    if (isReady && isAuthenticated) {
      window.location.hash = BUDGETS_HASH;
    }
  }, [isAuthenticated, isReady]);

  return (
    <div className={styles.page}>
      <MoneyRain targetRef={slotRef as RefObject<HTMLElement>} />
      <Container className={styles.header}>
        <Logo />
      </Container>
      <main className={styles.main}>
        <PiggyBankFrame slotRef={slotRef}>
          <LoginForm
            mode={mode}
            onModeChange={(next) => {
              window.location.hash = next === 'register' ? REGISTER_HASH : LOGIN_HASH;
            }}
            onSubmit={async (values, submitMode) => {
              if (submitMode === 'register') {
                await register(values.name.trim(), values.email.trim(), values.password);
              } else {
                await login(values.email.trim(), values.password);
              }
              window.location.hash = BUDGETS_HASH;
            }}
          />
        </PiggyBankFrame>
      </main>
    </div>
  );
}
