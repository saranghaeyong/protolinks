import { useRouter } from './hooks/useRouter';
import { useTheme } from './hooks/useTheme';
import { Admin } from './pages/Admin';
import { Home } from './pages/Home';

export default function App() {
  const { path, navigate } = useRouter();
  const { theme, toggleTheme } = useTheme();

  if (path === '/admin' || path.startsWith('/admin/')) {
    return <Admin theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  return <Home theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
}
