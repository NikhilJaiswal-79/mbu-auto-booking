# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name\n
MBU Auto Booking Platform

### 1.2 Application Description

A dedicated auto-rickshaw booking platform exclusively for MBU (Mohan Babu University) students and auto drivers. The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes and payment options.

## 2. Core Features

### 2.1 User Authentication

- Google Authentication for both Students and Auto Drivers
- Role-based access control (Student/Driver)
\n### 2.2 Student Profile Management
\n- Name and MBU ID
- Phone number
- Parent/guardian emergency contact
- Saved home address
- Multiple saved addresses support (Home, Hostel, Relative)

### 2.3 Driver Profile Management

- Name and phone number
- Vehicle number\n
### 2.4 Booking System

#### 2.4.1 Booking Types

- Instant booking
- Scheduled booking (pre-book with date and time)
- Automated bookings based on class timetable (the description about this feature will be given in the next prompt)

#### 2.4.2 Booking Flow

- Select pickup and drop location (auto-filled from saved addresses)
- Choose ride type
- Select payment mode:\n  - Subscription
  - Credits
  - Cash/Online
- Click 'Book Auto' to notify nearby available drivers\n- Option to cancel booking before driver acceptance

#### 2.4.3 Driver Request Interface\n
- Display incoming ride requests with:
  - Pickup location
  - Drop location
  - Distance and estimated fare
  - Payment mode
- Action buttons: Accept Ride / Reject Ride
- Real-time validation to prevent multiple drivers from accepting the same booking

#### 2.4.4 Acceptance Logic\n
- System performs atomic check-and-lock operation on booking status
- Verify booking status is PENDING and not already assigned\n- If booking is available:\n  - Immediately lock the booking\n  - Assign driver to booking
  - Update booking status to CONFIRMED
  - Make booking unavailable to other drivers
  - Notify student with:
    - Driver name
    - Vehicle number
    - Estimated arrival time (30 seconds)
- If booking is already accepted:\n  - Display message: 'This booking has already been accepted by another driver'
  - Remove booking from driver's available requests list

#### 2.4.5 Ride Management\n
- Driver must arrive within 30 seconds after accepting
- Student can cancel booking before driver acceptance
- Student can end the ride upon reaching destination
- Real-time sync between student and driver interfaces
- Update ride history for both student and driver

### 2.5 Payment Modes

#### 2.5.1 Subscription-Based Model

- Monthly/weekly plans for unlimited rides
- Pricing based on distance between home and MBU
- Example plans:
  - ₹999 for 1 month
  - ₹2499 for 3 months
- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)

#### 2.5.2 Credits-Based System

- Purchase ride credits in packages
- Example packages:
  - ₹200 → 10 credits
  - ₹500 → 30 credits
- Each ride consumes one credit
- Low-balance alerts in UI
- Credits never expire
- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)

#### 2.5.3 Cash Payment

- Available for on-the-spot rides or advance bookings
- Applicable for all routes

### 2.6 Address Management

- Students can enter and save home address
- Quick selection of saved addresses during booking
- Support for multiple saved addresses (Home, Hostel, Relative)
\n### 2.7 Ride History

- Maintain complete ride history for students
- Maintain complete ride history for drivers
- Display past bookings with details

### 2.8 Theme Settings

- Light mode and dark mode options
- User can toggle between themes in settings
- Theme preference saved per user account
- Smooth transition animation when switching themes

## 3. Technical Requirements

### 3.1 Development Standards (when you will integrate plug ins)

- Use official SDK or REST API (no platform-specific abstractions)
- Expose all backend and frontend code as editable source files\n- Store all keys and secrets in environment variables (.env) only
- Keep secret-dependent logic in the backend

### 3.2 Local Development
\n- Project must run locally in VS Code
- Standard commands: npm install, npm run dev
- Integration must remain functional when cloned and run outside the platform

### 3.3 Real-time Synchronization

- Changes made on student side must reflect on driver side in real-time\n- Changes made on driver side must reflect on student side in real-time
- Maintain consistent booking status across both interfaces
- Implement atomic operations to prevent race conditions during booking acceptance

## 4. Business Rules

### 4.1 Verification Requirements\n
- All rides must have MBU as either pickup or drop location
\n### 4.2 Booking Cancellation

- Students can cancel bookings only before driver acceptance
- Once driver accepts, cancellation is not allowed
- Cancelled bookings are removed from driver request lists immediately

### 4.3 Driver Assignment

- Notify nearby available drivers for instant bookings
- Auto-assign driver before ride time for scheduled bookings
- Send reminder notifications to assigned drivers
- Prevent multiple drivers from accepting the same booking through atomic locking mechanism

## 5. Design Style

- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds; Dark mode uses deep navy (#0D1B2A) as primary background with muted blue (#2C5F8D) accents
- Layout: Card-based design with clear separation between booking options, ride details, and payment methods; split-screen view for driver-student real-time sync
- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, and clear iconography for ride status indicators
- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress), animated transitions for booking confirmations, prominent call-to-action buttons with hover effects, and theme toggle switch in settings menu