
import { useState } from "react";
import axios from "axios";
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserRoundPlus
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CREATOR");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await axios.post(
        "https://approval-workflow-management-system-owtv.onrender.com/api/auth/register",
        { name, email, password, role }
      );

      setMessage("Registration successful! Please login.");

      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration failed."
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
          <h2>Join your approval workspace.</h2>
          <p>
            Create an account to submit requests,
            manage approvals and track progress.
          </p>
        </div>

        <span className="brand-footer">
          Approval Workflow Management System
        </span>
      </div>

      <div className="login-content">
        <div className="login-card">
          <span className="welcome-label">GET STARTED</span>

          <h2>Create your account</h2>

          <p className="login-subtitle">
            Enter your details to join the workspace.
          </p>

          <form onSubmit={handleRegister}>
            <label>Full Name</label>
            <div className="login-input">
              <User size={19} />
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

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
                placeholder="Create a password"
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

            <label>Account Role</label>
            <div className="login-input">
              <UserRoundPlus size={19} />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  color: "#263653"
                }}
              >
                <option value="CREATOR">Creator</option>
                <option value="APPROVER">Approver</option>
              </select>
            </div>

            {message && <p className="login-error">{message}</p>}

            <button className="login-button" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="register-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
