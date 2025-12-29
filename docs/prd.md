# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name

MBU Auto Booking Platform

### 1.2 Application Description

A comprehensive transportation platform exclusively for MBU (Mohan Babu University) students, offering two core services:
1. Auto-rickshaw booking with verified drivers
2. Student ride-sharing (carpooling) for same-destination trips
3. **In-vehicle interactive quiz application for learning during journeys**

The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes, payment options, intelligent leave/holiday management, real-time communication, and an engaging educational quiz feature to enhance the travel experience.

## 2. Core Features

### 2.1 User Authentication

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
  - Pickup location
  - Drop location\n  - Distance and estimated fare
  - Payment mode
  - Ride time (for advance bookings)
- Action buttons: Accept Ride / Reject Ride\n- Real-time validation to prevent multiple drivers from accepting the same booking

#### 2.4.4 Acceptance Logic

- System performs atomic check-and-lock operation on booking status
- Verify booking status is PENDING and not already assigned\n- If booking is available:\n  - Immediately lock the booking
  - Assign driver to booking
  - Update booking status to CONFIRMED
  - Make booking unavailable to other drivers
  - Notify student with driver details
  - Notify driver with student details
  - Enable communication functionality
  - **Activate 'Start Quiz' option in student interface**
- If booking is already accepted:
  - Display message: 'This booking has already been accepted by another driver'
  - Remove booking from driver's available requests list
\n#### 2.4.5 Ride Management

- Driver must arrive within 30 seconds after accepting (for instant bookings)
- Student can cancel booking before driver acceptance
- Once driver arrives and ride is in progress, student sees 'Complete Ride' button
- **Student can access in-vehicle quiz application during ride**\n- Student clicks 'Complete Ride' upon reaching destination to end the ride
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
- **Vehicle details form accessible directly from dashboard**\n
##### Create Ride Offer

- **Click 'Start a Ride' button in student dashboard**
- **Upload/verify vehicle details if not already provided**
- Select departure location (must be MBU or saved address)
- Select destination location (must be MBU or saved address)
- Set departure date and time
- Specify available seats\n- Click 'Offer Ride' to publish\n\n##### Ride Request Management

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

##### Address Selection for Ride Requestor

- **Provide 'Saved Addresses' drop-down menu for selecting start_address (pickup location)**
- **Provide second 'Saved Addresses' drop-down menu for selecting end_address (drop location)**
- **Both start_address and end_address are mandatory fields**
- Saved addresses include: Home, Hostel, Relative, and MBU\n- System validates that both addresses are selected before enabling search

##### Search for Available Rides

- After selecting start_address and end_address, click dedicated **'Search' button** to trigger search
- **'Refresh' button remains available to reload search results**
- System displays matching rides based on strict address matching logic
\n##### Rider Matching Logic

- **Backend compares requestor's start_address and end_address against available riders' addresses**
- **A rider is displayed in search results ONLY if ALL of the following conditions are met:**
  - Requestor's start_address matches rider's start_address (exact match)
  - Requestor's end_address matches rider's end_address (exact match)
  - Requestor's gender matches rider's gender (male-male, female-female, or 'Other' sees all)
- **Strict filtering applied at database query level for performance**
- Search results display:\n  - Host name
  - Vehicle type and number
  - Departure time
  - Available seats
  - Route details (start_address → end_address)
\n##### Send Ride Request

- Click 'Request Ride' on desired matching ride
- System sends request to ride host
- Request status: PENDING until host responds
- Requestor can send requests to multiple matching rides simultaneously
\n##### Request Response Handling

- **When requestor chooses to go with a rider by clicking 'Request Ride':**
  - Ride host receives notification of incoming request
  - Host views request details in 'Ride Request Management' section
  - Host can approve or reject the request based on interest
- **If host approves the request:**
  - System creates RIDE_PARTICIPATION record\n  - Reduces available seats by 1
  - Sends approval notification to ride requestor
  - Requestor receives host contact information
  - Requestor views ride details and meeting point
  - Ride status updates to CONFIRMED for that participant
