# SmartPay Backend API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently using userId in request body. In production, implement JWT tokens.

---

## Payment Endpoints

### 1. Process P2P Payment
Transfer money from one user to another.

**Endpoint:** `POST /payment/process`

**Request Body:**
```json
{
  "senderId": 1,
  "recipientVpa": "user@upi",
  "amount": 1000,
  "note": "Payment for services"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment Successful",
  "transactionId": "TXN12345678ABCD",
  "amount": 1000,
  "recipient": "John Doe",
  "timestamp": "2026-01-11T20:00:00.000Z"
}
```

**Validation:**
- Amount: > 0, <= 100,000
- UPI ID: Valid format (username@bank)
- Note: Optional, max 500 characters

---

### 2. Load Money (UPI/QR Code)
Add money to wallet via UPI or QR Code.

**Endpoint:** `POST /payment/load`

**Request Body:**
```json
{
  "userId": 1,
  "amount": 5000,
  "method": "UPI - Google Pay"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Money added successfully",
  "transactionId": "TXN87654321EFGH",
  "amount": 5000,
  "newBalance": 15000,
  "timestamp": "2026-01-11T20:00:00.000Z"
}
```

**Supported Methods:**
- `UPI - Google Pay`
- `UPI - PhonePe`
- `UPI - Paytm`
- `UPI - BHIM`
- `UPI - Amazon Pay`
- `UPI - WhatsApp Pay`
- `QR Code`

---

### 3. Card Payment
Add money to wallet via Debit/Credit Card.

**Endpoint:** `POST /payment/card`

**Request Body:**
```json
{
  "userId": 1,
  "amount": 2000,
  "cardType": "debit",
  "cardNumber": "4532148803436467",
  "cardHolder": "JOHN DOE",
  "expiry": "12/25",
  "cvv": "123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment successful",
  "transactionId": "TXN45678901IJKL",
  "amount": 2000,
  "newBalance": 17000,
  "cardLast4": "6467",
  "timestamp": "2026-01-11T20:00:00.000Z"
}
```

**Validation:**
- Card Number: 16 digits, Luhn algorithm check
- Expiry: MM/YY format, not expired
- CVV: 3-4 digits
- Card Holder: Min 3 characters, letters only

**Security:**
- Full card number never stored
- CVV never stored
- Only last 4 digits saved in transaction log

---

### 4. Get Contacts
Retrieve user contacts for quick payments.

**Endpoint:** `GET /payment/contacts`

**Response:**
```json
[
  {
    "id": 2,
    "name": "Jane Smith",
    "phoneNumber": "jane@upi",
    "color": "#FF5252"
  },
  {
    "id": 3,
    "name": "Bob Johnson",
    "phoneNumber": "bob@upi",
    "color": "#448AFF"
  }
]
```

---

### 5. Get Transaction History
Retrieve user's transaction history.

**Endpoint:** `GET /payment/transactions`

