# SmartPay Codebase Guide for AI Agents

## Project Architecture Overview

**SmartPay** is a full-stack digital payment platform (Paytm-inspired) with **React Native mobile frontend** and **Node.js + Express backend**. The architecture follows a monorepo structure with clear separation of concerns.

### Directory Structure
- **`backend/`** - Node.js/Express API server (port 3000)
- **`mobile/`** - React Native (Expo) client app
- **`shared/`** - (Currently empty) Reserved for shared utilities/types
- **Root docs** - Extensive markdown documentation for features and fixes

### Key Integration Point
Mobile connects to backend via HTTP API. Default base URL: `http://192.168.31.238:3000/api` (configurable in [mobile/src/config.ts](mobile/src/config.ts))

---

## Backend Architecture

### Tech Stack
- **Framework**: Express.js (TypeScript)
- **Database**: MySQL with `mysql2/promise` pool
- **Security**: bcryptjs, JWT tokens, TPIN verification
- **External Services**: Twilio (SMS), Payment gateways

### API Routes Organization
Located in [backend/src/routes/](backend/src/routes/):
- **`authRoutes.ts`** - User/Admin registration, login, TPIN management
- **`paymentRoutes.ts`** - Send money, card payments, UPI transfers
- **`billRoutes.ts`** - Recharges (mobile, DTH, electricity, FASTag)
- **`dashboardRoutes.ts`** - User stats, transaction history, analytics
- **`adminRoutes.ts`** - Admin dashboard, user management, security settings
- **`userRoutes.ts`** - Profile management, KYC, contacts
- **`gatewayRoutes.ts`** - Payment gateway integration endpoints

### Database Connection
[backend/src/config/db.ts](backend/src/config/db.ts) exports a MySQL connection pool using environment variables: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`. All controllers access database through `pool.query()` with typed results via `RowDataPacket[]`.

### Request/Response Pattern
Controllers in [backend/src/controllers/](backend/src/controllers/) follow consistent patterns:
```typescript
// Validation → Database Query → Error Handling → JSON Response
// All responses include: { success: boolean, message: string, data?: any, error?: string }
```

### Authentication Flow
1. User registers with email, phone, password, UPI ID (VPA)
2. Password hashed with bcryptjs during registration
3. Login returns JWT token (stored in mobile's AsyncStorage)
4. Subsequent requests include token in Authorization header
5. TPIN (4-digit Transaction PIN) required for money transfers

---

## Mobile App Architecture

### Tech Stack
- **Framework**: React Native (Expo)
- **Navigation**: React Navigation (bottom tabs + native stacks)
- **State Management**: React Context API (ThemeContext)
- **HTTP Client**: Axios with API_BASE_URL from [mobile/src/config.ts](mobile/src/config.ts)
- **UI Components**: lucide-react-native icons, native-stack navigation

### Project Structure
- **[mobile/src/screens/](mobile/src/screens/)** - Screen components (WelcomeScreen, LoginScreen, HomeScreen, etc.)
- **[mobile/src/navigation/](mobile/src/navigation/)** - Navigation config (AppNavigator, stacks)
- **[mobile/src/components/](mobile/src/components/)** - Reusable UI components
- **[mobile/src/context/](mobile/src/context/)** - Context providers (ThemeContext for dark/light mode)
- **[mobile/App.tsx](mobile/App.tsx)** - Entry point with ThemeProvider wrapper

### Theme System
Dark theme design with context-based colors. Modify via [mobile/src/context/ThemeContext.tsx](mobile/src/context/ThemeContext.tsx). All screens access via `useTheme()` hook to get `colors` and `isDark`.

### Key Flow: Login to Home
1. **WelcomeScreen** - Intro buttons (Login/Register)
2. **LoginScreen** - POST to `/api/auth/login` or `/api/auth/admin/login`
3. **HomeScreen** - Displays user wallet, recent transactions, action cards
4. Token stored in AsyncStorage for persistence
5. Pull-to-refresh and auto-refresh on focus implemented

---

## Common Workflows

### Start Development
**Backend:**
```bash
cd backend
npm install
# Edit .env with DB credentials
npm run dev  # Runs on http://0.0.0.0:3000
```

**Mobile:**
```bash
cd mobile
npm install
npm start  # Expo CLI prompts for platform (web/android/ios)
```

### Database Operations
```bash
npm run db:reset    # Full reset (via resetDB.ts)
npm run db:seed     # Seed sample data
npm run db:check    # Verify schema
```

### Important: Network Configuration
Mobile and backend must be on same network. Update [mobile/src/config.ts](mobile/src/config.ts) `DEV_IP` to your machine's local IP before testing on real devices. Emulator/simulator may use different addresses (Android: `10.0.2.2`).

---

## Project-Specific Patterns & Conventions

### 1. **Multi-Gateway Payment System**
Payment methods abstracted through [backend/src/services/paymentGateway.ts](backend/src/services/paymentGateway.ts) with support for UPI, Cards, QR codes. Real integration points documented but currently mock responses (ready for Razorpay/Stripe/PayU).

### 2. **Validation Service**
[backend/src/services/validationService.ts](backend/src/services/validationService.ts) provides reusable validators for UPI IDs, card numbers, phone numbers, amounts. All return `{ valid: boolean, message?: string }`.

### 3. **Blockchain Logging** (Audit Trail)
[backend/src/services/BlockchainService.ts](backend/src/services/BlockchainService.ts) logs critical transactions (not actual blockchain, but immutable transaction records). Called during registration, TPIN changes, money transfers.

### 4. **SMS Integration**
[backend/src/services/smsService.ts](backend/src/services/smsService.ts) supports Twilio and fallback SMS provider. OTP/notifications sent via this service.

### 5. **Role-Based Access**
Admin vs User separation enforced:
- `POST /api/auth/admin/login` - Admin-only endpoint
- `POST /api/admin/*` - Admin routes (dashboard, user management)
- User routes in `POST /api/user/*` and general payment/dashboard endpoints

### 6. **Transaction Types**
All transactions marked as `'income'` or `'expense'` for dashboard analytics. Dashboard aggregates via SUM() CASE queries in [backend/src/services/transactionService.ts](backend/src/services/transactionService.ts).

### 7. **Error Handling**
Consistency enforced: all errors return HTTP status codes + JSON with `success: false` and `error` field. No generic "network errors"—backend provides specific messages for debugging.

---

## Key Files Reference

| File | Purpose |
|------|---------|
| [backend/src/index.ts](backend/src/index.ts) | Server entry, route mounting, port config |
| [mobile/App.tsx](mobile/App.tsx) | App root with ThemeProvider |
| [mobile/src/config.ts](mobile/src/config.ts) | API_BASE_URL configuration |
| [backend/src/services/validationService.ts](backend/src/services/validationService.ts) | Input validation utilities |
| [backend/src/controllers/authController.ts](backend/src/controllers/authController.ts) | Auth logic (largest file, ~700 lines) |
| [backend/.env](backend/.env) | DB credentials, API keys (not in repo) |

---

## Notes for AI Agents

- **Database schema** heavily iterative—check `backend/src/migrations/` and `*.sql` files for latest schema
- **Documentation is extensive but sometimes outdated**—prioritize actual code over markdown docs
- **Mobile IP configuration critical**—if tests fail with network errors, check [mobile/src/config.ts](mobile/src/config.ts) `DEV_IP` first
- **Feature implementation follows pattern**: Add route → Add controller → Add service → Add validation
- **Test early with backend test pages**: `backend/test-*.html` files provide quick API testing without mobile app
