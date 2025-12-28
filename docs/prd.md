# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name\n
MBU Auto Booking Platform

### 1.2 Application Description
\nA dedicated auto-rickshaw booking platform exclusively for MBU (Mohan Babu University) students and auto drivers. The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes (instant, scheduled, and automated timetable-based bookings), payment options, and intelligent leave/holiday management.

## 2. Core Features

### 2.1 User Authentication

- Google Authentication for both Students and Auto Drivers
- Role-based access control (Student/Driver)

### 2.2 Student Profile Management

- Name and MBU ID
- Phone number
- Parent/guardian emergency contact
- Saved home address
- Multiple saved addresses support (Home, Hostel, Relative)

### 2.3 Driver Profile Management
\n- Name and phone number
- Vehicle number

### 2.4 Booking System

#### 2.4.1 Booking Types\n
- Instant booking\n- Scheduled booking (pre-book with date and time)
- Automated timetable-based bookings (background service)

#### 2.4.2 Booking Flow

- Select pickup and drop location (auto-filled from saved addresses)
- Choose ride type
- Select payment mode:
  - Subscription
  - Credits
  - Cash/Online
- Click 'Book Auto' to notify nearby available drivers
- Option to cancel booking before driver acceptance

#### 2.4.3 Driver Request Interface

- Display incoming ride requests with:
  - Pickup location
  - Drop location
  - Distance and estimated fare
  - Payment mode
  - Ride time (for advance bookings)
- Action buttons: Accept Ride / Reject Ride
- Real-time validation to prevent multiple drivers from accepting the same booking

#### 2.4.4 Acceptance Logic\n
- System performs atomic check-and-lock operation on booking status
- Verify booking status is PENDING and not already assigned
- If booking is available:
  - Immediately lock the booking
  - Assign driver to booking\n  - Update booking status to CONFIRMED
  - Make booking unavailable to other drivers
  - Notify student with:
    - Driver name
    - Vehicle number
    - Estimated arrival time (30 seconds for instant bookings)
- If booking is already accepted:
  - Display message: 'This booking has already been accepted by another driver'
  - Remove booking from driver's available requests list

#### 2.4.5 Ride Management
\n- Driver must arrive within 30 seconds after accepting (for instant bookings)
- Student can cancel booking before driver acceptance
- Once driver arrives and ride is in progress, student sees 'Complete Ride' button
- Student clicks 'Complete Ride' upon reaching destination to end the ride
- System updates ride status to COMPLETED
- Ride details automatically added to ride history for both student and driver
- Real-time sync between student and driver interfaces

### 2.5 Automated Timetable-Based Booking

#### 2.5.1 Core Principle

- Once student completes initial setup (login, save address, upload timetable, configure settings), auto booking happens automatically every day
- No daily confirmation required from student
- No repeated actions needed
- System operates as a background service

#### 2.5.2 Timetable Upload and Extraction\n
- Students can upload college timetable (PDF or image format)
- Alternatively, students can manually enter weekly schedule
- System uses Gemini AI to extract:\n  - First class start time for each day
  - Last class end time for each day
  - Days of the week (Monday to Friday)
- Ignore empty slots at the beginning or end of the day
- Ignore lunch breaks and empty slots in between classes
- Example: If Thursday timetable shows slots until 04:45 PM but last class ends at 03:45 PM, system records 03:45 PM as college end time

#### 2.5.3 Ride Timing Configuration

- Students define timing offsets in settings menu:
  - Morning Ride Offset: How many minutes before first class should auto arrive at home
  - Evening Ride Offset: How many minutes after last class should auto arrive at college
- Ride timing calculation:\n  - Morning Ride Time = First Class Start Time − Morning Ride Offset
  - Evening Ride Time = Last Class End Time + Evening Ride Offset
\n#### 2.5.4 Automatic Daily Booking Logic\n
- Nightly scheduled job runs every day at 8:00 PM
- For each eligible student, system:
  1. Checks timetable for next day
  2. Verifies next day is not:
     - A leave day (student-added leave)
     - An official holiday (from academic calendar)
     - Saturday or Sunday (default holidays)
  3. Automatically creates advance bookings for:
     - Morning ride (Home → MBU)
     - Evening ride (MBU → Home)
  4. Sets booking status to PENDING
  5. Marks bookings as 'Advance Auto-Generated Booking'

#### 2.5.5 Payment Method Selection for Auto Bookings

- Students set default payment method in settings:
  - Subscription (if active)
  - Credits
  - Cash/Online
- Payment selection logic:
  - If Subscription is active → use subscription\n  - Else if Credits are available → use credits
  - Else → fallback to cash/online

### 2.6 Leave and Holiday Management\n
#### 2.6.1 Student Leave Feature

- Students access 'Manage Leaves' option in settings menu or main navigation
- Leave management interface displays:
  - Calendar view showing current month
  - List of previously added leave dates
  - 'Add Leave' button\n- Leave options:
  - Single day leave: Select date from calendar
  - Date range leave: Select start date and end date
- Students can view, edit, or delete existing leave entries
- On leave days:
  - No auto bookings generated
  - No driver requests sent

#### 2.6.2 AI-Based Holiday Detection

- Students access 'Upload Academic Calendar' option in settings menu
- Upload interface allows PDF file selection
- PDF contains monthly calendars in tabular format with dates in rows
- After upload, system displays 'Extract Holidays' button
- Gemini AI scans the calendar PDF and automatically:
  - Identifies dates marked as holidays
  - Marks those dates as official holidays in the system
  - Displays extracted holiday list for student review\n- Students can view extracted holidays in 'Holidays' section under settings