**Query Parameters:**
- `userId` (required): User ID
- `limit` (optional): Number of transactions (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Example:**
```
GET /payment/transactions?userId=1&limit=20&offset=0
```

**Response:**
```json
{
  "success": true,
  "transactions": [
    {
      "id": 1,
      "senderId": 1,
      "recipientId": "SELF",
      "amount": 1000,
      "type": "income",
      "title": "Loaded via UPI - Google Pay",
      "note": "Wallet Load",
      "status": "completed",
      "paymentMethod": "UPI - Google Pay",
      "transactionId": "TXN12345678ABCD",
      "createdAt": "2026-01-11T20:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### 6. Get Single Transaction
Retrieve details of a specific transaction.

**Endpoint:** `GET /payment/transaction/:transactionId`

**Example:**
```
GET /payment/transaction/TXN12345678ABCD
```

**Response:**
```json
{
  "success": true,
  "transaction": {
    "id": 1,
    "senderId": 1,
    "recipientId": "SELF",
    "amount": 1000,
    "type": "income",
    "title": "Loaded via UPI - Google Pay",
    "note": "Wallet Load",
    "status": "completed",
    "paymentMethod": "UPI - Google Pay",
    "transactionId": "TXN12345678ABCD",
    "createdAt": "2026-01-11T20:00:00.000Z"
  }
}
```

---

### 7. Generate QR Code
Generate UPI QR code string for payment.

**Endpoint:** `POST /payment/qr/generate`

**Request Body:**
```json
{
  "amount": 1500
}
```

**Response:**
```json
{
  "success": true,
  "qrString": "upi://pay?pa=smartpay@upi&pn=SmartPay&am=1500&cu=INR&tn=Load%20Money%20to%20Wallet",
  "amount": 1500
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid amount"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

### 429 Too Many Requests
```json
{
  "success": false,
  "message": "Too many requests. Please try again later.",
  "retryAfter": 45
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Transaction failed"
}
```

---

## Security Features

### 1. Rate Limiting
- Max 10 requests per minute per IP
- Automatic reset after time window
- 429 status code when exceeded

### 2. Fraud Detection
- High-value transaction alerts (> ₹50,000)
- Rapid transaction detection
- Suspicious pattern monitoring

### 3. Failed Payment Tracking
- Account lock after 5 failed attempts
- 15-minute lockout period
- Automatic unlock after timeout

### 4. Input Sanitization
- XSS prevention
- SQL injection prevention
- HTML tag removal

### 5. Payment Validation
- Luhn algorithm for card numbers
- UPI ID format validation
- Amount range validation
- Expiry date verification

---

## Payment Gateway Integration

### Current Implementation
- Simulated payment processing (95% success rate)
- 1-second processing delay
- Transaction ID generation
- Payment signature creation

### Production Integration
Replace simulation with actual payment gateway:

**Recommended Gateways:**
1. **Razorpay** (India)
   - UPI, Cards, Net Banking
   - Easy integration
   - Good documentation

2. **Stripe** (Global)
   - Card payments
   - International support
   - Advanced features

3. **PayU** (India)
   - Multiple payment methods
   - Local support
   - Competitive pricing

**Integration Steps:**
1. Sign up for payment gateway
2. Get API keys
3. Update `paymentGateway.ts`
4. Implement webhook handlers
5. Test in sandbox mode
6. Go live

---

## Database Schema

### Transactions Table
```sql
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    senderId VARCHAR(255),
    recipientId VARCHAR(255),
    amount DECIMAL(10, 2),
    type ENUM('income', 'expense'),
    title VARCHAR(255),
    note TEXT,
    status ENUM('pending', 'completed', 'failed', 'refunded'),
    paymentMethod VARCHAR(50),
    transactionId VARCHAR(100) UNIQUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Payment Logs Table
```sql
CREATE TABLE payment_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    transactionId VARCHAR(100),
    action VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2),
    paymentMethod VARCHAR(50),
    ipAddress VARCHAR(45),
    userAgent TEXT,
    metadata JSON,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Payment Methods Table
```sql
CREATE TABLE payment_methods (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    type ENUM('upi', 'card', 'bank'),
    provider VARCHAR(50),
    last4 VARCHAR(4),
    cardType VARCHAR(20),
    expiryMonth INT,
    expiryYear INT,
    isDefault BOOLEAN DEFAULT FALSE,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Refunds Table
```sql
CREATE TABLE refunds (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transactionId VARCHAR(100) NOT NULL,
    userId INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    reason TEXT,
    status ENUM('pending', 'processing', 'completed', 'failed'),
    refundId VARCHAR(100) UNIQUE,
    processedAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Testing

### Test with cURL

**Load Money:**
```bash
curl -X POST http://localhost:3000/api/payment/load \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "amount": 1000,
    "method": "UPI - Google Pay"
  }'
```

**Card Payment:**
```bash
curl -X POST http://localhost:3000/api/payment/card \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "amount": 2000,
    "cardType": "debit",
    "cardNumber": "4532148803436467",
    "cardHolder": "TEST USER",
    "expiry": "12/25",
    "cvv": "123"
  }'
```

**Get Transactions:**
```bash
curl http://localhost:3000/api/payment/transactions?userId=1&limit=10
```

---

## Environment Variables

Create `.env` file in backend directory:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=smartpay

# Server
PORT=3000
NODE_ENV=development

# Payment Gateway
MERCHANT_ID=your_merchant_id
MERCHANT_KEY=your_merchant_key
PAYMENT_API_URL=https://api.payment-gateway.com
WEBHOOK_SECRET=your_webhook_secret

# Security
JWT_SECRET=your_jwt_secret
ALLOWED_ORIGIN=http://localhost:8081
```

---

## Monitoring & Logging

### Payment Activity Logs
All payment activities are logged with:
- Timestamp
- User ID
- Amount
- Payment method
- IP address
- Status

### Console Output Example:
```
[2026-01-11T20:00:00.000Z] Payment Activity: User 1 | Amount: ₹1000 | Method: UPI - Google Pay | IP: 127.0.0.1
```

---

## Future Enhancements

1. **Authentication**
   - JWT token implementation
   - OAuth 2.0 integration
   - Biometric authentication

2. **Payment Methods**
   - Net Banking
   - Wallet integration (Paytm, PhonePe)
   - International cards
   - Cryptocurrency

3. **Features**
   - Scheduled payments
   - Recurring payments
   - Split payments
   - Payment requests
   - Invoicing

4. **Analytics**
   - Spending insights
   - Category-wise breakdown
   - Monthly reports
   - Export to CSV/PDF

5. **Notifications**
   - Email receipts
   - SMS alerts
   - Push notifications
   - WhatsApp updates

---

## Support

For issues or questions:
- Check error messages in response
- Review console logs
- Verify database connection
- Check API endpoint URLs
- Validate request format

## License
MIT License - SmartPay 2026
