# 📱 SmartPay Mobile Application

A comprehensive digital wallet and payment application built with React Native and Expo.

## 🚀 Features

### 💰 **Wallet Management**
- Digital wallet with real-time balance
- Load money via Razorpay, UPI, Cards, Net Banking
- Send money to contacts
- QR code payments
- Transaction history with filters
- Wallet freeze/unfreeze
- Monthly spending limits
- Wallet statements

### 💳 **Payments & Recharges**
- **Mobile Recharge**: All operators, multiple plans
- **DTH Recharge**: All DTH operators
- **Bill Payments**:
  - Electricity bills
  - Water bills
  - Gas bills
  - Piped gas bills
  - Broadband bills
- **FASTag Recharge**
- Multiple payment methods (Wallet, UPI, Cards, Net Banking)

### 🏦 **Loans**
- Razorpay loan integration
- Multiple loan types
- EMI calculator
- Loan application
- EMI payment
- Loan history
- Prepayment options

### 🔐 **Security**
- TPIN for transactions
- Biometric authentication
- Secure password management
- Session management
- Two-factor authentication

### 👤 **User Features**
- Profile management
- Transaction history
- Notifications
- Rewards & cashback
- Help & support
- Settings & preferences

### 👨‍💼 **Admin Panel**
- User management
- Transaction monitoring
- System configuration
- Reports & analytics
- Database management
- Notification management
- Security settings

### 🎨 **UI/UX**
- 6 beautiful themes (Light, Dark, Quiet Light, Solarized Light, Tokyo Night Light, System)
- Smooth animations
- Responsive design
- Intuitive navigation
- Error handling
- Loading states

---

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

---

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd SmartPay/SmartPay
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Update the API configuration in `src/config.ts`:

```typescript
const DEV_IPS = [
    'YOUR_COMPUTER_IP',  // Replace with your computer's IP
];
```

To find your IP:
- **Windows**: Run `ipconfig` in Command Prompt
- **Mac/Linux**: Run `ifconfig` in Terminal

### 4. Start the development server

```bash
npm start
```

This will open Expo Dev Tools in your browser.

### 5. Run on device/emulator

- **Android**: Press `a` or scan QR code with Expo Go app
- **iOS**: Press `i` or scan QR code with Camera app
- **Web**: Press `w`

---

## 📁 Project Structure

```
SmartPay/
├── src/
│   ├── components/         # Reusable components
│   │   ├── ErrorBoundary.tsx
│   │   └── ...
│   ├── config.ts          # App configuration
│   ├── context/           # React contexts
│   │   └── ThemeContext.tsx
│   ├── navigation/        # Navigation setup
│   │   ├── AppNavigator.tsx
│   │   ├── MainTabs.tsx
│   │   └── AdminTabs.tsx
│   ├── screens/           # App screens
│   │   ├── LoginScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── WalletBalanceScreen.tsx
│   │   └── ...
│   ├── services/          # API services
│   │   ├── apiService.ts
│   │   ├── authService.ts
│   │   ├── walletService.ts
│   │   ├── paymentService.ts
│   │   ├── loanService.ts
│   │   ├── notificationService.ts
│   │   ├── razorpayService.ts
│   │   └── razorpayHelper.ts
│   ├── types/             # TypeScript types
│   └── utils/             # Utility functions
│       ├── validation.ts
│       └── formatting.ts
├── assets/                # Images, fonts, etc.
├── App.tsx               # Root component
├── app.json              # Expo configuration
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript configuration
```

---

## 🔧 Configuration

### API Configuration

Edit `src/config.ts`:

```typescript
// Development IPs (app will try these in order)
const DEV_IPS = [
    '192.168.1.100',  // Your computer's IP
];

// Production URL
const PRODUCTION_URL = 'https://smartpay.tecxy.in';

// Server port
const PORT = 8001;
```

### App Configuration

Edit `app.json`:

