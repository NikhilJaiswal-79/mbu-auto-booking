# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name

MBU Auto Booking Platform

### 1.2 Application Description

A dedicated auto-rickshaw booking platform exclusively for MBU (Mohan Babu University) students and auto drivers. The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes and payment options.

## 2. Core Features

### 2.1 User Authentication

- Google Authentication for both Students and Auto Drivers
- Role-based access control (Student/Driver)
  \n### 2.2 Student Profile Management
- Name and MBU ID
- Phone number
- Parent/guardian emergency contact
- Saved home address
- Multiple saved addresses support (Home, Hostel, Relative)

### 2.3 Driver Profile Management

- Name and phone number
- Vehicle number
  \n### 2.4 Booking System
  \n#### 2.4.1 Booking Types
- Instant booking
- Scheduled booking (pre-book with date and time)
- Automated bookings based on class timetable (the description about this feature will be given in the next prompt)

#### 2.4.2 Booking Flow

- Select pickup and drop location (auto-filled from saved addresses)
- Choose ride type\n- Select payment mode:\n  - Subscription
  - Credits
  - Cash/Online
- Click 'Book Auto' to notify nearby available drivers

#### 2.4.3 Driver Request Interface

- Display incoming ride requests with:\n  - Pickup location
  - Drop location
  - Distance and estimated fare
  - Payment mode
- Action buttons: Accept Ride / Reject Ride
  \n#### 2.4.4 Acceptance Logic
- System checks if booking status is PENDING
- Assign driver to booking
- Update booking status to CONFIRMED
- Make booking unavailable to other drivers
- Notify student with:\n  - Driver name
  - Vehicle number
  - Estimated arrival time (30 seconds)\n

#### 2.4.5 Ride Management

- Driver must arrive within 30 seconds after accepting\n- Student can end the ride upon reaching destination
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
- Credits never expire\n- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)\n

#### 2.5.3 Cash Payment

- Available for on-the-spot rides or advance bookings
- Applicable for all routes\n\n### 2.6 Address Management
- Students can enter and save home address
- Quick selection of saved addresses during booking
- Support for multiple saved addresses (Home, Hostel, Relative)

### 2.7 Ride History

- Maintain complete ride history for students\n- Maintain complete ride history for drivers
- Display past bookings with details

## 3. Technical Requirements

### 3.1 Development Standards (when you will integrate plug ins)

- Use official SDK or REST API (no platform-specific abstractions)
- Expose all backend and frontend code as editable source files
- Store all keys and secrets in environment variables (.env) only
- Keep secret-dependent logic in the backend
  \n### 3.2 Local Development
- Project must run locally in VS Code\n- Standard commands: npm install, npm run dev
- Integration must remain functional when cloned and run outside the platform

### 3.3 Real-time Synchronization

- Changes made on student side must reflect on driver side in real-time
- Changes made on driver side must reflect on student side in real-time
- Maintain consistent booking status across both interfaces

## 4. Business Rules

### 4.1 Verification Requirements

- All rides must have MBU as either pickup or drop location
- \n### 4.3 Driver Assignment
- Notify nearby available drivers for instant bookings
- Auto-assign driver before ride time for scheduled bookings
- Send reminder notifications to assigned drivers

## 5. Design Style

- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds
- Layout: Card-based design with clear separation between booking options, ride details, and payment methods; split-screen view for driver-student real-time sync
- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, and clear iconography for ride status indicators
- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress), animated transitions for booking confirmations, and prominent call-to-action buttons with hover effects
