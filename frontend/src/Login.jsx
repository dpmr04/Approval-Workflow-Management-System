
import { useState } from "react";
import axios from "axios";
import { ShieldCheck, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        "https://approval-workflow-management-system-owtv.onrender.com/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", response.data.user.role);

      if (response.data.user.role === "CREATOR") {
        navigate("/creator-dashboard");
      } else {
        navigate("/approver-dashboard");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="brand-logo">
          <ShieldCheck size={30} />
        </div>
        <h1>ApprovalFlow</h1>
        <p>Smarter approvals. Better workflow.</p>

        <div className="brand-message">
          <h2>Manage every approval in one place.</h2>
          <p>
            Create requests, track progress and make approval
            decisions with a simple workflow.
          </p>
        </div>
        <span className="brand-footer">Approval Workflow Management System</span>
      </div>

      <div className="login-content">
        <div className="login-card">
          <span className="welcome-label">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="login-subtitle">
            Enter your details to access your workspace.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <div className="login-input">
              <Mail size={19} />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>
            <div className="login-input">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="forgot-password-link">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            {message && <p className="login-error">{message}</p>}

            <button className="login-button" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="register-link">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>

          <p className="login-security">
            <ShieldCheck size={16} /> Secure access to your workspace
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