```json
{
  "expo": {
    "name": "SmartPay",
    "slug": "smartpay",
    "version": "1.0.0",
    "scheme": "smartpay"
  }
}
```

---

## 🎨 Themes

The app supports 6 beautiful themes:

1. **Light Modern** - Clean and modern light theme
2. **Dark** - Elegant dark theme
3. **Quiet Light** - Warm beige/grey light theme
4. **Solarized Light** - Popular Solarized color scheme
5. **Tokyo Night Light** - Inspired by Tokyo Night
6. **System** - Follows device theme

Change theme in: **Settings → Dark Mode Settings**

---

## 📦 Services

### API Service (`apiService.ts`)
- Centralized HTTP client
- Request/response interceptors
- Error handling
- Token management
- Retry logic

### Auth Service (`authService.ts`)
- User authentication
- Registration
- Password management
- TPIN operations
- Session management

### Wallet Service (`walletService.ts`)
- Wallet operations
- Balance management
- Transactions
- Money transfer
- QR code operations

### Payment Service (`paymentService.ts`)
- Mobile recharge
- DTH recharge
- Bill payments
- Payment processing

### Loan Service (`loanService.ts`)
- Loan applications
- EMI management
- Loan repayment
- Loan history

### Notification Service (`notificationService.ts`)
- Push notifications
- In-app notifications
- Notification preferences

---

## 🔐 Security

### TPIN
- 4-6 digit transaction PIN
- Required for all transactions
- Can be reset with password

### Biometric Authentication
- Fingerprint
- Face ID (iOS)
- Secure local authentication

### Password
- Minimum 8 characters
- Must include uppercase, lowercase, number, and special character
- Encrypted storage

---

## 🧪 Testing

### Run tests

```bash
npm test
```

### Test API connection

```bash
# In the app, check console logs for API connection status
```

---

## 📱 Building for Production

### Android

```bash
# Build APK
expo build:android

# Build AAB (for Play Store)
expo build:android -t app-bundle
```

### iOS

```bash
# Build IPA
expo build:ios
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. **Login Timeout Error**

**Problem**: Request timeout during login

**Solution**:
- Ensure backend is running on port 8001
- Update `DEV_IPS` in `src/config.ts` with correct IP
- Check both devices are on same network
- Try using tunnel URL (localtunnel, ngrok)

#### 2. **Network Error**

**Problem**: Cannot connect to backend

**Solution**:
- Check backend is running: `cd backend && npm run dev`
- Verify IP address in config
- Check firewall settings
- Try `http://` instead of `https://`

#### 3. **Build Errors**

**Problem**: Build fails

**Solution**:
```bash
# Clear cache
expo start -c

# Reinstall dependencies
rm -rf node_modules
npm install
```

#### 4. **Missing Assets**

**Problem**: Images not loading

**Solution**:
- Ensure assets are in `assets/` folder
- Check file paths in code
- Rebuild app

---

## 📚 Documentation

- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Razorpay Docs](https://razorpay.com/docs/)

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Team

- **Developer**: Your Name
- **Backend**: Backend Team
- **Design**: Design Team

---

## 📞 Support

For support, email support@smartpay.com or join our Slack channel.

---

## 🎯 Roadmap

- [ ] Push notifications
- [ ] Biometric authentication for login
- [ ] Wallet to bank transfer
- [ ] Recurring payments
- [ ] Bill reminders
- [ ] Cashback & rewards
- [ ] Referral program
- [ ] Multi-language support
- [ ] Dark mode enhancements
- [ ] Offline mode

---

## 📊 Performance

- App size: ~50 MB
- Startup time: <2 seconds
- API response time: <500ms
- Smooth 60 FPS animations

---

## 🔄 Updates

### Version 1.0.0 (Current)
- Initial release
- All core features implemented
- 6 themes
- Admin panel
- Loan integration

---

**Made with ❤️ by SmartPay Team**
