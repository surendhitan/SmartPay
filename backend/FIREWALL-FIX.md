# SmartPay Backend - Firewall Fix Instructions

## Problem
The backend server is running on `localhost:8001` but cannot be accessed from the network IP address `10.108.194.92:8001`. This is caused by Windows Firewall blocking incoming connections on port 8001.

## Quick Fix (Recommended)

### Option 1: Run PowerShell Script (Easiest)
1. **Open PowerShell as Administrator**
   - Press `Win + X`
   - Select "Windows PowerShell (Admin)" or "Terminal (Admin)"

2. **Navigate to backend directory**
   ```powershell
   cd C:\Projects\SmartPay\backend
   ```

3. **Run the firewall fix script**
   ```powershell
   .\fix-firewall.ps1
   ```

### Option 2: Manual Command (Alternative)
If the script doesn't work, run this command in PowerShell (as Administrator):

```powershell
New-NetFirewallRule -DisplayName "SmartPay Backend Port 8001" -Direction Inbound -Protocol TCP -LocalPort 8001 -Action Allow -Profile Any -Enabled True
```

### Option 3: Windows Firewall GUI
1. Open "Windows Defender Firewall with Advanced Security"
2. Click "Inbound Rules" → "New Rule"
3. Select "Port" → Next
4. Select "TCP" and enter "8001" → Next
5. Select "Allow the connection" → Next
6. Check all profiles (Domain, Private, Public) → Next
7. Name it "SmartPay Backend Port 8001" → Finish

## Verify the Fix

After adding the firewall rule, test the connection:

```powershell
# Test from your computer
curl http://10.108.194.92:8001/health

# Or using Invoke-WebRequest
Invoke-WebRequest -Uri http://10.108.194.92:8001/health -UseBasicParsing
```

You should see a response like:
```json
{"status":"ok","timestamp":"2026-02-17T10:05:31.931Z","uptime":533.4990674}
```

## Update Mobile App Configuration

Once the firewall is fixed, you may need to update the mobile app's IP address:

1. Open `C:\Projects\SmartPay\SmartPay\src\config.ts`
2. Update the `DEV_IPS` array with your current IP address
3. The current IP addresses on your system are:
   - Wi-Fi: `192.168.31.238` (Most likely the correct one)
   - Ethernet: `169.254.177.99`
   - Other interfaces may also be listed

4. Restart the Expo development server:
   ```bash
   # Stop the current server (Ctrl+C)
   # Then restart
   npx expo start
   ```

## Troubleshooting

### Still can't connect?
1. **Check if backend is running**
   ```bash
   cd C:\Projects\SmartPay\backend
   npm run dev
   ```

2. **Verify firewall rule was added**
   ```powershell
   Get-NetFirewallRule -DisplayName "SmartPay Backend Port 8001"
   ```

3. **Check if both devices are on the same WiFi network**
   - Your computer and mobile device must be on the same network
   - Some corporate/public WiFi networks block device-to-device communication

4. **Try using the WiFi IP address**
   - Update `config.ts` to use `192.168.31.238` instead of `10.108.194.92`
   - The `192.168.31.238` IP is your WiFi adapter's address

5. **Disable other firewalls temporarily**
   - Some antivirus software has its own firewall
   - Try temporarily disabling them to test

## Alternative: Use Localhost Tunnel (If firewall doesn't work)

If you can't fix the firewall, you can use a tunneling service:

1. Install localtunnel:
   ```bash
   npm install -g localtunnel
   ```

2. Start the tunnel:
   ```bash
   lt --port 8001
   ```

3. Update the mobile app config with the tunnel URL provided
