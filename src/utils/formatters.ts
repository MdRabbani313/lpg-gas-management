export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num);
};

export const formatDate = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
};

export const formatDateTime = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateStr;
  }
};

export const generateWhatsAppLink = (params: {
  phone: string;
  partyName: string;
  agencyName: string;
  invoiceNumber?: string;
  amount?: number;
  emptyDue?: number;
  orderNumber?: string;
  type: 'INVOICE' | 'DELIVERY_CONFIRMATION' | 'EMPTY_REMINDER' | 'PAYMENT_REMINDER';
}): string => {
  const cleanPhone = params.phone.replace(/[^0-9]/g, '');
  const targetPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone.slice(-10)}`;

  let message = '';
  if (params.type === 'INVOICE') {
    message = `🔥 *${params.agencyName} - GST Tax Invoice*\n\n` +
      `Dear *${params.partyName}*,\n` +
      `Thank you for your business. Your Tax Invoice *#${params.invoiceNumber}* for *${formatCurrency(params.amount || 0)}* has been generated.\n\n` +
      `📦 Cylinders Delivered: Complete\n` +
      (params.emptyDue !== undefined ? `🔄 Outstanding Empties with you: *${params.emptyDue} units*\n\n` : '\n') +
      `Please ensure payment and prompt return of empty cylinders on next schedule.\n\n` +
      `Regards,\n*${params.agencyName}*`;
  } else if (params.type === 'EMPTY_REMINDER') {
    message = `⚠️ *LPG Cylinder Return Reminder - ${params.agencyName}*\n\n` +
      `Dear *${params.partyName}*,\n` +
      `As per our records, *${params.emptyDue || 0} Empty LPG Cylinder(s)* are currently outstanding with your premises.\n\n` +
      `Kindly keep the empty cylinders ready for pickup during our next vehicle route tomorrow.\n\n` +
      `For queries, please contact our dispatch team.\n*${params.agencyName}*`;
  } else if (params.type === 'PAYMENT_REMINDER') {
    message = `💳 *Payment Reminder - ${params.agencyName}*\n\n` +
      `Dear *${params.partyName}*,\n` +
      `This is a friendly reminder that an outstanding balance of *${formatCurrency(params.amount || 0)}* is due on your LPG account.\n\n` +
      `Please clear the dues via UPI/Bank Transfer at your earliest convenience.\n\n` +
      `Thank you for your cooperation!\n*${params.agencyName}*`;
  } else {
    message = `🚚 *Order Update - ${params.agencyName}*\n\n` +
      `Dear *${params.partyName}*,\n` +
      `Your LPG refill order *#${params.orderNumber}* is currently out for delivery and will arrive shortly.\n\n` +
      `Please have the matching empty cylinders ready for exchange.\n\n` +
      `*${params.agencyName}*`;
  }

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
};
