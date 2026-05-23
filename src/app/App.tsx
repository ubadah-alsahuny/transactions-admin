import { BrowserRouter, Routes, Route } from 'react-router-dom';

import AdminLayout from '@/layouts/AdminLayout';
import InstitutionRequestDetails from '@/pages/admin/InstitutionRequestDetails';
import Login from '@/pages/auth/Login';
import InstitutionDetails from '@/pages/admin/InstitutionDetails';
import Dashboard from '@/pages/admin/Dashboard/Dashboard';
import InstitutionRequests from '@/pages/admin/InstitutionRequests';
import Institutions from '@/pages/admin/Institutions';
import AccountPage from '@/pages/admin/Account/AccountPage';
import InstitutionRegistration from '@/pages/public/InstitutionRegistration';
import LandingPage from '@/pages/public/Landing';

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route
    path="/"
    element={<LandingPage />}
/>

                {/* Auth */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* Public Registration */}
                <Route
                    path="/register"
                    element={<InstitutionRegistration />}
                />

                {/* Admin */}
                <Route
                    path="/admin"
                    element={<AdminLayout />}
                >
                    {/* Dashboard */}
                    <Route
                        index
                        element={<Dashboard />}
                    />

                    {/* Institution Requests */}
                    <Route
                        path="institution-requests"
                        element={<InstitutionRequests />}
                    />

                    {/* Institution Request Details */}
                    <Route
                        path="institution-requests/:id"
                        element={<InstitutionRequestDetails />}
                    />

                    {/* Institutions Management */}
                    <Route
                        path="institutions"
                        element={<Institutions />}
                    />

                    {/* Institution Details */}
                    <Route
                        path="institutions/:id"
                        element={<InstitutionDetails />}
                    />

                    {/* Account */}
                    <Route
                        path="account"
                        element={<AccountPage />}
                    />
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default App;