# Specification

## Summary
**Goal:** Full rebuild of the Farmer EKYC application — both backend and all frontend pages — with correct ICP canister integration, stable storage, and a vivid earthy green/amber color theme.

**Planned changes:**

**Backend (`backend/main.mo`):**
- Rebuild from scratch with stable variables for all agent and application data persisting across canister upgrades
- Implement agent functions: `registerAgent`, `agentLogin` (fixed OTP `696900`, server-side only), `agentLoginWithPhone`, `createAgentByManager`, `getAgentById`, `listAllAgents`, `updateAgentStatus`
- Implement application functions: `submitFarmerApplication`, `getApplicationByAckNumber`, `listAllApplications`, `updateApplicationStatus`
- Implement manager OTP functions: `requestManagerOtp` (validates `sansubasu34@gmail.com`, fixed OTP `123456` server-side only, 5-minute expiry), `verifyManagerOtp` (returns session token, enforces single active session)
- OTP values and passwords must never be returned to the frontend in any displayable field

**Frontend — Auth & Routing:**
- Rebuild `frontend/src/lib/auth.ts` with sessionStorage-based session management for agent and manager sessions; include `hashPassword` and `generateAgentId` (AID prefix) utilities
- Rebuild `frontend/src/App.tsx` with all routes: `/` → `/agent-login`, agent-protected routes, manager-protected routes, session guards redirecting unauthenticated users

**Frontend — Hooks:**
- Rebuild `frontend/src/hooks/useQueries.ts` with all React Query hooks for agent list, application list, agent login (both methods), agent registration, create agent by manager, submit farmer application, get application by ack number, update agent/application status, manager OTP request and verification; all hooks unwrap `#ok`/`#err` variants

**Frontend — Pages (all rebuilt with earthy green/amber theme):**
- `AgentSignup.tsx`: registration form (Name, Mobile, Email, Password, Confirm Password); displays generated Agent ID and approval-pending message on success
- `AgentLogin.tsx`: two tabs — Agent ID + OTP and Phone + Password; Manager Login link visible; no OTP pre-fill or hints
- `AgentDashboard.tsx`: welcome banner with agent name and ID; navigation cards for Submit EKYC, Check Status, Logout
- `SubmitFarmerEKYC.tsx`: farmer form with all fields (Name, Mobile, Address, Aadhaar, PAN, Other Details) and file inputs (Identity Proof, Address Proof, Supporting Documents); navigates to Acknowledgment Screen on success
- `AcknowledgmentScreen.tsx`: displays 14-digit acknowledgment number, Copy button, return to dashboard button
- `CheckApplicationStatus.tsx`: acknowledgment number search; displays farmer name, submission date, colored status badge
- `ManagerLogin.tsx`: two-step OTP flow — email input (pre-filled `sansubasu34@gmail.com`) → OTP input; no OTP display or hints
- `ManagerDashboard.tsx`: four stats cards (Total Agents, Pending Agents, Total Applications, Pending Applications) from live queries; navigation cards for Agent Approval, Application Approval, Create Agent; Logout
- `AgentApproval.tsx`: table of all agents with Approve/Reject buttons; auto-refreshes on action; search/filter input
- `FarmerApplicationApproval.tsx`: table of all applications; expandable row detail view with all farmer fields, document names, Approve/Reject buttons; auto-refreshes on action
- `CreateAgentAccount.tsx`: form for manager to create agent; displays generated Agent ID with Copy button on success

**Frontend — Theme & Layout:**
- Rebuild `frontend/src/components/Layout.tsx` with sticky nav bar showing app name, user role badge, Logout button in earthy green
- Update `frontend/src/index.css` and `frontend/tailwind.config.js` with vivid OKLCH/HSL color tokens: deep forest green primary (`hsl(130, 45%, 28%)`), warm golden amber accent (`hsl(38, 92%, 48%)`)
- Apply palette consistently across all pages: green buttons/headers/cards/nav, amber accent buttons, status badges (amber=pending, green=approved, red=rejected)

**User-visible outcome:** A fully functional Farmer EKYC platform where field agents can register, log in, submit farmer KYC applications and check their status; managers can log in via OTP, approve/reject agents and applications, and create agent accounts — all with a visually rich earthy green and warm amber interface backed by a stable ICP canister.
