
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./Login";
import Register from "./Register";
import CreatorDashboard from "./CreatorDashboard";
import ApproverDashboard from "./ApproverDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/creator-dashboard"
          element={<CreatorDashboard />}
        />

        <Route
          path="/approver-dashboard"
          element={<ApproverDashboard />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
