import { Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Transactions from "./pages/Transactions";
import { useAuth } from "./context/AuthContext";
import ErrorBoundary from "./components/ErrorBoundry";

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="center">Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
};

export default function AppRouter() {
  return (
    <Routes>
      <Route
        path="/register"
        element={
          <ErrorBoundary>
            <Register />
          </ErrorBoundary>
        }
      />
      <Route
        path="/login"
        element={
          <ErrorBoundary>
            <Login />
          </ErrorBoundary>
        }
      />
      <Route
        path="/transactions"
        element={
          <PrivateRoute>
            <ErrorBoundary>
              <Transactions />
            </ErrorBoundary>
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to="/transactions" replace />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
