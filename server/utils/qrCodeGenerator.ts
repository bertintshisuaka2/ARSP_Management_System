import QRCode from 'qrcode';

export interface PurchaseOrderQRData {
  orderId: number;
  orderNumber: string;
  companyId: number;
  totalAmount: number;
  arspFee: number;
  orderDate: Date;
}

/**
 * Generate QR code data URL for a purchase order
 * @param data Purchase order data to encode
 * @returns Data URL string for the QR code image
 */
export async function generatePurchaseOrderQRCode(data: PurchaseOrderQRData): Promise<string> {
  // Create a JSON string with order information
  const qrData = JSON.stringify({
    id: data.orderId,
    orderNumber: data.orderNumber,
    companyId: data.companyId,
    totalAmount: data.totalAmount,
    arspFee: data.arspFee,
    orderDate: data.orderDate.toISOString(),
    verificationUrl: `https://arsp-system.com/verify/${data.orderNumber}`,
  });

  try {
    // Generate QR code as data URL
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    return qrCodeDataURL;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Verify QR code data
 * @param qrData The QR code data string to verify
 * @returns Parsed purchase order data
 */
export function verifyQRCodeData(qrData: string): PurchaseOrderQRData | null {
  try {
    const parsed = JSON.parse(qrData);
    return {
      orderId: parsed.id,
      orderNumber: parsed.orderNumber,
      companyId: parsed.companyId,
      totalAmount: parsed.totalAmount,
      arspFee: parsed.arspFee,
      orderDate: new Date(parsed.orderDate),
    };
  } catch (error) {
    console.error('Error verifying QR code data:', error);
    return null;
  }
}