- On official holidays:
  - No auto bookings generated\n  - Saturday and Sunday are default holidays

### 2.7 Driver Side – Night Advance Requests

#### 2.7.1 Driver Notification Flow

- At 8:00 PM, drivers receive list of next-day ride requests
- Each request displays:\n  - Pickup location
  - Drop location
  - Ride time
  - Distance and estimated fare
  - Payment mode

#### 2.7.2 Driver Acceptance Rules

- Drivers can:
  - Accept request\n  - Ignore request
  - Reject request
- Once driver accepts:
  - Booking assigned to that driver
  - Status updated to CONFIRMED
  - Booking removed from other drivers' lists
  - Student receives confirmation notification

### 2.8 Payment Modes\n
#### 2.8.1 Subscription-Based Model

- Monthly/weekly plans for unlimited rides
- Pricing based on distance between home and MBU
- Example plans:\n  - ₹999 for 1 month
  - ₹2499 for 3 months
- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)
\n#### 2.8.2 Credits-Based System
\n- Purchase ride credits in packages\n- Example packages:
  - ₹200 → 10 credits
  - ₹500 → 30 credits
- Each ride consumes one credit
- Low-balance alerts in UI
- Credits never expire
- Applicable only for home-to-MBU and MBU-to-home routes\n- Online payment only (dummy payment page)

#### 2.8.3 Cash Payment\n
- Available for on-the-spot rides or advance bookings
- Applicable for all routes

### 2.9 Address Management

- Students can enter and save home address
- Quick selection of saved addresses during booking
- Support for multiple saved addresses (Home, Hostel, Relative)

### 2.10 Ride History

- Maintain complete ride history for students
- Maintain complete ride history for drivers
- Display past bookings with details\n- Ride history automatically updated when student clicks 'Complete Ride'\n- History shows ride status: Completed, Cancelled, or In Progress

### 2.11 Theme Settings

- Light mode and dark mode options\n- User can toggle between themes in settings
- Theme preference saved per user account
- Smooth transition animation when switching themes

## 3. Technical Requirements

### 3.1 Development Standards

- Use official SDK or REST API (no platform-specific abstractions)
- Expose all backend and frontend code as editable source files
- Store all keys and secrets in environment variables (.env) only
- Keep secret-dependent logic in the backend
\n### 3.2 Local Development
\n- Project must run locally in VS Code
- Standard commands: npm install, npm run dev
- Integration must remain functional when cloned and run outside the platform

### 3.3 Gemini API Integration Setup

- Obtain Gemini API key from Google AI Studio (https://aistudio.google.com/app/apikey)
- Create .env file in project root directory
- Add the following line to .env file:
  - GEMINI_API_KEY=your_api_key_here
- Replace 'your_api_key_here' with actual API key from Google AI Studio
- Ensure .env file is added to .gitignore to prevent key exposure
- Backend code should read API key from environment variable using process.env.GEMINI_API_KEY
- Use Gemini API for:
  - Timetable extraction from uploaded PDF/image files
  - Academic calendar parsing to extract holiday dates
- API endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
- Include API key in request headers: x-goog-api-key: YOUR_API_KEY\n- Never hardcode API key in source files

### 3.4 Real-time Synchronization
\n- Changes made on student side must reflect on driver side in real-time
- Changes made on driver side must reflect on student side in real-time
- Maintain consistent booking status across both interfaces
- Implement atomic operations to prevent race conditions during booking acceptance

### 3.5 Scheduled Background Jobs

- Implement nightly scheduled job at 8:00 PM for automatic booking generation
- Job must check timetables, leaves, and holidays for all eligible students
- Generate advance bookings and notify drivers\n\n### 3.6 AI Integration\n
- Integrate Gemini AI via API key for:
  - Timetable extraction from PDF/image uploads
  - Academic calendar parsing for holiday detection
- Ensure accurate extraction of class timings and holiday dates
- Handle API rate limits and error responses gracefully

## 4. Business Rules

### 4.1 Verification Requirements

- All rides must have MBU as either pickup or drop location
\n### 4.2 Booking Cancellation\n
- Students can cancel bookings only before driver acceptance
- Once driver accepts, cancellation is not allowed
- Cancelled bookings are removed from driver request lists immediately

### 4.3 Driver Assignment

- Notify nearby available drivers for instant bookings
- Auto-assign driver before ride time for scheduled bookings
- Send reminder notifications to assigned drivers
- Prevent multiple drivers from accepting the same booking through atomic locking mechanism

### 4.4 Automated Booking Rules

- Auto bookings generated only for weekdays (Monday to Friday)
- Saturday and Sunday are default holidays
- No bookings generated on student leave days or official holidays
- Students must complete initial setup (address, timetable, settings) for auto booking to activate

### 4.5 Ride Completion Rules

- 'Complete Ride' button appears only after ride status changes to IN_PROGRESS
- Only student can mark ride as completed
- Once completed, ride cannot be reopened or modified
- Completed rides automatically appear in ride history with timestamp

## 5. Design Style

- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds; Dark mode uses deep navy (#0D1B2A) as primary background with muted blue (#2C5F8D) accents
- Layout: Card-based design with clear separation between booking options, ride details, and payment methods; split-screen view for driver-student real-time sync; dedicated settings section for timetable upload, leave management, holiday extraction, and payment preferences
- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, and clear iconography for ride status indicators
- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress/Completed), animated transitions for booking confirmations, prominent 'Complete Ride' button with confirmation dialog, theme toggle switch in settings menu, calendar interface for leave and holiday management, and 'Extract Holidays' action button after academic calendar upload