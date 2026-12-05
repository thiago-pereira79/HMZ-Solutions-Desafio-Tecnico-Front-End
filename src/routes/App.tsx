import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LoginPage } from '../pages/LoginPage';
import { UsersPage } from '../pages/UsersPage';
export function App() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/usuarios"
        element={session ? <UsersPage /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to={session ? '/usuarios' : '/login'} replace />} />
    </Routes>
  );
}
