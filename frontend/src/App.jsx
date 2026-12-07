
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Login from "./Login";

function App() {
  return (
    <BrowserRouter>
      <div>
        <h1>Approval Workflow Management System</h1>

        <nav>
          <Link to="/login">Login</Link>
        </nav>

        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
