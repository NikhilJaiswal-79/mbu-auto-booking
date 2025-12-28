# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name
\nMBU Auto Booking Platform

### 1.2 Application Description

A dedicated auto-rickshaw booking platform exclusively for MBU (Mohan Babu University) students and auto drivers. The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes (instant, scheduled, and automated timetable-based bookings), payment options, intelligent leave/holiday management, and real-time chat communication between students and drivers.

## 2. Core Features

### 2.1 User Authentication

- Google Authentication for both Students and Auto Drivers
- Role-based access control (Student/Driver)
\n### 2.2 Student Profile Management

- Name and MBU ID
- Phone number\n- Parent/guardian emergency contact
- Saved home address
- Multiple saved addresses support (Home, Hostel, Relative)

### 2.3 Driver Profile Management
\n- Name and phone number
- Vehicle number
\n### 2.4 Booking System

#### 2.4.1 Booking Types

- Instant booking\n- Scheduled booking (pre-book with date and time)
- Automated timetable-based bookings (background service)

#### 2.4.2 Booking Flow

- Select pickup and drop location (auto-filled from saved addresses)
- Choose ride type\n- Select payment mode:\n  - Subscription\n  - Credits
  - Cash/Online
- Click 'Book Auto' to notify nearby available drivers
- Option to cancel booking before driver acceptance
\n#### 2.4.3 Driver Request Interface

- Display incoming ride requests with:
  - Pickup location\n  - Drop location
  - Distance and estimated fare
  - Payment mode
  - Ride time (for advance bookings)
- Action buttons: Accept Ride / Reject Ride\n- Real-time validation to prevent multiple drivers from accepting the same booking

#### 2.4.4 Acceptance Logic

- System performs atomic check-and-lock operation on booking status
- Verify booking status is PENDING and not already assigned\n- If booking is available:\n  - Immediately lock the booking
  - Assign driver to booking
  - Update booking status to CONFIRMED
  - Make booking unavailable to other drivers
  - Notify student with:\n    - Driver name
    - Vehicle number
    - Driver phone number (displayed prominently as clickable link)
    - Estimated arrival time (30 seconds for instant bookings)
    - Chat button (enabled immediately)\n  - Notify driver with:
    - Student name
    - Student phone number (displayed prominently as clickable link)\n    - Chat button (enabled immediately)
  - Enable chat functionality between student and driver
  - **Student Dashboard Display (after driver acceptance):**
    - Driver name and vehicle number
    - Driver phone number as clickable link with call icon
    - Chat button with unread message badge
    - Complete Ride button\n    - Cancel Ride option (disabled after acceptance)
  - **Driver Dashboard Display (after acceptance):**
    - Student name\n    - Student phone number as clickable link with call icon
    - Chat button with unread message badge
    - Ride status indicator\n- If booking is already accepted:
  - Display message: 'This booking has already been accepted by another driver'
  - Remove booking from driver's available requests list
\n#### 2.4.5 Ride Management

- Driver must arrive within 30 seconds after accepting (for instant bookings)
- Student can cancel booking before driver acceptance
- Once driver arrives and ride is in progress, student sees 'Complete Ride' button
- Student clicks 'Complete Ride' upon reaching destination to end the ride
- System updates ride status to COMPLETED
- Ride details automatically added to ride history for both student and driver
- Real-time sync between student and driver interfaces
- Chat functionality remains active until ride is completed

### 2.5 Chat Communication System

#### 2.5.1 Chat Activation

- Chat feature activates automatically when driver accepts a ride and booking status changes to CONFIRMED
- Chat button appears prominently on both student and driver dashboards immediately after confirmation
- Chat interface appears for both student and driver\n- Chat remains active throughout the ride duration
- Chat history is preserved in ride history after completion

#### 2.5.2 Chat Interface

- Real-time messaging between student and assigned driver
- Display contact information:\n  - Student view: Driver name and phone number at top of chat (clickable for calling)
  - Driver view: Student name and phone number at top of chat (clickable for calling)
- Message input field with send button
- Timestamp for each message
- Read receipts for delivered messages
- Notification badges for unread messages
\n#### 2.5.3 Chat Features

- Text messaging only\n- Character limit: 500 characters per message
- Auto-scroll to latest message
- Message history accessible in ride history
- Chat disabled after ride completion
\n#### 2.5.4 Contact Information Display