- **If host rejects the request:**
  - System sends rejection notification to requestor
  - Notification displays: 'Your request was declined by the host'
  - Requestor can search again and request other available rides

#### 2.5.4 Ride Completion and History

- Host marks ride as COMPLETED after reaching destination
- All participants receive completion notification
- Ride details saved to student ride-sharing history (separate from auto bookings)
- History displays:
  - Ride date and time
  - Route details (start_address → end_address)\n  - Participants list (for hosts)\n  - Host details (for participants)
  - Ride status\n\n### 2.6 Automated Timetable-Based Booking

#### 2.6.1 Core Principle

- Once student completes initial setup (login, save address, upload timetable, configure settings), auto booking happens automatically every day\n- No daily confirmation required from student
- No repeated actions needed\n- System operates as a background service\n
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
  3. Automatically creates advance bookings for:
     - Morning ride (Home → MBU)
     - Evening ride (MBU → Home)
  4. Sets booking status to PENDING
  5. Marks bookings as 'Advance Auto-Generated Booking'\n\n#### 2.6.5 Payment Method Selection for Auto Bookings

- Students set default payment method in settings:\n  - Subscription (if active)
  - Credits\n  - Cash/Online
- Payment selection logic:
  - If Subscription is active → use subscription\n  - Else if Credits are available → use credits
  - Else → fallback to cash/online

### 2.7 Leave and Holiday Management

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
  - Pickup location\n  - Drop location
  - Ride time
  - Distance and estimated fare
  - Payment mode
\n#### 2.8.2 Driver Acceptance Rules

- Drivers can:\n  - Accept request\n  - Ignore request\n  - Reject request
- Once driver accepts:\n  - Booking assigned to that driver
  - Status updated to CONFIRMED
  - Booking removed from other drivers' lists
  - Student receives confirmation notification
\n### 2.9 Driver Side – Matching Ride Request Display

#### 2.9.1 Primary Function

- **Display a dedicated interface section showing all students who have submitted ride requests matching the driver's route**
- **Filter and display only requests where the student's start address (pickup location) and end address (drop location) exactly match the driver's current route or planned route**
- **Requests with non-matching addresses are automatically filtered out and not displayed**
\n#### 2.9.2 Information Displayed for Each Matching Request

- **Student's full name**
- **Request timestamp (date and time when the request was submitted)**
- **Pickup location (start address)**
- **Drop location (end address)**
\n#### 2.9.3 Address Matching Logic

- **System performs exact character-for-character comparison between:**
  - Student's start_address and driver's pickup location
  - Student's end_address and driver's drop location
- **Alternative: Use validated address normalization process to ensure precision (e.g., trim whitespace, standardize capitalization, remove special characters)**
- **Only requests with 100% address match are displayed**
- **Partial matches or similar addresses are excluded**

#### 2.9.4 Real-Time Updates

- **Display updates in real-time or at frequent intervals (every 5-10 seconds) to reflect:**
  - New matching ride requests
  - Changes in existing requests (e.g., cancellations)\n  - Updates to student availability
- **Use WebSocket or polling mechanism for live data synchronization**

#### 2.9.5 Empty State Handling

- **If no matching requests exist, display clear message:**
  - 'No matching ride requests at this time.'
  - 'Check back later for new requests matching your route.'
- **Provide visual indicator (e.g., empty state icon) to improve user experience**

#### 2.9.6 User Interface Design

- **Display matching requests in a scrollable list or card-based layout**
- **Each request card shows:**
  - Student name (bold, prominent)
  - Request timestamp (smaller font, gray color)
  - Route details (pickup → drop location with arrow icon)
- **Include action buttons for each request:**
  - 'Accept Request' button (primary color)
  - 'View Details' button (secondary color) to see full student profile and contact info
- **Sort requests by timestamp (newest first) or proximity to driver's current location**

#### 2.9.7 Notification System

- **Send push notification or in-app alert to driver when a new matching request arrives**
- **Notification includes:**
  - Student name
  - Pickup and drop locations
  - Request timestamp
