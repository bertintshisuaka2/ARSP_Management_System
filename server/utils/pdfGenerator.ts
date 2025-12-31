export interface MonthlyReportData {
  year: number;
  month: number;
  startDate: Date;
  endDate: Date;
  totalOrders: number;
  totalAmount: number;
  totalFees: number;
  totalPaid: number;
  pendingFees: number;
  paidOrdersCount: number;
  partialOrdersCount: number;
  unpaidOrdersCount: number;
  orders: any[];
}

export function generateMonthlyReportHTML(data: MonthlyReportData): string {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 40px;
      color: #333;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
    }
    .logo {
      font-size: 24px;
      font-weight: bold;
      color: #2563eb;
    }
    .title {
      font-size: 20px;
      margin-top: 10px;
    }
    .subtitle {
      color: #666;
      margin-top: 5px;
    }
    .summary {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin: 30px 0;
    }
    .summary-card {
      border: 1px solid #e5e7eb;
      padding: 15px;
      border-radius: 8px;
      background: #f9fafb;
    }
    .summary-card h3 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #666;
    }
    .summary-card .value {
      font-size: 24px;
      font-weight: bold;
      color: #2563eb;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th {
      background: #2563eb;
      color: white;
      padding: 12px;
      text-align: left;
      font-size: 12px;
    }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #e5e7eb;
      font-size: 11px;
    }
    tr:hover {
      background: #f9fafb;
    }
    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: bold;
    }
    .status-paid {
      background: #d1fae5;
      color: #065f46;
    }
    .status-partial {
      background: #fef3c7;
      color: #92400e;
    }
    .status-unpaid {
      background: #fee2e2;
      color: #991b1b;
    }
    .footer {
      margin-top: 40px;
      text-align: center;
      font-size: 10px;
      color: #666;
      border-top: 1px solid #e5e7eb;
      padding-top: 20px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">ARSP - Agence de Régulation du Secteur Privé</div>
    <div class="title">Monthly Purchase Order Report</div>
    <div class="subtitle">${monthNames[data.month - 1]} ${data.year}</div>
    <div class="subtitle">Democratic Republic of Congo - Lualaba Province</div>
  </div>

  <div class="summary">
    <div class="summary-card">
      <h3>Total Purchase Orders</h3>
      <div class="value">${data.totalOrders}</div>
    </div>
    <div class="summary-card">
      <h3>Total Order Amount</h3>
      <div class="value">${formatCurrency(data.totalAmount)}</div>
    </div>
    <div class="summary-card">
      <h3>Total ARSP Fees (15%)</h3>
      <div class="value">${formatCurrency(data.totalFees)}</div>
    </div>
    <div class="summary-card">
      <h3>Fees Collected</h3>
      <div class="value">${formatCurrency(data.totalPaid)}</div>
    </div>
    <div class="summary-card">
      <h3>Pending Fees</h3>
      <div class="value">${formatCurrency(data.pendingFees)}</div>
    </div>
    <div class="summary-card">
      <h3>Payment Status</h3>
      <div style="font-size: 12px; margin-top: 5px;">
        Paid: ${data.paidOrdersCount} | Partial: ${data.partialOrdersCount} | Unpaid: ${data.unpaidOrdersCount}
      </div>
    </div>
  </div>

  <h2 style="margin-top: 40px;">Purchase Orders Details</h2>
  <table>
    <thead>
      <tr>
        <th>Order #</th>
        <th>Date</th>
        <th>Company</th>
        <th>Description</th>
        <th>Amount</th>
        <th>ARSP Fee</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${data.orders.map(order => `
        <tr>
          <td>${order.orderNumber}</td>
          <td>${formatDate(order.orderDate)}</td>
          <td>${order.companyId}</td>
          <td>${order.description}</td>
          <td>${formatCurrency(order.totalAmount)}</td>
          <td>${formatCurrency(order.arspFee)}</td>
          <td>
            <span class="status-badge status-${order.paymentStatus}">
              ${order.paymentStatus.toUpperCase()}
            </span>
          </td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <p><strong>Powered by DIVALASER SOFTWARE SOLUTION | Developed by Bertin Tshisuaka</strong></p>
    <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
  </div>
</body>
</html>
  `;

  return html;
}
