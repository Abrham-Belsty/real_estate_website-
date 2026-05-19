import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ComparisonProvider } from './context/ComparisonContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Spinner from './components/common/Spinner';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

// Lazy-loaded pages
const Home = lazy(() => import('./pages/Home'));
const Search = lazy(() => import('./pages/Search'));
const PropertyDetail = lazy(() => import('./pages/PropertyDetail'));
const Compare = lazy(() => import('./pages/Compare'));
const MortgageCalculator = lazy(() => import('./pages/MortgageCalculator'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));
const SeekerProfile = lazy(() => import('./pages/seeker/Profile'));
const SavedProperties = lazy(() => import('./pages/seeker/SavedProperties'));
const SavedSearches = lazy(() => import('./pages/seeker/SavedSearches'));
const AgentDashboard = lazy(() => import('./pages/agent/Dashboard'));
const CreateListing = lazy(() => import('./pages/agent/CreateListing'));
const EditListing = lazy(() => import('./pages/agent/EditListing'));
const AgentProfile = lazy(() => import('./pages/agent/AgentProfile'));
const Pricing = lazy(() => import('./pages/Pricing'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminListings = lazy(() => import('./pages/admin/Listings'));
const AdminAgents = lazy(() => import('./pages/admin/Agents'));
const AdminRevenue = lazy(() => import('./pages/admin/Revenue'));
const PublicAgentProfile = lazy(() => import('./pages/PublicAgentProfile'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <AuthProvider>
      <ComparisonProvider>
        <div className="min-h-screen flex flex-col bg-navy">
          <ScrollToTop />
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>}>
              <Routes>
                {/* Public */}
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<Search />} />
                <Route path="/properties/:id" element={<PropertyDetail />} />
                <Route path="/compare" element={<Compare />} />
                <Route path="/mortgage-calculator" element={<MortgageCalculator />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/agents/:id" element={<PublicAgentProfile />} />

                {/* Auth */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email/:token" element={<VerifyEmail />} />

                {/* Payment */}
                <Route path="/payment/success" element={<ProtectedRoute roles={['agent']}><PaymentSuccess /></ProtectedRoute>} />

                {/* Seeker */}
                <Route path="/profile" element={<ProtectedRoute roles={['seeker']}><SeekerProfile /></ProtectedRoute>} />
                <Route path="/profile/saved" element={<ProtectedRoute roles={['seeker']}><SavedProperties /></ProtectedRoute>} />
                <Route path="/profile/saved-searches" element={<ProtectedRoute roles={['seeker']}><SavedSearches /></ProtectedRoute>} />

                {/* Agent */}
                <Route path="/agent/dashboard" element={<ProtectedRoute roles={['agent']}><AgentDashboard /></ProtectedRoute>} />
                <Route path="/agent/listings/new" element={<ProtectedRoute roles={['agent']}><CreateListing /></ProtectedRoute>} />
                <Route path="/agent/listings/:id/edit" element={<ProtectedRoute roles={['agent']}><EditListing /></ProtectedRoute>} />
                <Route path="/agent/profile" element={<ProtectedRoute roles={['agent']}><AgentProfile /></ProtectedRoute>} />

                {/* Admin */}
                <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/listings" element={<ProtectedRoute roles={['admin']}><AdminListings /></ProtectedRoute>} />
                <Route path="/admin/agents" element={<ProtectedRoute roles={['admin']}><AdminAgents /></ProtectedRoute>} />
                <Route path="/admin/revenue" element={<ProtectedRoute roles={['admin']}><AdminRevenue /></ProtectedRoute>} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </ComparisonProvider>
    </AuthProvider>
  );
}
