
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  FileText,
  Plus,
  RefreshCw,
  LogOut,
  Clock,
  CheckCircle,
  XCircle,
  Send
} from "lucide-react";
import "./CreatorDashboard.css";
  const API_URL = import.meta.env.VITE_API_URL;

function CreatorDashboard() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const fetchRequests = async () => {
    setLoading(true);

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/requests/my`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setRequests(response.data.requests || []);
      setMessage("");
    } catch (error) {
      setMessage("Unable to fetch requests. Please log in again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchRequests();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      await axios.post(
        `${API_URL}/api/requests`,
        { title, description },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage("Request created successfully!");
      setTitle("");
      setDescription("");
      await fetchRequests();
    } catch (error) {
      console.log("Fetch Requests Error:", error.response?.data || error.message);

  setMessage(
    error.response?.data?.message ||
    `Request failed: ${error.response?.status || error.message}`
  );

    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const pending = requests.filter(
    (r) => r.status === "PENDING"
  ).length;

  const approved = requests.filter(
    (r) => r.status === "APPROVED"
  ).length;

  const rejected = requests.filter(
    (r) => r.status === "REJECTED"
  ).length;

  const getStatusIcon = (status) => {
    if (status === "APPROVED") return <CheckCircle size={16} />;
    if (status === "REJECTED") return <XCircle size={16} />;
    return <Clock size={16} />;
  };

  return (
    <div className="creator-layout">

      <aside className="creator-sidebar">
        <div className="creator-brand">
          <ShieldCheck size={29} />
          <span>ApprovalFlow</span>
        </div>

        <p className="creator-menu-label">WORKSPACE</p>

        <div className="creator-menu active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>
        <div
        className="creator-menu" onClick={() => document.getElementById("my-requests")?.scrollIntoView({ 
          behavior: "smooth"
        })
      }
      style={{ cursor: "pointer" }}><FileText size={19} />
      My Requests
      </div>

        <button
          className="creator-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="creator-main">

        <header className="creator-header">
          <div>
            <h1>Creator Dashboard</h1>
            <p>Create and track your approval requests.</p>
          </div>

          <button
            className="creator-refresh"
            onClick={fetchRequests}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        <section className="creator-stats">

          <div className="creator-stat-card">
            <div className="stat-icon pending-icon">
              <Clock size={23} />
            </div>
            <p>Pending Requests</p>
            <h2>{pending}</h2>
          </div>

          <div className="creator-stat-card">
            <div className="stat-icon approved-icon">
              <CheckCircle size={23} />
            </div>
            <p>Approved Requests</p>
            <h2>{approved}</h2>
          </div>

          <div className="creator-stat-card">
            <div className="stat-icon rejected-icon">
              <XCircle size={23} />
            </div>
            <p>Rejected Requests</p>
            <h2>{rejected}</h2>
          </div>

        </section>

        <section className="creator-form-card">
          <div className="creator-section-heading">
            <div>
              <h2>Create New Request</h2>
              <p>Enter the details of your approval request.</p>
            </div>
            <Plus size={24} />
          </div>

          <form onSubmit={handleCreateRequest}>
            <label>Request Title</label>

            <input
              type="text"
              placeholder="Enter request title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label>Request Description</label>

            <textarea
              placeholder="Explain why you need approval..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
              required
            />

            <button
              type="submit"
              className="creator-submit"
              disabled={submitting}
            >
              <Send size={17} />
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </form>

          {message && (
            <p className="creator-message">{message}</p>
          )}
        </section>
        <section 
        className="creator-requests-card"id="my-requests">
          <div className="creator-section-heading">
            <div>
              <h2>My Requests</h2>
              <p>Track the status of your submitted requests.</p>
            </div>
            <FileText size={24} />
          </div>

          {loading ? (
            <p className="creator-empty">Loading requests...</p>
          ) : requests.length === 0 ? (
            <div className="creator-empty">
              <FileText size={35} />
              <h3>No requests yet</h3>
              <p>Create your first approval request above.</p>
            </div>
          ) : (
            <div className="creator-request-list">
              {requests.map((request) => (
                <div
                  className="creator-request-item"
                  key={request._id}
                >
                  <div className="creator-request-info">
                    <h3>{request.title}</h3>
                    <p>{request.description}</p>
                  </div>

                  <span
                    className={`creator-status ${request.status.toLowerCase()}`}
                  >
                    {getStatusIcon(request.status)}
                    {request.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default CreatorDashboard;
