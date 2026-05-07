import { AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthContext } from "./app/auth";
import ProtectedRoute from "./app/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";

const DEMO_EMAIL = "demo@aquasentinel.com";
const DEMO_PASS = "demo123";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const auth = useMemo(
    () => ({
      isAuthed,
      userEmail,
      login: (email: string, password: string) => {
        const ok = email === DEMO_EMAIL && password === DEMO_PASS;
        if (ok) {
          setIsAuthed(true);
          setUserEmail(email);
        }
        return ok;
      },
      logout: () => {
        setIsAuthed(false);
        setUserEmail(null);
      },
    }),
    [isAuthed, userEmail],
  );

  return (
    <AuthContext.Provider value={auth}>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

