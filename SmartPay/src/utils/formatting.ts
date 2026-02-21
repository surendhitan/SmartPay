/**
 * Formatting Utilities
 * Common formatting functions for display purposes
 */

/**
 * Format currency (Indian Rupees)
 */
export const formatCurrency = (amount: number, showSymbol: boolean = true): string => {
    const formatted = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);

    return showSymbol ? formatted : formatted.replace('₹', '').trim();
};

/**
 * Format number with Indian numbering system
 */
export const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-IN').format(num);
};

/**
 * Format phone number
 */
export const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 10) {
        return `${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
    }

    return phone;
};

/**
 * Mask phone number
 */
export const maskPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 10) {
        return `${cleaned.slice(0, 2)}XXXXXX${cleaned.slice(8)}`;
    }

    return phone;
};

/**
 * Format email (mask middle part)
 */
export const maskEmail = (email: string): string => {
    const [username, domain] = email.split('@');

    if (!username || !domain) return email;

    const visibleChars = Math.min(3, Math.floor(username.length / 2));
    const maskedUsername = username.slice(0, visibleChars) + '***' + username.slice(-1);

    return `${maskedUsername}@${domain}`;
};

/**
 * Format card number
 */
export const formatCardNumber = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : cardNumber;
};

/**
 * Mask card number
 */
export const maskCardNumber = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/\s/g, '');

    if (cleaned.length >= 12) {
        return `XXXX XXXX XXXX ${cleaned.slice(-4)}`;
    }

    return cardNumber;
};

/**
 * Format date
 */
export const formatDate = (date: string | Date, format: 'short' | 'long' | 'full' = 'short'): string => {
    const d = typeof date === 'string' ? new Date(date) : date;

    if (isNaN(d.getTime())) {
        return 'Invalid Date';
    }

    let options: Intl.DateTimeFormatOptions;

    if (format === 'short') {
        options = { day: '2-digit', month: '2-digit', year: 'numeric' };
    } else if (format === 'long') {
        options = { day: 'numeric', month: 'long', year: 'numeric' };
    } else {
        options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    }

    return new Intl.DateTimeFormat('en-IN', options).format(d);
};

/**
 * Format time
 */
export const formatTime = (date: string | Date, includeSeconds: boolean = false): string => {
    const d = typeof date === 'string' ? new Date(date) : date;

    if (isNaN(d.getTime())) {
        return 'Invalid Time';
    }

    const options: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        ...(includeSeconds && { second: '2-digit' }),
        hour12: true,
    };

    return new Intl.DateTimeFormat('en-IN', options).format(d);
};

/**
 * Format date and time
 */
export const formatDateTime = (date: string | Date): string => {
    return `${formatDate(date, 'short')} ${formatTime(date)}`;
};

/**
 * Format relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date: string | Date): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

    if (diffInSeconds < 60) {
        return 'Just now';
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
        return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
        return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
        return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    }

    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) {
        return `${diffInWeeks} ${diffInWeeks === 1 ? 'week' : 'weeks'} ago`;
    }

    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 12) {
        return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
    }

    const diffInYears = Math.floor(diffInDays / 365);
    return `${diffInYears} ${diffInYears === 1 ? 'year' : 'years'} ago`;
};

/**
 * Format transaction ID
 */
export const formatTransactionId = (txnId: string): string => {
    if (txnId.length > 16) {
        return `${txnId.slice(0, 8)}...${txnId.slice(-8)}`;
    }
    return txnId;
};

/**
 * Format account number
 */
export const formatAccountNumber = (accountNumber: string): string => {
    const cleaned = accountNumber.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : accountNumber;
};

/**
 * Mask account number
 */
export const maskAccountNumber = (accountNumber: string): string => {
    const cleaned = accountNumber.replace(/\s/g, '');

    if (cleaned.length > 4) {
        return `XXXX${cleaned.slice(-4)}`;
    }

    return accountNumber;
};

/**
 * Format percentage
 */
export const formatPercentage = (value: number, decimals: number = 2): string => {
    return `${value.toFixed(decimals)}%`;
};

/**
 * Format file size
 */
export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

/**
 * Capitalize first letter
 */
export const capitalizeFirst = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Capitalize each word
 */
export const capitalizeWords = (str: string): string => {
    return str
        .split(' ')
        .map((word) => capitalizeFirst(word))
        .join(' ');
};

/**
 * Format UPI ID
 */
export const formatUPI = (upiId: string): string => {
    return upiId.toLowerCase();
};

/**
 * Format IFSC code
 */
export const formatIFSC = (ifsc: string): string => {
    return ifsc.toUpperCase();
};

/**
 * Format PAN card
 */
export const formatPAN = (pan: string): string => {
    return pan.toUpperCase();
};

/**
 * Mask PAN card
 */
export const maskPAN = (pan: string): string => {
    if (pan.length === 10) {
        return `${pan.slice(0, 2)}XXXX${pan.slice(-4)}`;
    }
    return pan;
};

/**
 * Format Aadhaar number
 */
export const formatAadhaar = (aadhaar: string): string => {
    const cleaned = aadhaar.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : aadhaar;
};

/**
 * Mask Aadhaar number
 */
export const maskAadhaar = (aadhaar: string): string => {
    const cleaned = aadhaar.replace(/\s/g, '');

    if (cleaned.length === 12) {
        return `XXXX XXXX ${cleaned.slice(-4)}`;
    }

    return aadhaar;
};

/**
 * Format vehicle number
 */
export const formatVehicleNumber = (vehicleNumber: string): string => {
    const cleaned = vehicleNumber.replace(/\s/g, '').toUpperCase();

    if (cleaned.length >= 10) {
        return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6)}`;
    }

    return vehicleNumber;
};

/**
 * Truncate text
 */
export const truncateText = (text: string, maxLength: number, suffix: string = '...'): string => {
    if (text.length <= maxLength) {
        return text;
    }

    return text.slice(0, maxLength - suffix.length) + suffix;
};

/**
 * Format duration (seconds to human readable)
 */
export const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts: string[] = [];

    if (hours > 0) {
        parts.push(`${hours}h`);
    }

    if (minutes > 0) {
        parts.push(`${minutes}m`);
    }

    if (secs > 0 || parts.length === 0) {
        parts.push(`${secs}s`);
    }

    return parts.join(' ');
};

/**
 * Format status (add color indicator)
 */
export const formatStatus = (status: string): string => {
    return capitalizeWords(status.replace(/_/g, ' '));
};

/**
 * Remove special characters
 */
export const removeSpecialChars = (str: string): string => {
    return str.replace(/[^a-zA-Z0-9\s]/g, '');
};

/**
 * Format expiry date
 */
export const formatExpiryDate = (expiry: string): string => {
    const cleaned = expiry.replace(/\D/g, '');

    if (cleaned.length >= 2) {
        return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }

    return cleaned;
};
