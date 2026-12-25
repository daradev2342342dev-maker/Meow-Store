import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { GlobalLoadingBar, PageSkeleton } from './components/Loading';

// Pages are code-split so the first paint is fast, and every navigation
// shows the shared page skeleton instead of a blank screen.
const page = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));

// Layouts
const MainLayout = page(() => import('./layouts/MainLayout'), 'MainLayout');
const UserLayout = page(() => import('./layouts/UserLayout'), 'UserLayout');
const AdminLayout = page(() => import('./layouts/AdminLayout'), 'AdminLayout');

const ApiViewPage = page(() => import('./pages/ApiViewPage'), 'ApiViewPage');

// Public Pages
const HomePage = page(() => import('./pages/HomePage'), 'HomePage');
const GamesPage = page(() => import('./pages/GamesPage'), 'GamesPage');
const GameDetailsPage = page(() => import('./pages/GameDetailsPage'), 'GameDetailsPage');
const PaymentPage = page(() => import('./pages/PaymentPage'), 'PaymentPage');
const PaymentResultPage = page(() => import('./pages/PaymentResultPage'), 'PaymentResultPage');
const LoginPage = page(() => import('./pages/LoginPage'), 'LoginPage');
const RegisterPage = page(() => import('./pages/RegisterPage'), 'RegisterPage');
const ForgotPasswordPage = page(() => import('./pages/ForgotPasswordPage'), 'ForgotPasswordPage');
const FAQPage = page(() => import('./pages/FAQPage'), 'FAQPage');
const ContactPage = page(() => import('./pages/ContactPage'), 'ContactPage');
const TermsPage = page(() => import('./pages/TermsPage'), 'TermsPage');
const PrivacyPage = page(() => import('./pages/PrivacyPage'), 'PrivacyPage');
const AboutPage = page(() => import('./pages/AboutPage'), 'AboutPage');
const NotFoundPage = page(() => import('./pages/NotFoundPage'), 'NotFoundPage');

// User Pages
const UserDashboardPage = page(() => import('./pages/user/UserDashboardPage'), 'UserDashboardPage');
const UserOrdersPage = page(() => import('./pages/user/UserOrdersPage'), 'UserOrdersPage');
const UserSavedAccountsPage = page(() => import('./pages/user/UserSavedAccountsPage'), 'UserSavedAccountsPage');
const UserNotificationsPage = page(() => import('./pages/user/UserNotificationsPage'), 'UserNotificationsPage');
const UserSecurityPage = page(() => import('./pages/user/UserSecurityPage'), 'UserSecurityPage');

// Admin Pages
const AdminLoginPage = page(() => import('./pages/admin/AdminLoginPage'), 'AdminLoginPage');
const AdminDashboardPage = page(() => import('./pages/admin/AdminDashboardPage'), 'AdminDashboardPage');
const AdminOrdersPage = page(() => import('./pages/admin/AdminOrdersPage'), 'AdminOrdersPage');
const AdminGamesPage = page(() => import('./pages/admin/AdminGamesPage'), 'AdminGamesPage');
const TopupFoxPage = page(() => import('./pages/admin/TopupFoxPage'), 'TopupFoxPage');
const AdminPackagesPage = page(() => import('./pages/admin/AdminPackagesPage'), 'AdminPackagesPage');
const AdminStockPage = page(() => import('./pages/admin/AdminStockPage'), 'AdminStockPage');
const AdminPaymentsPage = page(() => import('./pages/admin/AdminPaymentsPage'), 'AdminPaymentsPage');
const AdminCouponsPage = page(() => import('./pages/admin/AdminCouponsPage'), 'AdminCouponsPage');
const AdminTicketsPage = page(() => import('./pages/admin/AdminTicketsPage'), 'AdminTicketsPage');
const AdminUsersPage = page(() => import('./pages/admin/AdminUsersPage'), 'AdminUsersPage');
const AdminAuditPage = page(() => import('./pages/admin/AdminAuditPage'), 'AdminAuditPage');
const AdminSettingsPage = page(() => import('./pages/admin/AdminSettingsPage'), 'AdminSettingsPage');
const AdminBackupPage = page(() => import('./pages/admin/AdminBackupPage'), 'AdminBackupPage');
const AdminMediaPage = page(() => import('./pages/admin/AdminMediaPage'), 'AdminMediaPage');
const AdminSecurityPage = page(() => import('./pages/admin/AdminSecurityPage'), 'AdminSecurityPage');

export default function App() {
  return (
    <>
      <GlobalLoadingBar />
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/responses" element={<ApiViewPage />} />
          {/* 1. Public Storefront Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/game/:slug" element={<GameDetailsPage />} />
            <Route path="/payment/:orderId" element={<PaymentPage />} />
            <Route path="/payment/result" element={<PaymentResultPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/customer-login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />

            {/* 2. Customer Dashboard Routes */}
            <Route path="/user" element={<UserLayout />}>
              <Route path="dashboard" element={<UserDashboardPage />} />
              <Route path="orders" element={<UserOrdersPage />} />
              <Route path="accounts" element={<UserSavedAccountsPage />} />
              <Route path="notifications" element={<UserNotificationsPage />} />
              <Route path="security" element={<UserSecurityPage />} />
            </Route>
          </Route>

          {/* 3. Admin & Dashboard Login Routes */}
          <Route path="/login" element={<AdminLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* 4. Protected Admin Control Panel Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="games" element={<AdminGamesPage />} />
            <Route path="topupfox" element={<TopupFoxPage />} />
            <Route path="packages" element={<AdminPackagesPage />} />
            <Route path="stock" element={<AdminStockPage />} />
            <Route path="media" element={<AdminMediaPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="tickets" element={<AdminTicketsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="audit" element={<AdminAuditPage />} />
            <Route path="security" element={<AdminSecurityPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="backup" element={<AdminBackupPage />} />
          </Route>

          {/* 5. 404 Catch-All */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
