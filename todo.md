# ARSP Monitoring System - Project TODO

## Core Features

### Database Schema
- [x] Create companies table (TFM, KCC, KAMOA, MMG, MMI, METACOL, and additional companies)
- [x] Create purchase orders (Bon de Commande) table with all required fields
- [x] Create payments/fees table to track 15% collections
- [x] Add proper relationships between tables

### Backend API
- [x] Company management procedures (list, create, update, delete)
- [x] Purchase order procedures (list, create, update, delete, search)
- [x] Fee calculation procedure (automatic 15% calculation)
- [x] Payment tracking procedures
- [x] Dashboard statistics procedures (total orders, total fees, pending payments)
- [x] Real-time monitoring procedures

### Frontend - Admin Dashboard
- [x] Dashboard layout with sidebar navigation
- [x] Home/Overview page with key metrics and statistics
- [x] Companies management page (list, add, edit, delete companies)
- [x] Purchase orders page with real-time monitoring
- [x] Purchase order creation form
- [x] Fee collection tracking page
- [x] Payment status management
- [ ] Reports and analytics page

### Real-time Features
- [x] Real-time purchase order updates
- [x] Automatic 15% fee calculation on order creation
- [x] Fee collection status tracking
- [ ] Alert system for pending payments

### Additional Features
- [ ] Search and filter purchase orders by company, date, status
- [ ] Export reports (CSV/PDF)
- [ ] Role-based access control (admin users)
- [ ] Audit trail for all transactions

## Design & UX
- [x] Choose color scheme and branding for ARSP
- [x] Implement responsive design
- [x] Add loading states and error handling
- [x] Create empty states for tables

## Testing & Deployment
- [x] Test all CRUD operations
- [x] Test fee calculation accuracy
- [x] Test real-time monitoring
- [x] Create checkpoint for deployment

## New Features - Bilingual & Hero Image
- [x] Implement bilingual system (French/English)
- [x] Add language switcher component
- [x] Translate all UI text to French
- [x] Generate hero image of mining in Lualaba
- [x] Add hero image to landing page

## DIVALASER Branding
- [x] Add DIVALASER SOFTWARE SOLUTION hero section
- [x] Add Bertin Tshisuaka photo
- [x] Add "Developed by Bertin Tshisuaka" credit
- [x] Update branding throughout the application

## Photo Update
- [x] Replace Bertin Tshisuaka photo with new professional photo

## UI Color Update
- [x] Change "Learn More" button to yellow vanilla cream color

## Page Background Color Update
- [x] Change landing page background to yellow vanilla cream color

## Advanced Features
- [x] Monthly reports generation (HTML export)
- [x] Advanced search and filters (date range, company, payment status)
- [x] Backend procedures for report generation
- [x] Frontend Reports page with export functionality
- [x] Reports navigation menu item added
- [x] Notification system for new orders and payments (using built-in notifyOwner API)

## Multi-Tenant System & QR Code Generation
- [x] Add company user role (separate from admin)
- [x] Update user schema to link users to specific companies
- [x] Create company-specific dashboard with role-based access
- [x] Allow companies to create their own purchase orders
- [x] ARSP admin can view all orders from all companies in real-time
- [x] Generate unique QR code for each purchase order automatically
- [x] Display QR code on purchase order details dialog
- [x] QR code verification utility functions
- [x] Update permissions: companies can only see their own orders, ARSP sees all
- [x] Company-specific dashboard statistics

## PIN-Based Authentication System
- [x] Add PIN field to companies table
- [x] Assign unique 4-digit PINs to each company (1231, 1232, 1234, 1235, 1236, 1237, etc.)
- [x] Create PIN login page for companies
- [x] Implement PIN verification backend procedure
- [x] Update company seed data with PINs
- [x] Create simple PIN entry interface
- [x] Redirect to company dashboard after successful PIN login

## Enhanced Real-Time Monitoring
- [x] Verify company PIN login creates proper session
- [x] Ensure companies can only create orders (not see ARSP admin features)
- [x] Add real-time auto-refresh to ARSP dashboard when new orders are created (5-second intervals)
- [x] Add real-time auto-refresh to Purchase Orders page (5-second intervals)
- [x] Test complete flow: Company logs in with PIN → Creates order → ARSP sees it immediately
- [x] Add "Company Login (PIN)" button to home page hero section

## Personalized Company Dashboard
- [x] Store company session data after PIN login
- [x] Create company-specific welcome message with company name
- [x] Build dedicated company dashboard showing only their statistics
- [x] Show company-specific purchase orders only
- [ ] Customize navigation to show only company-relevant pages (optional enhancement)
- [ ] Display company logo/name in header (optional enhancement)
- [ ] Add company profile section (optional enhancement)

## ARSP Administrator PIN Login
- [x] Add ARSP admin PIN (0222) to system
- [x] Update PIN login to support both company and ARSP admin PINs
- [x] ARSP admin sees all companies' transactions
- [x] ARSP admin can monitor all 15% fee collections
- [x] Add ARSP admin role to session management

## Bug Fixes
- [ ] Fix PIN login not displaying company name on dashboard
- [ ] Debug session storage and retrieval
- [ ] Verify company data is returned from loginWithPin procedure
- [ ] Test complete login flow from PIN entry to personalized dashboard

## PIN Login Error Fix
- [x] Verify PINs are stored in database
- [x] Check if companies have PIN values
- [x] Update companies with correct PINs
- [x] Test PIN login after fix

## Company Welcome Page Not Showing
- [x] Investigate why company welcome message not displaying after PIN login
- [x] Identified issue: Dashboard requires OAuth authentication, redirecting PIN users to login
- [x] Fix: Make Dashboard accessible without OAuth for PIN-authenticated users
- [x] Update DashboardLayout to check for PIN session before requiring OAuth
- [x] Fix OAuth auto-redirect that overrides PIN session (attempted)
- [x] Debug why PIN session still gets redirected after brief display
- [x] Implement complete separation of PIN and OAuth authentication flows
- [x] Create dedicated auth check that prioritizes PIN session over OAuth
- [x] Remove OAuth dependency when PIN session exists (frontend)
- [x] Implement backend server-side session for PIN authentication
- [x] Update tRPC context to recognize PIN sessions
- [x] Modify protectedProcedure to accept PIN sessions
- [x] Test METACOL and other company logins work without redirect

## UI Improvements
- [x] Move logout button from sidebar bottom to top right header
- [x] Add user profile dropdown in top right corner

## Dashboard Styling Updates
- [x] Apply yellow vanilla cream background to all dashboard pages
- [x] Generate unique mining photos for each company
- [x] Add company-specific hero images to personalized dashboards
- [x] Ensure consistent color scheme across all pages

## Authentication Error Fix
- [x] Fix "Please login (10001)" error on dashboard
- [x] Update dashboard.stats procedure to work with PIN sessions
- [x] Ensure all dashboard queries recognize PIN authentication
- [x] Fix "Invalid PIN" error - verify PINs in database
- [x] Prevent "Please login" errors by disabling queries when not authenticated
- [ ] Test complete login flow with company PINs

## Authentication Redirect Fix
- [x] Add automatic redirect from dashboard to login page when not authenticated
- [x] Implement auth guard on protected routes (Dashboard, PurchaseOrders, Companies, Payments, Reports)
- [x] Show loading state while checking authentication
