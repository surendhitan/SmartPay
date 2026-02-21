/**
 * Validation Utilities
 * Common validation functions for forms and user input
 */

/**
 * Validate email address
 */
export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate phone number (Indian format)
 */
export const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone.replace(/\s+/g, ''));
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): {
    isValid: boolean;
    errors: string[];
} => {
    const errors: string[] = [];

    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }

    if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('Password must contain at least one special character');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Validate TPIN (4-6 digits)
 */
export const validateTPIN = (tpin: string): boolean => {
    const tpinRegex = /^\d{4,6}$/;
    return tpinRegex.test(tpin);
};

/**
 * Validate amount
 */
export const validateAmount = (amount: number, min: number = 1, max?: number): boolean => {
    if (amount < min) return false;
    if (max && amount > max) return false;
    return true;
};

/**
 * Validate UPI ID
 */
export const validateUPI = (upiId: string): boolean => {
    const upiRegex = /^[\w.-]+@[\w.-]+$/;
    return upiRegex.test(upiId);
};

/**
 * Validate PAN card
 */
export const validatePAN = (pan: string): boolean => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan.toUpperCase());
};

/**
 * Validate Aadhaar number
 */
export const validateAadhaar = (aadhaar: string): boolean => {
    const aadhaarRegex = /^\d{12}$/;
    return aadhaarRegex.test(aadhaar.replace(/\s+/g, ''));
};

/**
 * Validate IFSC code
 */
export const validateIFSC = (ifsc: string): boolean => {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return ifscRegex.test(ifsc.toUpperCase());
};

/**
 * Validate account number
 */
export const validateAccountNumber = (accountNumber: string): boolean => {
    const accountRegex = /^\d{9,18}$/;
    return accountRegex.test(accountNumber);
};

/**
 * Validate name (alphabets and spaces only)
 */
export const validateName = (name: string): boolean => {
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    return nameRegex.test(name);
};

/**
 * Validate consumer number (alphanumeric)
 */
export const validateConsumerNumber = (consumerNumber: string): boolean => {
    const consumerRegex = /^[a-zA-Z0-9]{5,20}$/;
    return consumerRegex.test(consumerNumber);
};

/**
 * Validate DTH subscriber ID
 */
export const validateDTHSubscriberId = (subscriberId: string): boolean => {
    const subscriberRegex = /^\d{10,15}$/;
    return subscriberRegex.test(subscriberId);
};

/**
 * Validate vehicle number
 */
export const validateVehicleNumber = (vehicleNumber: string): boolean => {
    const vehicleRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,2}[0-9]{4}$/;
    return vehicleRegex.test(vehicleNumber.replace(/\s+/g, '').toUpperCase());
};

/**
 * Validate credit/debit card number (Luhn algorithm)
 */
export const validateCardNumber = (cardNumber: string): boolean => {
    const sanitized = cardNumber.replace(/\s+/g, '');

    if (!/^\d{13,19}$/.test(sanitized)) {
        return false;
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = sanitized.length - 1; i >= 0; i--) {
        let digit = parseInt(sanitized[i], 10);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    return sum % 10 === 0;
};

/**
 * Validate CVV
 */
export const validateCVV = (cvv: string): boolean => {
    const cvvRegex = /^\d{3,4}$/;
    return cvvRegex.test(cvv);
};

/**
 * Validate expiry date (MM/YY format)
 */
export const validateExpiryDate = (expiry: string): boolean => {
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;

    if (!expiryRegex.test(expiry)) {
        return false;
    }

    const [month, year] = expiry.split('/');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;

    const expiryYear = parseInt(year, 10);
    const expiryMonth = parseInt(month, 10);

    if (expiryYear < currentYear) {
        return false;
    }

    if (expiryYear === currentYear && expiryMonth < currentMonth) {
        return false;
    }

    return true;
};

/**
 * Validate URL
 */
export const validateURL = (url: string): boolean => {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

/**
 * Validate required field
 */
export const validateRequired = (value: any): boolean => {
    if (typeof value === 'string') {
        return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
};

/**
 * Validate min length
 */
export const validateMinLength = (value: string, minLength: number): boolean => {
    return value.length >= minLength;
};

/**
 * Validate max length
 */
export const validateMaxLength = (value: string, maxLength: number): boolean => {
    return value.length <= maxLength;
};

/**
 * Validate range
 */
export const validateRange = (value: number, min: number, max: number): boolean => {
    return value >= min && value <= max;
};

/**
 * Get validation error message
 */
export const getValidationErrorMessage = (field: string, type: string): string => {
    const messages: Record<string, string> = {
        required: `${field} is required`,
        email: 'Please enter a valid email address',
        phone: 'Please enter a valid 10-digit phone number',
        password: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
        tpin: 'TPIN must be 4-6 digits',
        upi: 'Please enter a valid UPI ID',
        pan: 'Please enter a valid PAN card number',
        aadhaar: 'Please enter a valid 12-digit Aadhaar number',
        ifsc: 'Please enter a valid IFSC code',
        accountNumber: 'Please enter a valid account number',
        name: 'Please enter a valid name (2-50 characters)',
        consumerNumber: 'Please enter a valid consumer number',
        subscriberId: 'Please enter a valid subscriber ID',
        vehicleNumber: 'Please enter a valid vehicle number',
        cardNumber: 'Please enter a valid card number',
        cvv: 'Please enter a valid CVV',
        expiryDate: 'Please enter a valid expiry date (MM/YY)',
        amount: 'Please enter a valid amount',
    };

    return messages[type] || `Invalid ${field}`;
};
