import twilio from 'twilio';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

interface SmsOptions {
    phoneNumber: string;
    message: string;
    otp?: string; // Specific for MSG91 DLT
}

class SmsService {
    private twilioClient: any;
    private provider: 'twilio' | 'msg91' | 'console' = 'console';

    constructor() {
        this.initializeProvider();
    }

    private initializeProvider() {
        if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
            this.twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
            this.provider = 'twilio';
            console.log('✅ SMS Service: Initialized with Twilio');
        } else if (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
            this.provider = 'msg91';
            console.log('✅ SMS Service: Initialized with MSG91');
        } else {
            console.log('⚠️ SMS Service: No provider keys found. Using Console Mode (Fallback).');
        }
    }

    /**
     * Send OTP via the configured provider
     */
    async sendOTP(phoneNumber: string, otp: string): Promise<boolean> {
        const message = `Your SmartPay Login OTP is ${otp}. Valid for 10 minutes.`;

        try {
            switch (this.provider) {
                case 'twilio':
                    return await this.sendViaTwilio(phoneNumber, message);
                case 'msg91':
                    return await this.sendViaMsg91(phoneNumber, otp);
                default:
                    return this.sendViaConsole(phoneNumber, otp);
            }
        } catch (error: any) {
            console.error(`❌ SMS Service Error (${this.provider}):`, error.message);
            // Fallback to console if api fails so user is not locked out during dev
            return this.sendViaConsole(phoneNumber, otp);
        }
    }

    private async sendViaTwilio(phoneNumber: string, message: string): Promise<boolean> {
        try {
            await this.twilioClient.messages.create({
                body: message,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: phoneNumber
            });
            console.log(`📨 Twilio SMS sent to ${phoneNumber}`);
            return true;
        } catch (error) {
            console.error('Twilio Error:', error);
            throw error;
        }
    }

    private async sendViaMsg91(phoneNumber: string, otp: string): Promise<boolean> {
        // MSG91 API V5 Implementation
        try {
            const response = await axios.post('https://control.msg91.com/api/v5/flow/', {
                template_id: process.env.MSG91_TEMPLATE_ID,
                short_url: '0',
                recipients: [
                    {
                        mobiles: phoneNumber.replace('+', ''), // MSG91 usually expects number without +
                        otp: otp
                    }
                ]
            }, {
                headers: {
                    'authkey': process.env.MSG91_AUTH_KEY,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.type === 'success') {
                console.log(`📨 MSG91 SMS sent to ${phoneNumber}`);
                return true;
            } else {
                throw new Error(JSON.stringify(response.data));
            }
        } catch (error) {
            console.error('MSG91 Error:', error);
            throw error;
        }
    }

    private sendViaConsole(phoneNumber: string, otp: string): boolean {
        console.log('=================================================');
        console.log('📱 [DEMO MODE] SMS SIMULATION');
        console.log(`To: ${phoneNumber}`);
        console.log(`OTP: ${otp}`);
        console.log('=================================================');
        return true;
    }
}

export default new SmsService();
