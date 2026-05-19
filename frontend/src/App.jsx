import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import UploadPage from "./pages/UploadPage";
import DocumentDetails from "./pages/DocumentDetails";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

import Layout from "./components/Layout";

import {
  getToken
} from "./services/auth";


function ProtectedRoute({ children }) {

  const token = getToken();

  if (!token) {

    return <Navigate to="/login" />;
  }

  return children;
}


function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={<LoginPage />}
        />

        {/* SIGNUP */}
        <Route
          path="/signup"
          element={<SignupPage />}
        />

        {/* DASHBOARD */}
        <Route
          path="/"
          element={
            <ProtectedRoute>

              <Layout>
                <Dashboard />
              </Layout>

            </ProtectedRoute>
          }
        />

        {/* UPLOAD */}
        <Route
          path="/upload"
          element={
            <ProtectedRoute>

              <Layout>
                <UploadPage />
              </Layout>

            </ProtectedRoute>
          }
        />

        {/* DOCUMENT DETAILS */}
        <Route
          path="/document/:id"
          element={
            <ProtectedRoute>

              <Layout>
                <DocumentDetails />
              </Layout>

            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;