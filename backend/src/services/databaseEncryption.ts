/**
 * Database Encryption Service
 * Handles encryption of sensitive data before storing in database
 */

import { encrypt, decrypt, hashPassword, verifyPassword, encryptCardNumber } from '../utils/encryption';

/**
 * Fields that should be encrypted in database
 */
const ENCRYPTED_FIELDS = {
    users: ['email', 'phoneNumber', 'vpa', 'bankAccount', 'ifscCode'],
    transactions: ['recipientVpa', 'note'],
    cards: ['cardNumber', 'cvv', 'cardHolderName'],
    bankAccounts: ['accountNumber', 'ifscCode', 'accountHolderName'],
    apiKeys: ['keyValue', 'secretValue']
};

/**
 * Encrypt user data before saving to database
 */
export function encryptUserData(userData: any): any {
    const encrypted = { ...userData };

    // Encrypt sensitive fields
    if (encrypted.email) {
        encrypted.email = encrypt(encrypted.email);
    }

    if (encrypted.phoneNumber) {
        encrypted.phoneNumber = encrypt(encrypted.phoneNumber);
    }

    if (encrypted.vpa) {
        encrypted.vpa = encrypt(encrypted.vpa);
    }

    if (encrypted.bankAccount) {
        encrypted.bankAccount = encrypt(encrypted.bankAccount);
    }

    if (encrypted.ifscCode) {
        encrypted.ifscCode = encrypt(encrypted.ifscCode);
    }

    // Hash password if provided
    if (encrypted.password) {
        const { hash, salt } = hashPassword(encrypted.password);
        encrypted.password = hash;
        encrypted.passwordSalt = salt;
    }

    // Hash TPIN if provided
    if (encrypted.tpin) {
        const { hash, salt } = hashPassword(encrypted.tpin);
        encrypted.tpin = hash;
        encrypted.tpinSalt = salt;
    }

    return encrypted;
}

/**
 * Decrypt user data after retrieving from database
 */
export function decryptUserData(userData: any): any {
    if (!userData) return null;

    const decrypted = { ...userData };

    try {
        // Decrypt sensitive fields
        if (decrypted.email) {
            decrypted.email = decrypt(decrypted.email);
        }

        if (decrypted.phoneNumber) {
            decrypted.phoneNumber = decrypt(decrypted.phoneNumber);
        }

        if (decrypted.vpa) {
            decrypted.vpa = decrypt(decrypted.vpa);
        }

        if (decrypted.bankAccount) {
            decrypted.bankAccount = decrypt(decrypted.bankAccount);
        }

        if (decrypted.ifscCode) {
            decrypted.ifscCode = decrypt(decrypted.ifscCode);
        }

        // Remove password and TPIN hashes from response
        delete decrypted.password;
        delete decrypted.passwordSalt;
        delete decrypted.tpin;
        delete decrypted.tpinSalt;

    } catch (error) {
        console.error('Error decrypting user data:', error);
    }

    return decrypted;
}

/**
 * Encrypt transaction data
 */
export function encryptTransactionData(transactionData: any): any {
    const encrypted = { ...transactionData };

    if (encrypted.recipientVpa) {
        encrypted.recipientVpa = encrypt(encrypted.recipientVpa);
    }

    if (encrypted.note) {
        encrypted.note = encrypt(encrypted.note);
    }

    if (encrypted.billNumber) {
        encrypted.billNumber = encrypt(encrypted.billNumber);
    }

    return encrypted;
}

/**
 * Decrypt transaction data
 */
export function decryptTransactionData(transactionData: any): any {
    if (!transactionData) return null;

    const decrypted = { ...transactionData };

    try {
        if (decrypted.recipientVpa) {
            decrypted.recipientVpa = decrypt(decrypted.recipientVpa);
        }

        if (decrypted.note) {
            decrypted.note = decrypt(decrypted.note);
        }

        if (decrypted.billNumber) {
            decrypted.billNumber = decrypt(decrypted.billNumber);
        }
    } catch (error) {
        console.error('Error decrypting transaction data:', error);
    }

    return decrypted;
}

/**
 * Encrypt card data (PCI DSS compliant)
 */
