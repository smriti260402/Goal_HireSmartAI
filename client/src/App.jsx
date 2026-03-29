import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import CreateJob from './pages/CreateJob';
import ViewJob from './pages/ViewJob';
import UploadScore from './pages/UploadScore';
import { AuthProvider, useAuth } from './context/AuthContext';
import BackgroundAnimation from './components/BackgroundAnimation';
import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <BackgroundAnimation />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/create-job" element={<ProtectedRoute><CreateJob /></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute><UploadScore /></ProtectedRoute>} />
          <Route path="/job/:id" element={<ProtectedRoute><ViewJob /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
