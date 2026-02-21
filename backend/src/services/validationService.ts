/**
 * Payment Validation Service
 * Handles validation for all payment methods
 */

/**
 * Validate UPI ID format
 */
export function validateUpiId(upiId: string): { valid: boolean; message?: string } {
    if (!upiId || typeof upiId !== 'string') {
        return { valid: false, message: 'UPI ID is required' };
    }

    // UPI ID format: username@bankname
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;

    if (!upiRegex.test(upiId)) {
        return { valid: false, message: 'Invalid UPI ID format' };
    }

    if (upiId.length < 5 || upiId.length > 50) {
        return { valid: false, message: 'UPI ID must be between 5 and 50 characters' };
    }

    return { valid: true };
}

/**
 * Validate card number using Luhn algorithm
 */
export function validateCardNumber(cardNumber: string): { valid: boolean; message?: string } {
    if (!cardNumber || typeof cardNumber !== 'string') {
        return { valid: false, message: 'Card number is required' };
    }

    // Remove spaces and non-digits
    const cleaned = cardNumber.replace(/\s/g, '');

    if (!/^\d+$/.test(cleaned)) {
        return { valid: false, message: 'Card number must contain only digits' };
    }

    if (cleaned.length !== 16) {
        return { valid: false, message: 'Card number must be 16 digits' };
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned[i]);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    if (sum % 10 !== 0) {
        return { valid: false, message: 'Invalid card number' };
    }

    return { valid: true };
}

/**
 * Validate card expiry date
 */
export function validateCardExpiry(expiry: string): { valid: boolean; message?: string } {
    if (!expiry || typeof expiry !== 'string') {
        return { valid: false, message: 'Expiry date is required' };
    }

    // Format: MM/YY
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;

    if (!expiryRegex.test(expiry)) {
        return { valid: false, message: 'Invalid expiry format (MM/YY)' };
    }

    const [month, year] = expiry.split('/').map(Number);
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return { valid: false, message: 'Card has expired' };
    }

    return { valid: true };
}

/**
 * Validate CVV
 */
export function validateCvv(cvv: string): { valid: boolean; message?: string } {
    if (!cvv || typeof cvv !== 'string') {
        return { valid: false, message: 'CVV is required' };
    }

    if (!/^\d{3,4}$/.test(cvv)) {
        return { valid: false, message: 'CVV must be 3 or 4 digits' };
    }

    return { valid: true };
}

/**
 * Validate card holder name
 */
export function validateCardHolder(name: string): { valid: boolean; message?: string } {
    if (!name || typeof name !== 'string') {
        return { valid: false, message: 'Card holder name is required' };
    }

    if (name.trim().length < 3) {
        return { valid: false, message: 'Card holder name must be at least 3 characters' };
    }

    if (!/^[a-zA-Z\s]+$/.test(name)) {
        return { valid: false, message: 'Card holder name must contain only letters' };
    }

    return { valid: true };
}

/**
 * Validate payment amount
 */
export function validateAmount(amount: any): { valid: boolean; message?: string } {
    if (amount === undefined || amount === null) {
        return { valid: false, message: 'Amount is required' };
    }

    const numAmount = Number(amount);

    if (isNaN(numAmount)) {
        return { valid: false, message: 'Amount must be a number' };
    }

    if (numAmount <= 0) {
        return { valid: false, message: 'Amount must be greater than 0' };
    }

    if (numAmount > 100000) {
        return { valid: false, message: 'Amount cannot exceed ₹1,00,000' };
    }

    // Check for valid decimal places (max 2)
    if (!/^\d+(\.\d{1,2})?$/.test(amount.toString())) {
        return { valid: false, message: 'Amount can have maximum 2 decimal places' };
    }

    return { valid: true };
}

/**
 * Validate phone number
 */
export function validatePhoneNumber(phone: string): { valid: boolean; message?: string } {
    if (!phone || typeof phone !== 'string') {
        return { valid: false, message: 'Phone number is required' };
    }

    // Indian phone number format
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        return { valid: false, message: 'Invalid phone number' };
    }

    return { valid: true };
}

/**
 * Validate email
 */
export function validateEmail(email: string): { valid: boolean; message?: string } {
    if (!email || typeof email !== 'string') {
        return { valid: false, message: 'Email is required' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return { valid: false, message: 'Invalid email format' };
    }

    return { valid: true };
}

/**
 * Detect card type from card number
 */
export function detectCardType(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');

    if (cleaned.startsWith('4')) {
        return 'Visa';
    } else if (/^5[1-5]/.test(cleaned) || /^222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720/.test(cleaned)) {
        return 'Mastercard';
    } else if (/^60|^65|^81|^82|^508/.test(cleaned)) {
        return 'RuPay';
    } else if (/^3[47]/.test(cleaned)) {
        return 'American Express';
    } else if (/^6(?:011|5)/.test(cleaned)) {
        return 'Discover';
    } else {
        return 'Unknown';
    }
}

/**
 * Validate complete card details
 */
export function validateCardDetails(cardDetails: {
    cardNumber: string;
    cardHolder: string;
    expiry: string;
    cvv: string;
}): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    const cardNumberValidation = validateCardNumber(cardDetails.cardNumber);
    if (!cardNumberValidation.valid) {
        errors.push(cardNumberValidation.message!);
    }

    const cardHolderValidation = validateCardHolder(cardDetails.cardHolder);
    if (!cardHolderValidation.valid) {
        errors.push(cardHolderValidation.message!);
    }

    const expiryValidation = validateCardExpiry(cardDetails.expiry);
    if (!expiryValidation.valid) {
        errors.push(expiryValidation.message!);
    }

    const cvvValidation = validateCvv(cardDetails.cvv);
    if (!cvvValidation.valid) {
        errors.push(cvvValidation.message!);
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Sanitize input to prevent SQL injection
 */
export function sanitizeInput(input: string): string {
    if (typeof input !== 'string') {
        return '';
    }

    return input
        .trim()
        .replace(/[<>]/g, '') // Remove HTML tags
        .replace(/['";]/g, ''); // Remove SQL special characters
}

/**
 * Validate transaction note
 */
export function validateTransactionNote(note: string): { valid: boolean; message?: string } {
    if (!note) {
        return { valid: true }; // Note is optional
    }

    if (note.length > 500) {
        return { valid: false, message: 'Note cannot exceed 500 characters' };
    }

    return { valid: true };
}

export default {
    validateUpiId,
    validateCardNumber,
    validateCardExpiry,
    validateCvv,
    validateCardHolder,
    validateAmount,
    validatePhoneNumber,
    validateEmail,
    detectCardType,
    validateCardDetails,
    sanitizeInput,
    validateTransactionNote,
};
