import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface Transaction {
    id: number;
    transactionId: string;
    title: string;
    amount: string | number;
    type: 'income' | 'expense';
    status: string;
    createdAt: string;
    senderName?: string;
    recipientName?: string;
    paymentMethod?: string;
    note?: string;
}

export const generateReceiptHTML = (transaction: Transaction, userName: string = 'User'): string => {
    const amount = typeof transaction.amount === 'string'
        ? parseFloat(transaction.amount)
        : transaction.amount;

    const formattedAmount = amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    const date = new Date(transaction.createdAt);
    const formattedDate = date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    const formattedTime = date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    });

    const isIncome = transaction.type === 'income';
    const statusColor = transaction.status === 'completed' ? '#4CAF50' : '#F44336';
    const typeColor = isIncome ? '#4CAF50' : '#F44336';

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SmartPay Receipt</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            background: #f5f5f5;
            padding: 20px;
        }
        
        .receipt {
            background: white;
            max-width: 600px;
            margin: 0 auto;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        
        .header {
            background: linear-gradient(135deg, #6C63FF 0%, #5A52D5 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        
        .logo {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 8px;
        }
        
        .tagline {
            font-size: 14px;
            opacity: 0.9;
        }
        
        .amount-section {
            background: #f8f9fa;
            padding: 30px 20px;
            text-align: center;
            border-bottom: 2px dashed #e0e0e0;
        }
        
        .amount {
            font-size: 48px;
            font-weight: bold;
            color: ${typeColor};
            margin-bottom: 10px;
        }
        
        .status-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            background: ${statusColor}20;
            color: ${statusColor};
            font-weight: 600;
            font-size: 14px;
            text-transform: capitalize;
        }
        
        .details {
            padding: 30px 20px;
        }
        
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .detail-row:last-child {
            border-bottom: none;
        }
        
        .detail-label {
            color: #888;
            font-size: 14px;
        }
        
        .detail-value {
            color: #333;
            font-weight: 600;
            font-size: 14px;
            text-align: right;
            max-width: 60%;
        }
        
        .note-section {
            background: #f9f9f9;
            padding: 15px;
            border-radius: 8px;
            margin-top: 20px;
        }
        
        .note-label {
            color: #888;
            font-size: 12px;
            margin-bottom: 8px;
        }
        
        .note-text {
            color: #333;
            font-size: 14px;
            font-style: italic;
        }
        
        .footer {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #888;
            font-size: 12px;
            border-top: 1px solid #e0e0e0;
        }
        
        .footer-logo {
            font-weight: bold;
            color: #6C63FF;
            margin-bottom: 5px;
        }
        
        .timestamp {
            text-align: center;
            color: #888;
            font-size: 13px;
            padding: 15px 20px;
            background: #fafafa;
        }
    </style>
</head>
<body>
    <div class="receipt">
        <!-- Header -->
        <div class="header">
            <div class="logo">SmartPay</div>
            <div class="tagline">Payment Receipt</div>
        </div>
        
        <!-- Amount Section -->
        <div class="amount-section">
            <div class="amount">₹${formattedAmount}</div>
            <div class="status-badge">${transaction.status === 'completed' ? 'Successful' : transaction.status}</div>
        </div>
        
        <!-- Timestamp -->
        <div class="timestamp">
            ${formattedDate} at ${formattedTime}
        </div>
        
        <!-- Details -->
        <div class="details">
            <div class="detail-row">
                <span class="detail-label">Transaction ID</span>
                <span class="detail-value">${transaction.transactionId}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Transaction Type</span>
                <span class="detail-value">${isIncome ? 'Money Received' : 'Money Sent'}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">From</span>
                <span class="detail-value">${isIncome ? (transaction.senderName || 'External User') : userName}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">To</span>
                <span class="detail-value">${isIncome ? userName : (transaction.recipientName || 'External User')}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Payment Method</span>
                <span class="detail-value">${transaction.paymentMethod || 'SmartPay Wallet'}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Description</span>
                <span class="detail-value">${transaction.title}</span>
            </div>
            
            ${transaction.note ? `
            <div class="note-section">
                <div class="note-label">Note</div>
                <div class="note-text">${transaction.note}</div>
            </div>
            ` : ''}
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-logo">SmartPay</div>
            <div>Secure Digital Payments</div>
            <div style="margin-top: 10px;">
                This is a computer-generated receipt and does not require a signature.
            </div>
        </div>
    </div>
</body>
</html>
    `;
};

export const generateAndShareReceipt = async (
    transaction: Transaction,
    userName: string = 'User',
    format: 'pdf' | 'png' = 'pdf'
): Promise<void> => {
    try {
        console.log(`📄 Generating ${format.toUpperCase()} receipt...`);

        // Generate HTML
        const html = generateReceiptHTML(transaction, userName);

        if (format === 'pdf') {
            // Create PDF
            const { uri } = await Print.printToFileAsync({
                html,
                base64: false
            });

            console.log('✅ PDF generated:', uri);

            // Check if sharing is available
            const isAvailable = await Sharing.isAvailableAsync();

            if (isAvailable) {
                console.log('📤 Opening share dialog...');
                // Share the PDF
                await Sharing.shareAsync(uri, {
                    mimeType: 'application/pdf',
                    dialogTitle: 'Share Receipt as PDF',
                    UTI: 'com.adobe.pdf'
                });
            } else {
                throw new Error('Sharing is not available on this device');
            }
        } else {
            // Create PNG (print to image)
            const { uri, base64 } = await Print.printToFileAsync({
                html,
                base64: false,
                // Use print options to create image-like output
                width: 612, // Standard width for receipt
                height: 792 // Standard height
            });

            console.log('✅ PNG generated:', uri);

            // Check if sharing is available
            const isAvailable = await Sharing.isAvailableAsync();

            if (isAvailable) {
                console.log('📤 Opening share dialog...');
                // Share as image
                await Sharing.shareAsync(uri, {
                    mimeType: 'image/png',
                    dialogTitle: 'Share Receipt as Image',
                    UTI: 'public.png'
                });
            } else {
                throw new Error('Sharing is not available on this device');
            }
        }
    } catch (error) {
        console.error('❌ Error generating/sharing receipt:', error);
        throw error;
    }
};