- Phone numbers displayed prominently in chat header
- Click-to-call functionality for quick phone contact
- Contact information visible only for active/confirmed rides
- **Phone number displayed as clickable link on both student and driver dashboards once booking is confirmed**
- **Dashboard shows driver/student phone number next to chat button for easy access**
- **Phone number appears immediately after driver accepts the ride**
- **Both chat button and phone number remain visible throughout ride duration**
- Information hidden after ride completion for privacy

### 2.6 Automated Timetable-Based Booking

#### 2.6.1 Core Principle

- Once student completes initial setup (login, save address, upload timetable, configure settings), auto booking happens automatically every day\n- No daily confirmation required from student
- No repeated actions needed\n- System operates as a background service

#### 2.6.2 Timetable Upload and Extraction

- Students can upload college timetable (PDF or image format)
- Alternatively, students can manually enter weekly schedule
- System uses Gemini AI to extract:\n  - First class start time for each day
  - Last class end time for each day
  - Days of the week (Monday to Friday)\n- Ignore empty slots at the beginning or end of the day
- Ignore lunch breaks and empty slots in between classes
- Example: If Thursday timetable shows slots until 04:45 PM but last class ends at 03:45 PM, system records 03:45 PM as college end time

#### 2.6.3 Ride Timing Configuration

- Students define timing offsets in settings menu:
  - Morning Ride Offset: How many minutes before first class should auto arrive at home
  - Evening Ride Offset: How many minutes after last class should auto arrive at college
- Ride timing calculation:
  - Morning Ride Time = First Class Start Time − Morning Ride Offset
  - Evening Ride Time = Last Class End Time + Evening Ride Offset
\n#### 2.6.4 Automatic Daily Booking Logic

- Nightly scheduled job runs every day at 8:00 PM\n- For each eligible student, system:
  1. Checks timetable for next day
  2. Verifies next day is not:\n     - A leave day (student-added leave)
     - An official holiday (from academic calendar)
     - Saturday or Sunday (default holidays)
  3. Automatically creates advance bookings for:\n     - Morning ride (Home → MBU)\n     - Evening ride (MBU → Home)
  4. Sets booking status to PENDING\n  5. Marks bookings as 'Advance Auto-Generated Booking'\n\n#### 2.6.5 Payment Method Selection for Auto Bookings

- Students set default payment method in settings:\n  - Subscription (if active)
  - Credits
  - Cash/Online
- Payment selection logic:
  - If Subscription is active → use subscription\n  - Else if Credits are available → use credits
  - Else → fallback to cash/online

### 2.7 Leave and Holiday Management

#### 2.7.1 Student Leave Feature

- Students access 'Manage Leaves' option in settings menu or main navigation
- Leave management interface displays:
  - Calendar view showing current month
  - List of previously added leave dates
  - 'Add Leave' button
- Leave options:
  - Single day leave: Select date from calendar\n  - Date range leave: Select start date and end date
- Students can view, edit, or delete existing leave entries
- On leave days:
  - No auto bookings generated
  - No driver requests sent
\n#### 2.7.2 AI-Based Holiday Detection

- Students access 'Upload Academic Calendar' option in settings menu\n- Upload interface allows PDF file selection
- PDF contains monthly calendars in tabular format with dates in rows
- After upload, system displays 'Extract Holidays' button
- Gemini AI scans the calendar PDF and automatically:
  - Identifies dates marked as holidays
  - Marks those dates as official holidays in the system
  - Displays extracted holiday list for student review
- Students can view extracted holidays in 'Holidays' section under settings
- On official holidays:
  - No auto bookings generated
  - Saturday and Sunday are default holidays
\n### 2.8 Driver Side – Night Advance Requests

#### 2.8.1 Driver Notification Flow

- At 8:00 PM, drivers receive list of next-day ride requests
- Each request displays:
  - Pickup location\n  - Drop location
  - Ride time
  - Distance and estimated fare
  - Payment mode\n\n#### 2.8.2 Driver Acceptance Rules

- Drivers can:\n  - Accept request\n  - Ignore request
  - Reject request
- Once driver accepts:
  - Booking assigned to that driver
  - Status updated to CONFIRMED
  - Booking removed from other drivers' lists
  - Student receives confirmation notification
  - Chat functionality enabled
  - Contact information exchanged
  - Chat button and clickable phone number appear on both dashboards