- **Driver can tap notification to view full request details**

### 2.10 Payment Modes (Auto-Rickshaw Bookings Only)

#### 2.10.1 Subscription-Based Model

- Monthly/weekly plans for unlimited rides
- Pricing based on distance between home and MBU
- Example plans:
  - ₹999 for 1 month
  - ₹2499 for 3 months
- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)

#### 2.10.2 Credits-Based System

- Purchase ride credits in packages\n- Example packages:
  - ₹200 → 10 credits
  - ₹500 → 30 credits
- Each ride consumes one credit
- Low-balance alerts in UI
- Credits never expire
- Applicable only for home-to-MBU and MBU-to-home routes
- Online payment only (dummy payment page)\n
#### 2.10.3 Cash Payment

- Available for on-the-spot rides or advance bookings
- Applicable for all routes\n\n#### 2.10.4 Student Ride-Sharing Payment

- No payment processing within platform
- Students arrange payment directly (cash, UPI, etc.)
- Platform facilitates ride matching only
\n### 2.11 Address Management

- Students can enter and save home address
- Quick selection of saved addresses during booking
- Support for multiple saved addresses (Home, Hostel, Relative)\n\n### 2.12 Ride History (Separate Tables)

#### 2.12.1 Auto-Rickshaw Booking History

- Maintain complete ride history for auto bookings
- Display past bookings with details\n- Ride history automatically updated when student clicks 'Complete Ride'
- History shows ride status: Completed, Cancelled, or In Progress

#### 2.12.2 Student Ride-Sharing History

- Separate table for student ride-sharing records
- Host view:\n  - Rides offered
  - Participants list for each ride
  - Ride status and completion details
- Participant view:
  - Rides joined
  - Host details
  - Ride status and completion details
- No mixing of auto booking and ride-sharing data

### 2.13 Theme Settings

- Light mode and dark mode options
- User can toggle between themes in settings
- Theme preference saved per user account
- Smooth transition animation when switching themes

### 2.14 In-Vehicle Interactive Quiz Application

#### 2.14.1 Quiz Access Control

- **Quiz feature becomes available only after driver confirms booking and ride status changes to CONFIRMED**
- **'Start Quiz' button appears in student interface once driver is assigned**
- **Quiz remains accessible throughout the journey until ride is marked as COMPLETED**
- **Quiz automatically ends when student clicks 'Complete Ride' or journey ends**

#### 2.14.2 Initial User Preference Selection

**Before quiz begins, student must customize quiz experience through three dropdown menus:**
\n##### Coding Language Selection
- Dropdown menu displaying available programming languages
- Options include: Python, JavaScript, Java, C++, Ruby, Go, Swift, Kotlin, PHP, TypeScript\n- Student must select one language before proceeding
- Selected language determines the context of all quiz questions

##### Question Context Selection
- Dropdown menu displaying subject areas or question contexts
- Options include: Data Structures, Algorithms, Syntax, Web Development, Object-Oriented Programming, Database Management, Software Design Patterns, Debugging, API Development, Testing\n- Student must select one context before proceeding
- Selected context filters questions to match chosen topic area

##### Difficulty Level Selection
- Dropdown menu displaying difficulty options
- Options include: Beginner, Intermediate, Advanced\n- Student must select one difficulty level before proceeding
- Selected difficulty determines complexity of questions served

**Preference Selection Rules:**
- All three dropdowns must have a selection before 'Start Quiz' button becomes active
- Dropdown menus are populated from backend data sources (database or API)
- Student can change selections before starting quiz
- Once quiz starts, preferences are locked for that session
- Preferences reset after quiz ends, allowing new customization for next session

#### 2.14.3 Quiz Initiation

- **'Start Quiz' button remains disabled (grayed out) until all three preferences are selected**
- **Once all dropdowns have valid selections, 'Start Quiz' button becomes active (highlighted in primary color)**
- **Student clicks 'Start Quiz' to begin quiz session**
- **System validates preferences and fetches first question based on selected criteria**
- **Quiz interface transitions to question display screen**
\n#### 2.14.4 Quiz Execution Logic

