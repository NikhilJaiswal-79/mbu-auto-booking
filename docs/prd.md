# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name
\nMBU Auto Booking Platform

### 1.2 Application Description

A comprehensive transportation platform exclusively for MBU (Mohan Babu University) students, offering two core services:
1. Auto-rickshaw booking with verified drivers
2. Student ride-sharing (carpooling) for same-destination trips

The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes, payment options, intelligent leave/holiday management, and real-time communication.\n
## 2. Core Features
\n### 2.1 User Authentication

- Google Authentication for Students and Auto Drivers
- Role-based access control (Student/Driver)
- MBU verification required for all users
- **Gender Selection at Login: During first-time login, students must select their gender (Male / Female / Other) before proceeding to the platform**

### 2.2 Student Profile Management

#### 2.2.1 Mandatory Registration Fields (One-time)

- Full name\n- MBU ID (verified)
- Phone number (verified)
- Gender (Male / Female / Other) - **collected during login process**
- Parent/guardian emergency contact
- Saved home address
\n#### 2.2.2 Additional Profile Features

- Multiple saved addresses support (Home, Hostel, Relative)\n- Gender information used exclusively for ride-matching filters in student ride-sharing
\n#### 2.2.3 Vehicle Details (For Ride Hosts)

- Vehicle type: Bike or Car
- Vehicle number
- Available seats capacity
\n### 2.3 Driver Profile Management

- Name and phone number
- Vehicle number
\n### 2.4 Auto-Rickshaw Booking System
\n#### 2.4.1 Booking Types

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
\n#### 2.4.4 Acceptance Logic

- System performs atomic check-and-lock operation on booking status
- Verify booking status is PENDING and not already assigned\n- If booking is available:\n  - Immediately lock the booking
  - Assign driver to booking
  - Update booking status to CONFIRMED
  - Make booking unavailable to other drivers
  - Notify student with driver details
  - Notify driver with student details
  - Enable communication functionality
- If booking is already accepted:
  - Display message: 'This booking has already been accepted by another driver'
  - Remove booking from driver's available requests list
\n#### 2.4.5 Ride Management

- Driver must arrive within 30 seconds after accepting (for instant bookings)
- Student can cancel booking before driver acceptance
- Once driver arrives and ride is in progress, student sees 'Complete Ride' button
- Student clicks 'Complete Ride' upon reaching destination to end the ride
- System updates ride status to COMPLETED
- Ride details automatically added to auto booking ride history
- Real-time sync between student and driver interfaces

### 2.5 Student Ride-Sharing System (BlaBlaCar-Style)

#### 2.5.1 Access Control

- Only MBU-verified students can:\n  - Offer a ride (become ride host)
  - Request a ride (become ride participant)
- Non-verified users cannot access ride-sharing features
- **All students have access to 'Start a Ride' option in student dashboard**

#### 2.5.2 Offering a Ride (Ride Host Flow)

##### Vehicle Details Upload
\n**Before offering a ride, student must provide vehicle details in student dashboard:**
- Vehicle type: Bike or Car
- Vehicle number
- Available seats (numeric input)
- **'Start a Ride' button prominently displayed in student dashboard for all students**
- **Vehicle details form accessible directly from dashboard**

##### Create Ride Offer

- **Click 'Start a Ride' button in student dashboard**
- **Upload/verify vehicle details if not already provided**
- Select departure location (must be MBU or saved address)
- Select destination location (must be MBU or saved address)
- Set departure date and time
- Specify available seats\n- Click 'Offer Ride' to publish\n
##### Ride Request Management