### 2.9 Payment Modes

#### 2.9.1 Subscription-Based Model

- Monthly/weekly plans for unlimited rides
- Pricing based on distance between home and MBU
- Example plans:
  - ₹999 for 1 month
  - ₹2499 for 3 months\n- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)

#### 2.9.2 Credits-Based System

- Purchase ride credits in packages\n- Example packages:
  - ₹200 → 10 credits
  - ₹500 → 30 credits
- Each ride consumes one credit
- Low-balance alerts in UI
- Credits never expire
- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)\n
#### 2.9.3 Cash Payment

- Available for on-the-spot rides or advance bookings
- Applicable for all routes
\n### 2.10 Address Management

- Students can enter and save home address
- Quick selection of saved addresses during booking
- Support for multiple saved addresses (Home, Hostel, Relative)
\n### 2.11 Ride History

- Maintain complete ride history for students
- Maintain complete ride history for drivers
- Display past bookings with details
- Ride history automatically updated when student clicks 'Complete Ride'
- History shows ride status: Completed, Cancelled, or In Progress
- Chat history preserved for each completed ride

### 2.12 Theme Settings

- Light mode and dark mode options
- User can toggle between themes in settings
- Theme preference saved per user account
- Smooth transition animation when switching themes

## 3. Technical Requirements

### 3.1 Development Standards

- Use official SDK or REST API (no platform-specific abstractions)
- Expose all backend and frontend code as editable source files
- Store all keys and secrets in environment variables (.env) only
- Keep secret-dependent logic in the backend\n\n### 3.2 Local Development\n
- Project must run locally in VS Code
- Standard commands: npm install, npm run dev\n- Integration must remain functional when cloned and run outside the platform

### 3.3 JWT Authentication Configuration

- Create .env file in project root directory
- Add the following JWT configuration variables:
  - JWT_SECRET=your_secure_random_secret_key_here
  - JWT_EXPIRATION=24h
  - JWT_REFRESH_SECRET=your_refresh_token_secret_here
  - JWT_REFRESH_EXPIRATION=7d
- Generate strong random secrets using cryptographic methods (minimum 32 characters)
- Ensure .env file is added to .gitignore to prevent secret exposure
- Backend JWT implementation requirements:
  - Use industry-standard JWT library (jsonwebtoken for Node.js)
  - Sign tokens with HS256 algorithm using JWT_SECRET from environment
  - Include user ID and role in token payload
  - Set proper expiration time from JWT_EXPIRATION variable
  - Implement token verification middleware for protected routes
  - Validate token signature, expiration, and payload structure
  - Return 401 status with clear error message for invalid/expired tokens
  - Implement refresh token mechanism for seamless re-authentication
- Frontend JWT handling:\n  - Store JWT in httpOnly cookies or secure localStorage
  - Include token in Authorization header: 'Bearer YOUR_JWT_TOKEN'\n  - Implement automatic token refresh before expiration
  - Handle 401 responses by redirecting to login\n  - Clear stored tokens on logout
- Security best practices:
  - Never expose JWT_SECRET in client-side code
  - Validate token on every protected API request
  - Implement rate limiting on authentication endpoints
  - Use HTTPS in production to prevent token interception
  - Rotate secrets periodically in production environment

### 3.4 Gemini API Integration Setup

