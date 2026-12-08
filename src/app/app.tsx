import { AuthProvider } from '../auth/AuthContext';
import { useHashRoute, type AppRoute } from '../hooks/useHashRoute';
import { BudgetsPage } from '../pages/BudgetsPage/BudgetsPage';
import { LandingPage } from '../pages/LandingPage/LandingPage';
import { LoginPage } from '../pages/LoginPage/LoginPage';

export function App() {
  const route = useHashRoute();
  return (
    <AuthProvider>
      <AppRoutes route={route} />
    </AuthProvider>
  );
}

function AppRoutes({ route }: { route: AppRoute }) {
  if (route === 'login' || route === 'register') return <LoginPage mode={route} />;
  if (route === 'budgets') return <BudgetsPage />;
  return <LandingPage />;
}
