import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import {
  FileText,
  Sparkles,
  LayoutDashboard,
  Wand2,
  LogIn,
  LogOut,
  UserPlus
} from "lucide-react";

import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./context/authContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Analyzer from "./pages/Analyzer";
import ResumeBuilder from "./pages/ResumeBuilder";
import Dashboard from "./pages/Dashboard";
import AIRewriter from "./pages/AIRewriter";
import AuthPage from "./pages/AuthPage";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar no-print">
      <NavLink to="/" className="brand">
        <div className="brand-icon">
          <FileText size={22} />
        </div>
        <span>
          Resume<span className="brand-highlight">AI</span>
        </span>
      </NavLink>

      <nav className="nav-right">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-page-button ${isActive ? "active" : ""}`
          }
        >
          <Sparkles size={15} />
          ATS Analyzer
        </NavLink>

        {isAuthenticated && (
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-page-button ${isActive ? "active" : ""}`
            }
          >
            <LayoutDashboard size={15} />
            Dashboard
          </NavLink>
        )}

        <NavLink
          to="/builder"
          className={({ isActive }) =>
            `nav-page-button ${isActive ? "active" : ""}`
          }
        >
          <FileText size={15} />
          Builder
        </NavLink>

        <NavLink
          to="/rewriter"
          className={({ isActive }) =>
            `nav-page-button ${isActive ? "active" : ""}`
          }
        >
          <Wand2 size={15} />
          AI Rewriter
        </NavLink>

        {isAuthenticated ? (
          <div className="nav-user-group">
            <span className="nav-user-chip" title={user?.email}>
              {user?.name?.split(" ")[0] || "Account"}
            </span>
            <button
              type="button"
              className="nav-page-button"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        ) : (
          <div className="nav-user-group">
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `nav-page-button ${isActive ? "active" : ""}`
              }
            >
              <LogIn size={15} />
              Login
            </NavLink>
            <NavLink to="/register" className="nav-page-button primary-nav">
              <UserPlus size={15} />
              Sign Up
            </NavLink>
          </div>
        )}
      </nav>
    </header>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <Toaster position="bottom-right" />
          <Navbar />

          <Routes>
            <Route path="/" element={<Analyzer />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/builder"
              element={
                <ProtectedRoute>
                  <ResumeBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rewriter"
              element={
                <ProtectedRoute>
                  <AIRewriter />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