##### Question Display
- **Display one question at a time in clear, readable format**
- **Question text displayed prominently at top of screen**
- **Multiple choice options (A, B, C, D) displayed as selectable buttons or radio buttons**
- **Each option clearly labeled and visually distinct**
\n##### Answer Submission
- **Student selects one answer option by clicking/tapping**
- **Selected option highlights to indicate active selection**
- **'Submit Answer' button becomes active after selection**
- **Student clicks 'Submit Answer' to confirm choice**
- **System records answer and immediately loads next question**
- **No feedback provided during quiz (correct/incorrect status revealed only at end)**

##### Continuous Question Serving
- **System continuously serves new questions until one of the following occurs:**
  - Student actively clicks 'End Quiz' button (available throughout quiz)
  - Journey is completed and student clicks 'Complete Ride'\n  - Ride status changes to COMPLETED (automatic quiz termination)
- **Questions are fetched dynamically based on initial preferences (language, context, difficulty)**
- **No question repetition within same quiz session**
- **Question counter displays current question number (e.g., 'Question 5')**

##### Quiz Navigation
- **'End Quiz' button available at all times during quiz session**
- **Student can voluntarily end quiz at any point**
- **Confirmation dialog appears when 'End Quiz' is clicked: 'Are you sure you want to end the quiz? Your progress will be saved.'**
- **No option to skip questions or go back to previous questions**
- **Linear progression through questions**

#### 2.14.5 Quiz Conclusion and Results

##### Results Screen Display
- **When quiz ends (voluntarily or automatically), system immediately displays comprehensive results screen**
- **Results screen contains the following sections:**
\n##### Final Score Section
- **Display total score in prominent format: 'You scored X out of Y'**
- **X = number of correct answers**
- **Y = total number of questions answered**
- **Each question awards 1 mark for correct answer, 0 marks for incorrect answer**
- **Score displayed as fraction and percentage (e.g., '8/10 (80%)')**
- **Visual indicator (progress bar or circular chart) showing score percentage**

##### Incorrect Answers Review Section
- **Display detailed list of all questions answered incorrectly**
- **For each incorrect answer, show:**
  - **Original question text**
  - **Answer chosen by student (highlighted in red)**
  - **Correct answer (highlighted in green)**
  - **Clear explanation for why the correct answer is right**
  - **Explanation includes reasoning, relevant concepts, or code examples if applicable**
- **Incorrect answers displayed in card format with clear visual separation**
- **If all answers are correct, display message: 'Perfect score! You answered all questions correctly.'**
\n##### All Questions Review Option
- **Provide 'Review All Questions' button at bottom of results screen**
- **When clicked, display complete list of all questions answered during quiz**
- **For each question, show:**
  - Question text
  - Student's answer (marked as correct or incorrect)
  - Correct answer
  - Explanation
- **Questions displayed in chronological order (order answered during quiz)**
- **Visual indicators (checkmark for correct, cross for incorrect) next to each question**
\n##### Results Screen Actions
- **'Close Results' button to return to main student dashboard**
- **'Start New Quiz' button to begin another quiz session with new preferences**
- **Results are saved to student's quiz history (separate from ride history)**
\n#### 2.14.6 Quiz Data Management

##### Question Database
- **Maintain separate database table for quiz questions**
- **Each question record contains:**
  - Question ID
  - Question text
  - Coding language (Python, JavaScript, Java, etc.)
  - Question context (Data Structures, Algorithms, etc.)
  - Difficulty level (Beginner, Intermediate, Advanced)
  - Option A text
  - Option B text\n  - Option C text
  - Option D text
  - Correct answer (A, B, C, or D)
  - Explanation text
- **Questions indexed by language, context, and difficulty for fast retrieval**

##### Quiz Session Tracking
- **Create QUIZ_SESSIONS table to track each quiz session**
- **Each session record contains:**
  - Session ID\n  - Student ID
  - Ride ID (linked to auto booking)
  - Start timestamp
  - End timestamp
  - Selected language
  - Selected context
  - Selected difficulty
  - Total questions answered
  - Total correct answers
  - Session status (In Progress, Completed, Ended Early)
