
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { useEffect } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import DashboardLayout from "./layouts/DasboardLayout";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Settings from "./pages/Settings";
import Login from "./pages/login";

const theme = createTheme({
  palette: {
    primary: {
      main: "#2563EB",
      dark: "#1D4ED8",
      light: "#EFF6FF",
    },
    background: {
      default: "#F8FAFC",
    },
  },
  typography: {
    fontFamily: "Arial, sans-serif",
  },
});

function ProtectedRoute() {
  const isLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";

  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
}

function App() {

  useEffect(() => {
  const clearLogin = () => {
    sessionStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("username");
  };
  const navigation = performance.getEntriesByType(
    "navigation"
  )[0] as PerformanceNavigationTiming;

  // kalau halaman dibuka kembali lewat back/forward browser
  if (navigation?.type === "back_forward") {
    clearLogin();
    window.location.replace("/login");
  }

  // klalau halaman dipulihkan dari BFCache
  const handlePageShow = (event: PageTransitionEvent) => {
    if (event.persisted) {
      clearLogin();
      window.location.replace("/login");
    }
  };

  window.addEventListener("pageshow", handlePageShow);
  return () => {
    window.removeEventListener("pageshow", handlePageShow);
  };
}, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
