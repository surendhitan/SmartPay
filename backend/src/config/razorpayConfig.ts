import Razorpay from 'razorpay';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Razorpay with credentials
// These should be in your .env file as RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
export const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_PlaceHolderKeyID',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'PlaceHolderKeySecret',
});

export const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_PlaceHolderKeyID';