\n##### Quiz Answers Tracking
- **Create QUIZ_ANSWERS table to track individual answers**
- **Each answer record contains:**
  - Answer ID
  - Session ID (foreign key to QUIZ_SESSIONS)
  - Question ID (foreign key to QUESTIONS)
  - Student's selected answer (A, B, C, or D)
  - Correct answer (A, B, C, or D)
  - Is correct (boolean)
  - Timestamp

##### Quiz History
- **Students can view past quiz sessions in 'Quiz History' section under profile or settings**
- **History displays:**
  - Quiz date and time
  - Ride details (pickup and drop location)
  - Selected preferences (language, context, difficulty)
  - Final score
  - Total questions answered
  - Option to review results and explanations

#### 2.14.7 Quiz UI/UX Requirements

##### Preference Selection Screen
- **Clean, centered layout with three dropdown menus stacked vertically**
- **Each dropdown labeled clearly: 'Select Coding Language', 'Select Question Context', 'Select Difficulty Level'**
- **Dropdown menus styled with rounded corners and subtle shadows**
- **'Start Quiz' button centered below dropdowns, disabled state in gray, active state in primary blue**
- **Brief instruction text at top: 'Customize your quiz experience by selecting your preferences below'**
\n##### Question Display Screen
- **Question number displayed at top left (e.g., 'Question 5')**
- **Question text displayed in large, bold font**
- **Four answer options displayed as large, tappable buttons with clear labels (A, B, C, D)**
- **Selected option highlights with border and background color change**
- **'Submit Answer' button at bottom, becomes active after selection**
- **'End Quiz' button in top right corner (small, secondary style)**
- **Progress indicator showing number of questions answered (e.g., '5 questions answered')**

##### Results Screen
- **Score displayed prominently at top with large font and visual indicator (circular progress chart)**
- **'Incorrect Answers' section below score with expandable cards**
- **Each card shows question, student's answer (red), correct answer (green), and explanation**
- **'Review All Questions' button at bottom in secondary style**
- **'Close Results' and 'Start New Quiz' buttons at very bottom**
- **Smooth scrolling for long lists of questions**
\n##### Responsive Design
- **Quiz interface optimized for mobile screens (primary use case during ride)**
- **Touch-friendly button sizes (minimum 44x44 pixels)**
- **Clear visual feedback for all interactions (button presses, selections)**
- **Readable font sizes (minimum 16px for body text, 20px for questions)**
\n## 3. Technical Requirements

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
- Use Gemini API for:\n  - Timetable extraction from uploaded PDF/image files
  - Academic calendar parsing to extract holiday dates
- API endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
- Include API key in request headers: x-goog-api-key: YOUR_API_KEY
- Never hardcode API key in source files
- Enhanced Error Handling and Debugging:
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

### 3.5 Real-time Synchronization

- Changes made on student side must reflect on driver side in real-time
- Changes made on driver side must reflect on student side in real-time
- Maintain consistent booking status across both interfaces
- Implement atomic operations to prevent race conditions during booking acceptance
- Real-time ride-sharing request updates for hosts
- Instant notification delivery for booking updates and ride-sharing confirmations
- **Real-time updates for ride requests when students with matching destinations send requests**
- **Real-time updates for driver's matching ride request display when new requests arrive or existing requests change**
- **Real-time quiz state synchronization: when ride status changes to COMPLETED, quiz automatically ends**
\n### 3.6 Scheduled Background Jobs

- Implement nightly scheduled job at 8:00 PM for automatic booking generation
- Job must check timetables, leaves, and holidays for all eligible students
- Generate advance bookings and notify drivers\n\n### 3.7 AI Integration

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
  - **QUIZ_SESSIONS: For quiz session tracking**
  - **QUIZ_ANSWERS: For individual quiz answer records**
  - **QUESTIONS: For quiz question bank**