- Obtain Gemini API key from Google AI Studio (https://aistudio.google.com/app/apikey)
- Add the following line to .env file:
  - GEMINI_API_KEY=your_api_key_here
- Replace 'your_api_key_here' with actual API key from Google AI Studio
- Backend code should read API key from environment variable using process.env.GEMINI_API_KEY
- Use Gemini API for:
  - Timetable extraction from uploaded PDF/image files
  - Academic calendar parsing to extract holiday dates
- API endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
- Include API key in request headers: x-goog-api-key: YOUR_API_KEY
- Never hardcode API key in source files
- **Enhanced Error Handling and Debugging:**
  - Verify GEMINI_API_KEY is correctly loaded from .env file before making API calls
  - Log API request payload and response for debugging (remove sensitive data in production)
  - Implement proper error handling for API failures:\n    - Check for network errors and timeout issues
    - Validate API response status code (200 = success)
    - Parse and display specific error messages from Gemini API response
    - Handle rate limit errors (429 status) with retry logic
    - Handle invalid API key errors (401/403 status) with clear user message
  - For timetable extraction:\n    - Validate uploaded file format (PDF/image) before sending to API
    - Send clear prompt to Gemini specifying expected output format (JSON with day, start_time, end_time)
    - Parse API response and extract structured data
    - Display extracted timetable to user for verification before saving
    - Provide fallback option for manual entry if extraction fails
  - For holiday extraction:
    - Validate PDF contains calendar data before processing
    - Send specific prompt requesting holiday dates in structured format
    - Parse response and convert dates to standard format (YYYY-MM-DD)
    - Display extracted holidays in calendar view for user confirmation
    - Allow manual addition/removal of holidays if extraction is incomplete
  - Display user-friendly error messages:\n    - 'Failed to extract timetable. Please check file format and try again.'
    - 'Failed to extract holidays. Please verify the calendar PDF and retry.'
    - Include 'Retry' button and 'Manual Entry' option in error state
  - Log detailed error information to console for developer debugging
\n### 3.5 Real-time Synchronization
\n- Changes made on student side must reflect on driver side in real-time
- Changes made on driver side must reflect on student side in real-time
- Maintain consistent booking status across both interfaces
- Implement atomic operations to prevent race conditions during booking acceptance
- Real-time chat message delivery using WebSocket or similar technology
- Instant notification delivery for booking updates and chat messages
\n### 3.6 Scheduled Background Jobs

- Implement nightly scheduled job at 8:00 PM for automatic booking generation
- Job must check timetables, leaves, and holidays for all eligible students
- Generate advance bookings and notify drivers\n\n### 3.7 AI Integration\n
- Integrate Gemini AI via API key for:
  - Timetable extraction from PDF/image uploads
  - Academic calendar parsing for holiday detection
- Ensure accurate extraction of class timings and holiday dates
- Handle API rate limits and error responses gracefully

### 3.8 Chat System Implementation

- Implement real-time messaging using WebSocket or Socket.io
- Store chat messages in database with timestamps
- Associate chat messages with specific booking IDs\n- Implement message delivery confirmation
- Handle offline message queuing and delivery
- Ensure chat data privacy and encryption
- **Dashboard Integration:**
  - Display chat button on student dashboard once booking status is CONFIRMED
  - Display chat button on driver dashboard once booking status is CONFIRMED
  - Show unread message count badge on chat button
  - Display driver/student phone number as clickable link next to chat button
  - Phone number should trigger device's default calling app when clicked
  - Chat button should open full-screen or modal chat interface
  - Ensure chat and phone number remain visible throughout ride duration
  - Hide chat button and phone number after ride completion
\n## 4. Business Rules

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
\n### 4.5 Ride Completion Rules

- 'Complete Ride' button appears only after ride status changes to IN_PROGRESS
- Only student can mark ride as completed
- Once completed, ride cannot be reopened or modified
- Completed rides automatically appear in ride history with timestamp

### 4.6 Chat and Contact Information Rules

- Chat functionality available only for confirmed rides
- Contact information visible only during active ride period
- Phone numbers hidden after ride completion
- Chat history preserved but new messages disabled after completion
- Users can report inappropriate chat behavior
- Chat button and phone number must appear on both student and driver dashboards immediately after booking confirmation
- Click-to-call functionality must work on both mobile and desktop browsers

## 5. Design Style\n
- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds; Dark mode uses deep navy (#0D1B2A) as primary background with muted blue (#2C5F8D) accents
- Layout: Card-based design with clear separation between booking options, ride details, and payment methods; split-screen view for driver-student real-time sync; dedicated settings section for timetable upload, leave management, holiday extraction, and payment preferences; floating chat button with unread message badge positioned prominently on dashboard; clickable phone number displayed next to chat button; full-screen chat interface with contact information header
- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, clear iconography for ride status indicators, message bubbles with distinct colors for sender/receiver, timestamp in light gray below each message\n- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress/Completed), animated transitions for booking confirmations, prominent 'Complete Ride' button with confirmation dialog, theme toggle switch in settings menu, calendar interface for leave and holiday management, 'Extract Holidays' action button after academic calendar upload, chat notification badges, click-to-call phone number links with phone icon, message send button with loading state, retry and manual entry buttons for failed AI extractions