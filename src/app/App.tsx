import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import AdminLayout from '@/layouts/AdminLayout';
import InstitutionRequestDetails from '@/pages/admin/InstitutionRequestDetails';
import Login from '@/pages/auth/Login';
import InstitutionDetails from '@/pages/admin/InstitutionDetails';
import Dashboard from '@/pages/admin/Dashboard/Dashboard';
import InstitutionRequests from '@/pages/admin/InstitutionRequests';
import Institutions from '@/pages/admin/Institutions';
import UnemployedEmployees from '@/pages/admin/UnemployedEmployees';
import AccountPage from '@/pages/admin/Account/AccountPage';
import TransactionRequestHistoryPage from '@/pages/admin/TransactionRequestHistory/TransactionRequestHistoryPage';
import BlockchainVerificationPage from '@/pages/admin/BlockchainVerification/BlockchainVerificationPage';
import InstitutionRegistration from '@/pages/public/InstitutionRegistration';
import LandingPage from '@/pages/public/Landing';

function App() {
    return (
        <BrowserRouter>
            <ToastContainer 
                position="top-center"
                autoClose={1500}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={true}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
                limit={3}
            />
            
            <Routes>
                <Route path="/" element={<LandingPage />} />

                {/* Auth */}
                <Route path="/login" element={<Login />} />

                {/* Public Registration */}
                <Route path="/register" element={<InstitutionRegistration />} />

                {/* Admin */}
                <Route path="/admin" element={<AdminLayout />}>
                    {/* Dashboard */}
                    <Route index element={<Dashboard />} />

                    {/* Institution Requests */}
                    <Route path="institution-requests" element={<InstitutionRequests />} />

                    {/* Institution Request Details */}
                    <Route path="institution-requests/:id" element={<InstitutionRequestDetails />} />

                    {/* Institutions Management */}
                    <Route path="institutions" element={<Institutions />} />

                    {/* Institution Details */}
                    <Route path="institutions/:id" element={<InstitutionDetails />} />

                    {/* Unemployed Employees */}
                    <Route path="unemployed-employees" element={<UnemployedEmployees />} />

                    {/* Account */}
                    <Route path="account" element={<AccountPage />} />

                    {/* Transaction Request History */}
                    <Route path="transaction-history" element={<TransactionRequestHistoryPage />} />

                    {/* Blockchain Verification */}
                    <Route
                        path="transaction-history/:requestId/verification"
                        element={<BlockchainVerificationPage />}
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