- No foreign key relationships between auto bookings and student rides
- Maintain separate history queries and views
- **Link quiz sessions to auto bookings via ride_id foreign key**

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
\n#### 3.8.4 Address Matching Logic for Ride Requestors

- **Store start_address and end_address in STUDENT_RIDES table for each ride offer**
- **Store start_address and end_address in RIDE_REQUESTS table for each ride request**
- **Implement strict matching query:**
  - SELECT * FROM STUDENT_RIDES WHERE start_address = requestor_start_address AND end_address = requestor_end_address AND host_gender = requestor_gender (or host_gender = 'Other' or requestor_gender = 'Other')
- **Create composite index on (start_address, end_address, host_gender) for optimized query performance**
- **Matching logic must be applied at database level before returning results to frontend**
- **Only rides with exact address matches and gender compatibility are displayed to requestor**

#### 3.8.5 Driver Matching Request Query Logic

- **Create database query to fetch matching ride requests for drivers:**
  - SELECT student_name, request_timestamp, start_address, end_address FROM RIDE_REQUESTS WHERE start_address = driver_pickup_location AND end_address = driver_drop_location ORDER BY request_timestamp DESC
- **Implement exact string comparison or normalized address matching (trim, lowercase, remove special characters)**
- **Index start_address and end_address columns in RIDE_REQUESTS table for fast query performance**
- **Query executes in real-time or at frequent intervals (every 5-10 seconds) to fetch latest matching requests**
- **Return empty result set if no matches found, triggering empty state message in UI**

#### 3.8.6 Quiz Question Retrieval Logic

- **Create database query to fetch questions based on student preferences:**
  - SELECT * FROM QUESTIONS WHERE coding_language = selected_language AND question_context = selected_context AND difficulty_level = selected_difficulty ORDER BY RANDOM() LIMIT 1
- **Implement exclusion logic to prevent question repetition within same session:**
  - SELECT * FROM QUESTIONS WHERE coding_language = selected_language AND question_context = selected_context AND difficulty_level = selected_difficulty AND question_id NOT IN (SELECT question_id FROM QUIZ_ANSWERS WHERE session_id = current_session_id) ORDER BY RANDOM() LIMIT 1
- **Index coding_language, question_context, and difficulty_level columns for fast query performance**
- **Create composite index on (coding_language, question_context, difficulty_level) for optimized filtering**
\n## 4. Business Rules

### 4.1 Verification Requirements

- All rides (auto bookings and student ride-sharing) must have MBU as either pickup or drop location
- Only MBU-verified students can access ride-sharing features
- **Only MBU-verified students can access quiz feature**
\n### 4.2 Auto-Rickshaw Booking Cancellation\n
- Students can cancel bookings only before driver acceptance
- Once driver accepts, cancellation is not allowed
- Cancelled bookings are removed from driver request lists immediately
\n### 4.3 Driver Assignment\n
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
- **When ride is marked as COMPLETED, any active quiz session automatically ends**

### 4.6 Student Ride-Sharing Rules

#### 4.6.1 Gender-Based Matching

- Male students can only offer/request rides with other male students
- Female students can only offer/request rides with other female students
- 'Other' gender students can interact with all genders
- System enforces gender matching at database query level
- No cross-gender ride requests visible in UI
- **Gender must be collected at login before accessing any ride-sharing features**
\n#### 4.6.2 Address-Based Matching for Ride Requestors
\n- **Ride requestor must select both start_address and end_address from saved addresses**
- **Both fields are mandatory before search can be triggered**
- **System performs strict matching:**
  - Requestor's start_address must exactly match rider's start_address
  - Requestor's end_address must exactly match rider's end_address
  - Gender compatibility must be satisfied
- **Only rides meeting all three conditions are displayed in search results**
- **Partial matches or similar addresses are not displayed**
- **Search button explicitly triggers the matching query**

#### 4.6.3 Seat Management Rules

- Host must specify available seats when creating ride offer
- Each accepted request reduces available seats by 1
- When seats reach 0, ride status changes to FULL
- FULL rides are hidden from search results
- Host cannot accept more requests than available seats
\n#### 4.6.4 Request Acceptance Rules