export function encryptCardData(cardData: any): any {
    const encrypted = { ...cardData };

    if (encrypted.cardNumber) {
        const { encrypted: encryptedNumber, last4 } = encryptCardNumber(encrypted.cardNumber);
        encrypted.cardNumber = encryptedNumber;
        encrypted.last4Digits = last4;
        encrypted.maskedNumber = `****-****-****-${last4}`;
    }

    if (encrypted.cvv) {
        encrypted.cvv = encrypt(encrypted.cvv);
    }

    if (encrypted.cardHolderName) {
        encrypted.cardHolderName = encrypt(encrypted.cardHolderName);
    }

    if (encrypted.expiryDate) {
        encrypted.expiryDate = encrypt(encrypted.expiryDate);
    }

    return encrypted;
}

/**
 * Decrypt card data
 */
export function decryptCardData(cardData: any): any {
    if (!cardData) return null;

    const decrypted = { ...cardData };

    try {
        if (decrypted.cardNumber) {
            decrypted.cardNumber = decrypt(decrypted.cardNumber);
        }

        if (decrypted.cvv) {
            decrypted.cvv = decrypt(decrypted.cvv);
        }

        if (decrypted.cardHolderName) {
            decrypted.cardHolderName = decrypt(decrypted.cardHolderName);
        }

        if (decrypted.expiryDate) {
            decrypted.expiryDate = decrypt(decrypted.expiryDate);
        }
    } catch (error) {
        console.error('Error decrypting card data:', error);
    }

    return decrypted;
}

/**
 * Encrypt bank account data
 */
export function encryptBankAccountData(bankData: any): any {
    const encrypted = { ...bankData };

    if (encrypted.accountNumber) {
        encrypted.accountNumber = encrypt(encrypted.accountNumber);
        encrypted.last4Digits = encrypted.accountNumber.slice(-4);
    }

    if (encrypted.ifscCode) {
        encrypted.ifscCode = encrypt(encrypted.ifscCode);
    }

    if (encrypted.accountHolderName) {
        encrypted.accountHolderName = encrypt(encrypted.accountHolderName);
    }

    return encrypted;
}

/**
 * Decrypt bank account data
 */
export function decryptBankAccountData(bankData: any): any {
    if (!bankData) return null;

    const decrypted = { ...bankData };

    try {
        if (decrypted.accountNumber) {
            decrypted.accountNumber = decrypt(decrypted.accountNumber);
        }

        if (decrypted.ifscCode) {
            decrypted.ifscCode = decrypt(decrypted.ifscCode);
        }

        if (decrypted.accountHolderName) {
            decrypted.accountHolderName = decrypt(decrypted.accountHolderName);
        }
    } catch (error) {
        console.error('Error decrypting bank account data:', error);
    }

    return decrypted;
}

/**
 * Encrypt API keys
 */
export function encryptAPIKeyData(apiKeyData: any): any {
    const encrypted = { ...apiKeyData };

    if (encrypted.keyValue) {
        encrypted.keyValue = encrypt(encrypted.keyValue);
    }

    if (encrypted.secretValue) {
        encrypted.secretValue = encrypt(encrypted.secretValue);
    }

    return encrypted;
}

/**
 * Decrypt API keys
 */
export function decryptAPIKeyData(apiKeyData: any): any {
    if (!apiKeyData) return null;

    const decrypted = { ...apiKeyData };

    try {
        if (decrypted.keyValue) {
            decrypted.keyValue = decrypt(decrypted.keyValue);
        }

        if (decrypted.secretValue) {
            decrypted.secretValue = decrypt(decrypted.secretValue);
        }
    } catch (error) {
        console.error('Error decrypting API key data:', error);
    }

    return decrypted;
}

/**
 * Verify user password
 */
export function verifyUserPassword(password: string, hash: string, salt: string): boolean {
    return verifyPassword(password, hash, salt);
}

/**
 * Verify user TPIN
 */
export function verifyUserTPIN(tpin: string, hash: string, salt: string): boolean {
    return verifyPassword(tpin, hash, salt);
}

export default {
    encryptUserData,
    decryptUserData,
    encryptTransactionData,
    decryptTransactionData,
    encryptCardData,
    decryptCardData,
    encryptBankAccountData,
    decryptBankAccountData,
    encryptAPIKeyData,
    decryptAPIKeyData,
    verifyUserPassword,
    verifyUserTPIN
};