- **View incoming ride requests from students with matching destination**
- Display request details:\n  - Requester name
  - Gender (only if matches host's gender)
  - Pickup location (if different from departure point)
  - Drop location (if different from final destination)
- **System automatically shows requests from students whose destination matches the ride host's destination**
- Gender-based filtering:\n  - Male hosts see only male ride requests
  - Female hosts see only female ride requests
  - 'Other' gender hosts see all requests
- Action buttons: Accept Request / Reject Request
\n##### Ride Acceptance Flow

- When host accepts a request:
  - Reduce available seats by 1
  - Create RIDE_PARTICIPATION record linking requester to ride
  - Update ride status to PARTIAL if seats > 0
  - Update ride status to FULL if seats = 0
  - Notify requester of acceptance
  - Exchange contact information between host and participant
  - If seats = 0, hide ride from search results
\n#### 2.5.3 Requesting a Ride (Ride Participant Flow)

##### Search for Available Rides

- Enter destination location
- Optionally specify departure location\n- Set preferred date and time range
- System displays matching rides with:
  - Host name
  - Vehicle type and number
  - Departure time
  - Available seats
  - Route details
\n##### Gender-Based Ride Visibility

- Male students see only rides offered by male hosts
- Female students see only rides offered by female hosts\n- 'Other' gender students see all available rides
- System automatically filters results based on requester's gender

##### Send Ride Request

- Click 'Request Ride' on desired ride
- Optionally add pickup/drop location if different from ride route
- System sends request to ride host
- Request status: PENDING until host responds
\n##### Request Response Handling

- If accepted:
  - Receive host contact information
  - View ride details and meeting point
  - Ride status: CONFIRMED
- If rejected:
  - Notification: 'Your request was declined'
  - Option to request other available rides
\n#### 2.5.4 Ride Completion and History

- Host marks ride as COMPLETED after reaching destination
- All participants receive completion notification
- Ride details saved to student ride-sharing history (separate from auto bookings)
- History displays:
  - Ride date and time
  - Route details
  - Participants list (for hosts)\n  - Host details (for participants)
  - Ride status\n
### 2.6 Automated Timetable-Based Booking

#### 2.6.1 Core Principle

- Once student completes initial setup (login, save address, upload timetable, configure settings), auto booking happens automatically every day\n- No daily confirmation required from student
- No repeated actions needed\n- System operates as a background service

#### 2.6.2 Timetable Upload and Extraction

- Students can upload college timetable (PDF or image format)
- Alternatively, students can manually enter weekly schedule
- System uses Gemini AI to extract:\n  - First class start time for each day
  - Last class end time for each day
  - Days of the week (Monday to Friday)
- Ignore empty slots at the beginning or end of the day
- Ignore lunch breaks and empty slots in between classes

#### 2.6.3 Ride Timing Configuration

- Students define timing offsets in settings menu:\n  - Morning Ride Offset: How many minutes before first class should auto arrive at home
  - Evening Ride Offset: How many minutes after last class should auto arrive at college
- Ride timing calculation:
  - Morning Ride Time = First Class Start Time − Morning Ride Offset
  - Evening Ride Time = Last Class End Time + Evening Ride Offset
\n#### 2.6.4 Automatic Daily Booking Logic

- Nightly scheduled job runs every day at 8:00 PM
- For each eligible student, system:\n  1. Checks timetable for next day
  2. Verifies next day is not:\n     - A leave day (student-added leave)
     - An official holiday (from academic calendar)
     - Saturday or Sunday (default holidays)
  3. Automatically creates advance bookings for:\n     - Morning ride (Home → MBU)
     - Evening ride (MBU → Home)
  4. Sets booking status to PENDING
  5. Marks bookings as 'Advance Auto-Generated Booking'\n\n#### 2.6.5 Payment Method Selection for Auto Bookings

- Students set default payment method in settings:\n  - Subscription (if active)
  - Credits\n  - Cash/Online
- Payment selection logic:
  - If Subscription is active → use subscription\n  - Else if Credits are available → use credits
  - Else → fallback to cash/online

### 2.7 Leave and Holiday Management\n
#### 2.7.1 Student Leave Feature

- Students access 'Manage Leaves' option in settings menu or main navigation
- Leave management interface displays:
  - Calendar view showing current month
  - List of previously added leave dates
  - 'Add Leave' button\n- Leave options:
  - Single day leave: Select date from calendar
  - Date range leave: Select start date and end date
- Students can view, edit, or delete existing leave entries
- On leave days:\n  - No auto bookings generated
  - No driver requests sent
\n#### 2.7.2 AI-Based Holiday Detection

- Students access 'Upload Academic Calendar' option in settings menu\n- Upload interface allows PDF file selection
- PDF contains monthly calendars in tabular format with dates in rows
- After upload, system displays 'Extract Holidays' button
- Gemini AI scans the calendar PDF and automatically:\n  - Identifies dates marked as holidays
  - Marks those dates as official holidays in the system
  - Displays extracted holiday list for student review
- Students can view extracted holidays in 'Holidays' section under settings
- On official holidays:
  - No auto bookings generated
  - Saturday and Sunday are default holidays

### 2.8 Driver Side – Night Advance Requests

#### 2.8.1 Driver Notification Flow

- At 8:00 PM, drivers receive list of next-day ride requests
- Each request displays:
  - Pickup location
  - Drop location\n  - Ride time
  - Distance and estimated fare
  - Payment mode
\n#### 2.8.2 Driver Acceptance Rules

- Drivers can:\n  - Accept request\n  - Ignore request\n  - Reject request
- Once driver accepts:\n  - Booking assigned to that driver
  - Status updated to CONFIRMED
  - Booking removed from other drivers' lists
  - Student receives confirmation notification
\n### 2.9 Payment Modes (Auto-Rickshaw Bookings Only)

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
\n#### 2.9.4 Student Ride-Sharing Payment

- No payment processing within platform
- Students arrange payment directly (cash, UPI, etc.)
- Platform facilitates ride matching only
\n### 2.10 Address Management

- Students can enter and save home address
- Quick selection of saved addresses during booking
- Support for multiple saved addresses (Home, Hostel, Relative)
\n### 2.11 Ride History (Separate Tables)

#### 2.11.1 Auto-Rickshaw Booking History

- Maintain complete ride history for auto bookings
- Display past bookings with details\n- Ride history automatically updated when student clicks 'Complete Ride'
- History shows ride status: Completed, Cancelled, or In Progress

#### 2.11.2 Student Ride-Sharing History

- Separate table for student ride-sharing records
- Host view:\n  - Rides offered
  - Participants list for each ride
  - Ride status and completion details
- Participant view:
  - Rides joined
  - Host details
  - Ride status and completion details
- No mixing of auto booking and ride-sharing data

### 2.12 Theme Settings

- Light mode and dark mode options
- User can toggle between themes in settings\n- Theme preference saved per user account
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
  - **Include user ID, role, and gender in token payload**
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
- Enhanced Error Handling and Debugging:
  - Verify GEMINI_API_KEY is correctly loaded from .env file before making API calls
  - Log API request payload and response for debugging (remove sensitive data in production)
  - Implement proper error handling for API failures:\n    - Check for network errors and timeout issues
    - Validate API response status code (200 = success)\n    - Parse and display specific error messages from Gemini API response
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

### 3.5 Real-time Synchronization

- Changes made on student side must reflect on driver side in real-time
- Changes made on driver side must reflect on student side in real-time
- Maintain consistent booking status across both interfaces
- Implement atomic operations to prevent race conditions during booking acceptance
- Real-time ride-sharing request updates for hosts\n- Instant notification delivery for booking updates and ride-sharing confirmations
- **Real-time updates for ride requests when students with matching destinations send requests**

### 3.6 Scheduled Background Jobs

- Implement nightly scheduled job at 8:00 PM for automatic booking generation
- Job must check timetables, leaves, and holidays for all eligible students
- Generate advance bookings and notify drivers\n\n### 3.7 AI Integration\n
- Integrate Gemini AI via API key for:
  - Timetable extraction from PDF/image uploads
  - Academic calendar parsing for holiday detection
- Ensure accurate extraction of class timings and holiday dates
- Handle API rate limits and error responses gracefully
\n### 3.8 Database Schema Requirements

#### 3.8.1 Separate Tables for Ride Types

- Create distinct tables:\n  - AUTO_BOOKINGS: For auto-rickshaw bookings
  - STUDENT_RIDES: For student ride-sharing offers
  - RIDE_PARTICIPATIONS: For ride-sharing participant records
- No foreign key relationships between auto bookings and student rides
- Maintain separate history queries and views

#### 3.8.2 Gender-Based Filtering Logic

- Store gender in user profile table
- **Gender must be collected during login process and stored immediately**
- Implement database-level filtering for ride-sharing queries:\n  - WHERE host_gender = requester_gender
  - Exception: 'Other' gender sees all rides
- Index gender column for optimized query performance

#### 3.8.3 Seat Management

- Track available_seats in STUDENT_RIDES table
- Implement atomic decrement operation on seat acceptance
- Add constraint: available_seats >= 0
- Update ride status based on seat availability:\n  - OPEN: seats > 0
  - FULL: seats = 0
\n#### 3.8.4 Destination Matching Logic

- **Implement query to match ride requests with same destination**
- **When student creates ride offer, system automatically queries for pending requests with matching destination**
- **Display matching requests to ride host in real-time**
- **Index destination column for optimized matching performance**

## 4. Business Rules

### 4.1 Verification Requirements

- All rides (auto bookings and student ride-sharing) must have MBU as either pickup or drop location
- Only MBU-verified students can access ride-sharing features
\n### 4.2 Auto-Rickshaw Booking Cancellation

- Students can cancel bookings only before driver acceptance
- Once driver accepts, cancellation is not allowed
- Cancelled bookings are removed from driver request lists immediately

### 4.3 Driver Assignment\n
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
- Only student can mark auto-rickshaw ride as completed
- Only host can mark student ride-sharing as completed
- Once completed, ride cannot be reopened or modified
- Completed rides automatically appear in respective ride history with timestamp

### 4.6 Student Ride-Sharing Rules

#### 4.6.1 Gender-Based Matching

- Male students can only offer/request rides with other male students
- Female students can only offer/request rides with other female students
- 'Other' gender students can interact with all genders
- System enforces gender matching at database query level
- No cross-gender ride requests visible in UI
- **Gender must be collected at login before accessing any ride-sharing features**
\n#### 4.6.2 Seat Management Rules

- Host must specify available seats when creating ride offer
- Each accepted request reduces available seats by 1
- When seats reach 0, ride status changes to FULL
- FULL rides are hidden from search results
- Host cannot accept more requests than available seats
\n#### 4.6.3 Request Acceptance Rules

- Host can accept or reject incoming requests
- Accepted requests create RIDE_PARTICIPATION record
- Rejected requests notify requester immediately
- Requester can send requests to multiple rides simultaneously
- Once one request is accepted, other pending requests remain active
- **When host creates ride offer, system automatically shows requests from students with matching destination**
- **Host can immediately accept or reject these matching requests**

#### 4.6.4 Ride Cancellation Rules

- Host can cancel ride offer before departure time
- All accepted participants receive cancellation notification
- Participants can withdraw from ride before departure time
- Withdrawn participants free up seat for new requests
\n#### 4.6.5 Dashboard Access Rules

- **All students have 'Start a Ride' button visible in student dashboard**
- **Vehicle details form accessible directly from dashboard**
- **Students can upload vehicle details at any time before offering a ride**
- **Dashboard displays active ride offers and incoming requests**
\n### 4.7 Data Separation Rules

- Auto-rickshaw bookings and student ride-sharing data must never mix
- Separate database tables for each ride type
- Separate history views for each ride type
- Separate analytics and reporting for each service
\n## 5. Design Style\n
- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds; Dark mode uses deep navy (#0D1B2A) as primary background with muted blue (#2C5F8D) accents; Green (#4CAF50) for ride-sharing features to differentiate from auto bookings\n- Layout: Card-based design with clear separation between auto bookings and ride-sharing sections; tabbed interface for switching between 'Book Auto' and 'Share Ride' modes; **prominent 'Start a Ride' button in student dashboard with vehicle details form**; split-screen view for driver-student real-time sync; dedicated settings section for timetable upload, leave management, holiday extraction, payment preferences, and vehicle details; separate history tabs for auto bookings and ride-sharing; **gender selection modal during first-time login**
- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, clear iconography for ride status indicators (car icon for ride-sharing, auto icon for auto bookings), gender badges with distinct colors (blue for male, pink for female, purple for other), seat availability indicators with progress bars, **vehicle details input fields with validation icons**
- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress/Completed/Full), animated transitions for booking confirmations, prominent 'Complete Ride' button with confirmation dialog, theme toggle switch in settings menu, calendar interface for leave and holiday management, 'Extract Holidays' action button after academic calendar upload, **vehicle details form with validation and save button**, ride request cards with accept/reject buttons, seat counter with visual feedback, gender filter toggle in ride search, retry and manual entry buttons for failed AI extractions, **'Start a Ride' call-to-action button with icon in dashboard**, **real-time notification badges for matching ride requests**
