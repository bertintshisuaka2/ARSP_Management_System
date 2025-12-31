# ARSP Purchase Order Monitoring System

A centralized web-based system for the **Agence de Régulation du Secteur Privé (ARSP)** to monitor in real-time all "Bon de Commande" (purchase orders) from mining companies in Lualaba province, Democratic Republic of Congo, and automatically collect 15% regulatory fees from each transaction.

## Overview

The ARSP Monitoring System provides a comprehensive platform for tracking purchase orders from major mining companies including:

- **TFM** - Tenke Fungurume Mining
- **KCC** - Kamoto Copper Company
- **KAMOA** - Kamoa Copper
- **MMG** - MMG Kinsevere
- **MMI** - Mutanda Mining
- **METACOL** - Metacol Mining
- **SICOMINES** - Sicomines
- **BOSS** - Boss Mining
- **RUASHI** - Ruashi Mining

And more companies operating in the Lualaba region.

## Key Features

### Company Management
- Register and manage mining companies
- Track company contact information and locations
- Monitor company status (active/inactive)

### Purchase Order Monitoring
- Real-time tracking of all Bon de Commande
- Automatic 15% ARSP fee calculation on every purchase order
- Detailed order information including description, amounts, and dates
- Order status tracking (pending, approved, paid, cancelled)

### Fee Collection & Payment Tracking
- Automatic fee calculation (15% of total order amount)
- Payment status monitoring (unpaid, partial, paid)
- Payment recording with reference numbers and methods
- Real-time dashboard statistics

### Dashboard & Analytics
- Overview of active companies
- Total purchase orders count
- Total ARSP fees calculated
- Fees collected vs pending
- Real-time monitoring of payment status

## Technology Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4
- **Backend**: Express 4 + tRPC 11
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth
- **UI Components**: shadcn/ui

## System Requirements

- Node.js 22.x
- pnpm package manager
- MySQL/TiDB database

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd arsp-monitoring-system
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Database setup**
   ```bash
   pnpm db:push
   ```

4. **Seed initial companies**
   ```bash
   node seed-companies.mjs
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

The application will be available at `http://localhost:3000`

## Usage Guide

### For ARSP Administrators

1. **Login**: Sign in using your Manus OAuth credentials

2. **View Dashboard**: Access real-time statistics on the main dashboard
   - Active companies count
   - Total purchase orders
   - Total ARSP fees
   - Fees collected and pending

3. **Manage Companies**:
   - Navigate to "Mining Companies" page
   - Add new companies with code, name, location, and contact details
   - Edit or deactivate existing companies

4. **Monitor Purchase Orders**:
   - Navigate to "Purchase Orders" page
   - View all Bon de Commande with automatic 15% fee calculation
   - Create new purchase orders by selecting company and entering details
   - Edit order status and payment status
   - View detailed order information

5. **Track Payments**:
   - Navigate to "Fee Payments" page
   - View pending and paid orders
   - Record payments received with reference numbers
   - System automatically updates payment status (unpaid → partial → paid)

## Database Schema

### Companies Table
- Company information (name, code, location)
- Contact details (person, email, phone)
- Status (active/inactive)

### Purchase Orders Table
- Order number (unique identifier)
- Company reference
- Description of parts/items
- Total amount (stored in cents)
- ARSP fee (15% of total, stored in cents)
- Order date
- Status (pending, approved, paid, cancelled)
- Payment status (unpaid, partial, paid)

### Payments Table
- Purchase order reference
- Payment amount (stored in cents)
- Payment date and method
- Reference number
- Recorded by user

### Users Table
- OAuth authentication data
- User roles (admin/user)
- Login tracking

## Fee Calculation

The system automatically calculates **15% ARSP regulatory fees** on every purchase order:

```
ARSP Fee = Total Order Amount × 0.15
```

Example:
- Purchase Order Amount: $100,000.00
- ARSP Fee (15%): $15,000.00

All amounts are stored in cents to avoid decimal precision issues.

## Security & Access Control

- **Authentication**: Manus OAuth integration
- **Role-based Access**: Admin-only access to all features
- **Session Management**: Secure cookie-based sessions
- **Database Security**: Prepared statements and ORM protection

## Regulatory Compliance

This system is designed to comply with DRC mining regulations requiring ARSP to collect 15% fees from all mining company purchase orders in the Lualaba province region.

## Support & Maintenance

For system support, technical issues, or feature requests, please contact the ARSP IT department.

## License

© 2025 ARSP - Agence de Régulation du Secteur Privé  
Democratic Republic of Congo | Lualaba Province

---

**Built for**: Agence de Régulation du Secteur Privé (ARSP)  
**Region**: Lualaba Province, Democratic Republic of Congo  
**Purpose**: Centralized monitoring and collection of 15% regulatory fees from mining company purchase orders
