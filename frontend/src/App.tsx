import React from 'react';
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  redirect,
  Outlet,
} from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import AgentLogin from './pages/AgentLogin';
import AgentSignup from './pages/AgentSignup';
import AgentDashboard from './pages/AgentDashboard';
import SubmitFarmerEKYC from './pages/SubmitFarmerEKYC';
import AcknowledgmentScreen from './pages/AcknowledgmentScreen';
import CheckApplicationStatus from './pages/CheckApplicationStatus';
import ManagerLogin from './pages/ManagerLogin';
import ManagerDashboard from './pages/ManagerDashboard';
import AgentApproval from './pages/AgentApproval';
import FarmerApplicationApproval from './pages/FarmerApplicationApproval';
import CreateAgentAccount from './pages/CreateAgentAccount';
import { getAgentSession, getManagerSession } from './lib/auth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

// Root route with Layout wrapper
const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

// Index route - redirect to agent login
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/agent-login' });
  },
  component: () => null,
});

// Agent routes
const agentLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/agent-login',
  component: AgentLogin,
});

const agentSignupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/agent-signup',
  component: AgentSignup,
});

const agentDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/agent-dashboard',
  beforeLoad: () => {
    if (!getAgentSession()) {
      throw redirect({ to: '/agent-login' });
    }
  },
  component: AgentDashboard,
});

const submitEkycRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/submit-ekyc',
  beforeLoad: () => {
    if (!getAgentSession()) {
      throw redirect({ to: '/agent-login' });
    }
  },
  component: SubmitFarmerEKYC,
});

const acknowledgmentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/acknowledgment',
  beforeLoad: () => {
    if (!getAgentSession()) {
      throw redirect({ to: '/agent-login' });
    }
  },
  component: AcknowledgmentScreen,
});

const checkStatusRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/check-status',
  beforeLoad: () => {
    if (!getAgentSession()) {
      throw redirect({ to: '/agent-login' });
    }
  },
  component: CheckApplicationStatus,
});

// Manager routes
const managerLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/manager-login',
  component: ManagerLogin,
});

const managerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/manager-dashboard',
  beforeLoad: () => {
    if (!getManagerSession()) {
      throw redirect({ to: '/manager-login' });
    }
  },
  component: ManagerDashboard,
});

const agentApprovalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/agent-approval',
  beforeLoad: () => {
    if (!getManagerSession()) {
      throw redirect({ to: '/manager-login' });
    }
  },
  component: AgentApproval,
});

const applicationApprovalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/application-approval',
  beforeLoad: () => {
    if (!getManagerSession()) {
      throw redirect({ to: '/manager-login' });
    }
  },
  component: FarmerApplicationApproval,
});

const createAgentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/create-agent',
  beforeLoad: () => {
    if (!getManagerSession()) {
      throw redirect({ to: '/manager-login' });
    }
  },
  component: CreateAgentAccount,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  agentLoginRoute,
  agentSignupRoute,
  agentDashboardRoute,
  submitEkycRoute,
  acknowledgmentRoute,
  checkStatusRoute,
  managerLoginRoute,
  managerDashboardRoute,
  agentApprovalRoute,
  applicationApprovalRoute,
  createAgentRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
