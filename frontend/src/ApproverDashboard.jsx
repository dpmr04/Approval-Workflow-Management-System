
import { useState, useEffect } from "react";
import axios from "axios";
import {
  ShieldCheck,
  LayoutDashboard,
  ClipboardList,
  CheckCircle,
  XCircle,
  Clock,
  LogOut,
  RefreshCw
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
function ApproverDashboard() {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}/api/requests/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setRequests(response.data.requests);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load requests"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (requestId, status) => {
    try {
      await axios.patch(
        `${API_URL}/api/requests/${requestId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(`Request ${status.toLowerCase()} successfully!`);
      fetchRequests();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update request"
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          <ShieldCheck size={28} />
          <span>ApprovalFlow</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <div className="sidebar-link active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="sidebar-link"
  onClick={() =>
    document.getElementById("pending-requests")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    })
  }
  style={{ cursor: "pointer" }}
>
  <ClipboardList size={19} />
  Pending Requests
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Approver Dashboard</h1>
            <p>Review and manage approval requests.</p>
          </div>

          <button className="refresh-button" onClick={fetchRequests}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        <section className="dashboard-stats">
          <div className="stat-card">
            <Clock size={25} />
            <p>Pending Requests</p>
            <h2>{requests.length}</h2>
          </div>
        </section>

        {message && <p className="dashboard-message">{message}</p>}

        <section className="requests-section" id="pending-requests">
          <div className="section-heading">
            <div>
              <h2>Pending Approvals</h2>
              <p>Requests waiting for your decision.</p>
            </div>
          </div>

          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length === 0 ? (
            <div className="empty-state">
              <CheckCircle size={38} />
              <h3>All caught up!</h3>
              <p>There are no pending requests right now.</p>
            </div>
          ) : (
            <div className="request-list">
              {requests.map((request) => (
                <div className="approval-card" key={request._id}>
                  <div className="approval-card-top">
                    <div>
                      <h3>{request.title}</h3>
                      <span className="status-pending">PENDING</span>
                    </div>
                    <ClipboardList size={24} />
                  </div>

                  <p className="request-description">
                    {request.description}
                  </p>

                  <div className="creator-info">
                    <strong>Created by:</strong>{" "}
                    {request.createdBy?.name || "Unknown"}
                    <br />
                    <strong>Email:</strong>{" "}
                    {request.createdBy?.email || "Unavailable"}
                  </div>

                  <div className="approval-actions">
                    <button
                      className="approve-button"
                      onClick={() => updateStatus(request._id, "APPROVED")}
                    >
                      <CheckCircle size={17} />
                      Approve
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => updateStatus(request._id, "REJECTED")}
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ApproverDashboard;
