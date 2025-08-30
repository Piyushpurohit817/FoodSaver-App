import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/Authcontext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import HomePage from "./pages/Homepage";
import ShowDonationPage from "./pages/ShowDonationpage";
import LoginPage from "./pages/Loginpage";
import Cartpage from "./pages/Cartpage";
import Checkoutpage from "./pages/Checkoutpage";
import RegisterPage from "./pages/Registerpage";
import Profilepage from "./pages/Profilepage";
import Donatepage from "./pages/Donatepage";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/Login" element={<LoginPage />} />
          <Route path="/Register" element={<RegisterPage />} />
          <Route path="/Orders" element={<ShowDonationPage />} />
          <Route
            path="/Cart"
            element={
              <ProtectedRoute>
                <Cartpage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Profile"
            element={
              <ProtectedRoute>
                <Profilepage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Donate"
            element={
              <ProtectedRoute>
                <Donatepage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Checkout"
            element={
              <ProtectedRoute>
                <Checkoutpage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