- **Requestor clicks 'Request Ride' to send request to host**
- **Host receives notification and views request in 'Ride Request Management' section**
- **Host can approve or reject request based on interest**
- **If host approves:**
  - System creates RIDE_PARTICIPATION record
  - Reduces available seats by 1
  - Sends approval notification to requestor
  - Requestor receives host contact information
  - Ride status updates to CONFIRMED for that participant
- **If host rejects:**
  - System sends rejection notification to requestor
  - Requestor can search again and request other rides
- Requestor can send requests to multiple rides simultaneously
- Once one request is accepted, other pending requests remain active
\n#### 4.6.5 Ride Cancellation Rules

- Host can cancel ride offer before departure time
- All accepted participants receive cancellation notification
- Participants can withdraw from ride before departure time
- Withdrawn participants free up seat for new requests
\n#### 4.6.6 Dashboard Access Rules

- **All students have 'Start a Ride' button visible in student dashboard**
- **Vehicle details form accessible directly from dashboard**
- **Students can upload vehicle details at any time before offering a ride**
- **Dashboard displays active ride offers and incoming requests**
\n### 4.7 Data Separation Rules

- Auto-rickshaw bookings and student ride-sharing data must never mix
- Separate database tables for each ride type
- Separate history views for each ride type
- Separate analytics and reporting for each service
- **Quiz data stored in separate tables (QUIZ_SESSIONS, QUIZ_ANSWERS, QUESTIONS)**
- **Quiz history displayed separately from ride history**
\n### 4.8 Driver Matching Request Display Rules

- **Only display ride requests where student's pickup and drop locations exactly match driver's route**
- **Exact match means character-for-character comparison or validated normalized address comparison**
- **Requests with partial matches, similar addresses, or non-matching routes are excluded**
- **Display updates in real-time or at frequent intervals (every 5-10 seconds)**
- **If no matching requests exist, display clear empty state message**
- **Driver can view student name and request timestamp for each matching request**
- **Driver can take action (accept/view details) directly from the matching request list**

### 4.9 Quiz Access and Execution Rules

#### 4.9.1 Quiz Availability

- **Quiz feature becomes available only after driver confirms booking (booking status = CONFIRMED)**
- **'Start Quiz' button appears in student interface once driver is assigned**
- **Quiz remains accessible throughout journey until ride status changes to COMPLETED**
- **Student cannot access quiz before driver confirmation or after ride completion**
\n#### 4.9.2 Quiz Preference Rules

- **All three preferences (coding language, question context, difficulty level) must be selected before quiz can start**
- **'Start Quiz' button remains disabled until all preferences are set**
- **Preferences are locked once quiz starts and cannot be changed mid-session**
- **Preferences reset after quiz ends, allowing new customization for next session**

#### 4.9.3 Quiz Question Rules

- **Questions are served one at a time in linear progression**
- **No question repetition within same quiz session**
- **Student must submit answer before proceeding to next question**
- **No option to skip questions or return to previous questions**
- **Questions continuously served until student ends quiz or ride completes**
\n#### 4.9.4 Quiz Termination Rules

- **Quiz automatically ends when:**
  - Student clicks 'End Quiz' button (voluntary termination)
  - Student clicks 'Complete Ride' button (ride completion)
  - Ride status changes to COMPLETED (automatic termination)
- **Confirmation dialog appears when student clicks 'End Quiz' voluntarily**
- **No confirmation required for automatic termination (ride completion)**
- **All answered questions are saved to database regardless of termination method**

#### 4.9.5 Quiz Results Rules

- **Results screen displays immediately after quiz ends**
- **Final score calculated as: (correct answers / total questions answered) × 100**
- **Each question awards 1 mark for correct answer, 0 marks for incorrect answer**
- **Results include detailed review of all incorrect answers with explanations**
- **Student can optionally review all questions (correct and incorrect)**
- **Results are saved to quiz history and remain accessible after session ends**

#### 4.9.6 Quiz Data Persistence Rules

