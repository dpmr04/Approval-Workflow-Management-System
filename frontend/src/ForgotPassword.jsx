
import { useState } from "react";
import axios from "axios";
import { ShieldCheck, Mail, Lock, KeyRound, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

const API_URL = "https://approval-workflow-management-system-owtv.onrender.com/api/auth";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await axios.post(`${API_URL}/forgot-password`, { email });

      setMessage("If your account exists, an OTP has been sent to your email.");
      setStep(2);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to send OTP. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/reset-password`, {
        email,
        otp,
        newPassword
      });

      alert(response.data.message);
      navigate("/login");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Password reset failed. Try again."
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
          <h2>Secure your account.</h2>
          <p>
            Reset your password securely and get back to managing
            your approval workflow.
          </p>
        </div>

        <span className="brand-footer">
          Approval Workflow Management System
        </span>
      </div>

      <div className="login-content">
        <div className="login-card">
          <span className="welcome-label">ACCOUNT RECOVERY</span>

          <h2>{step === 1 ? "Forgot password?" : "Reset your password"}</h2>

          <p className="login-subtitle">
            {step === 1
              ? "Enter your registered email to receive a reset OTP."
              : "Enter the OTP sent to your email and choose a new password."}
          </p>

          {step === 1 ? (
            <form onSubmit={handleSendOtp}>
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

              {message && <p className="login-error">{message}</p>}

              <button className="login-button" disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword}>
              <label>Registered Email</label>

              <div className="login-input">
                <Mail size={19} />
                <input type="email" value={email} disabled />
              </div>

              <label>6-Digit OTP</label>

              <div className="login-input">
                <KeyRound size={19} />
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  inputMode="numeric"
                  required
                />
              </div>

              <label>New Password</label>

              <div className="login-input">
                <Lock size={19} />
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              {message && <p className="login-error">{message}</p>}

              <button className="login-button" disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
                {!loading && <ArrowRight size={19} />}
              </button>

              <button
                type="button"
                className="password-toggle"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                  setNewPassword("");
                  setMessage("");
                }}
              >
                Request another OTP
              </button>
            </form>
          )}

          <p className="register-link">
            Remember your password? <Link to="/login">Back to Login</Link>
          </p>

          <p className="login-security">
            <ShieldCheck size={16} /> Secure account recovery
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