- **Each quiz session creates a record in QUIZ_SESSIONS table**
- **Each answered question creates a record in QUIZ_ANSWERS table**
- **Quiz history is separate from ride history**
- **Students can view past quiz sessions with full details (score, questions, answers, explanations)**
- **Quiz data is never deleted, allowing students to track learning progress over time**

## 5. Design Style\n
- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds; Dark mode uses deep navy (#0D1B2A) as primary background with muted blue (#2C5F8D) accents; Green (#4CAF50) for ride-sharing features to differentiate from auto bookings; **Purple (#9C27B0) for quiz feature to distinguish from other services**
- Layout: Card-based design with clear separation between auto bookings, ride-sharing, and quiz sections; tabbed interface for switching between 'Book Auto', 'Share Ride', and 'Quiz' modes; **prominent 'Start Quiz' button in student dashboard (visible only when ride is confirmed)**; **prominent 'Start a Ride' button in student dashboard with vehicle details form**; split-screen view for driver-student real-time sync; dedicated settings section for timetable upload, leave management, holiday extraction, payment preferences, and vehicle details; separate history tabs for auto bookings, ride-sharing, and quiz sessions; **gender selection modal during first-time login**; **'Find a Ride' section with dual drop-down menus for start_address and end_address selection, followed by dedicated 'Search' button and 'Refresh' button**; **dedicated 'Matching Requests' section in driver interface displaying filtered list of students with exact address matches**; **quiz preference selection screen with three stacked dropdown menus and centered 'Start Quiz' button**; **quiz question display screen with large question text, four answer option buttons, and 'Submit Answer' button**; **quiz results screen with prominent score display, expandable incorrect answer cards, and action buttons**\n- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, clear iconography for ride status indicators (car icon for ride-sharing, auto icon for auto bookings, brain icon for quiz feature), gender badges with distinct colors (blue for male, pink for female, purple for other), seat availability indicators with progress bars, **vehicle details input fields with validation icons**, **address drop-down menus with saved address icons**, **search button with magnifying glass icon**, **matching indicator badges showing exact address matches**, **timestamp display in gray color with clock icon**, **student name in bold with profile icon**, **route details with arrow icon (pickup → drop)**; **quiz preference dropdowns with rounded corners and subtle shadows**; **'Start Quiz' button with gradient background (purple to blue) when active, gray when disabled**; **question counter badge in top left corner**; **answer option buttons with hover effect and selection highlight**; **'Submit Answer' button in primary blue, 'End Quiz' button in secondary gray**; **score display with circular progress chart in purple**; **incorrect answer cards with red border, correct answer highlighted in green**; **explanation text in smaller font with lightbulb icon**\n- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress/Completed/Full), animated transitions for booking confirmations, prominent 'Complete Ride' button with confirmation dialog, theme toggle switch in settings menu, calendar interface for leave and holiday management, 'Extract Holidays' action button after academic calendar upload, **vehicle details form with validation and save button**, ride request cards with accept/reject buttons, seat counter with visual feedback, gender filter toggle in ride search, retry and manual entry buttons for failed AI extractions, **'Start a Ride' call-to-action button with icon in dashboard**, **real-time notification badges for matching ride requests**, **'Search' button with loading animation during query execution**, **'Request Ride' button with confirmation modal**, **approval/rejection action buttons in host's request management interface**, **'Accept Request' and 'View Details' buttons in driver's matching request cards**, **real-time update indicator (e.g., pulsing dot) showing live data sync**, **empty state illustration with message when no matching requests exist**; **'Start Quiz' button with pulsing animation when ride is confirmed**; **dropdown menus with smooth expand/collapse animation**; **answer option buttons with tap feedback (scale animation)**; **'Submit Answer' button with loading spinner during question fetch**; **'End Quiz' confirmation dialog with 'Yes' and 'Cancel' buttons**; **results screen with fade-in animation**; **expandable incorrect answer cards with smooth accordion animation**; **'Review All Questions' button with scroll-to-top functionality**; **'Start New Quiz' button with reset animation**; **quiz history cards with tap-to-expand functionality**\n}