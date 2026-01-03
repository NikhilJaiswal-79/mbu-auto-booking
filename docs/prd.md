# MBU Auto Booking Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name

MBU Auto Booking Platform

### 1.2 Application Description

A comprehensive transportation platform exclusively for MBU (Mohan Babu University) students, offering two core services:
1. Auto-rickshaw booking with verified drivers
2. Student ride-sharing (carpooling) for same-destination trips
3. In-vehicle interactive quiz application for learning during journeys
4. **Real-time weather information for MBU campus**

The platform ensures secure, verified bookings with MBU as a mandatory pickup or drop location, supporting multiple booking modes, payment options, intelligent leave/holiday management, real-time communication (in-app chat and call), an engaging educational quiz feature, and **live weather updates to enhance the travel experience**.

## 2. Core Features

### 2.1 User Authentication

- Google Authentication for Students and Auto Drivers
- Role-based access control (Student/Driver)
- MBU verification required for all users
- **Gender Selection at Login: During first-time login, students must select their gender (Male / Female / Other) before proceeding to the platform**

### 2.2 Student Profile Management

#### 2.2.1 Mandatory Registration Fields (One-time)

- Full name\n- MBU ID (verified)\n- Phone number (verified)
- Gender (Male / Female / Other) - **collected during login process**
- Parent/guardian emergency contact
- Saved home address\n\n#### 2.2.2 Additional Profile Features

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
- **Option to cancel booking before driver acceptance**
\n#### 2.4.3 Driver Request Interface

- Display incoming ride requests with:\n  - Pickup location
  - Drop location
  - Distance and estimated fare
  - Payment mode
  - Ride time (for advance bookings)
- Action buttons: Accept Ride / Reject Ride\n- Real-time validation to prevent multiple drivers from accepting the same booking

#### 2.4.4 Acceptance Logic

- System performs atomic check-and-lock operation on booking status
- Verify booking status is PENDING and not already assigned
- If booking is available:\n  - Immediately lock the booking
  - Assign driver to booking
  - Update booking status to CONFIRMED
  - Make booking unavailable to other drivers
  - Notify student with driver details
  - Notify driver with student details
  - **Send confirmation email to student with ride details (driver name, vehicle number, pickup time, pickup location, drop location)**
  - **Display driver phone number prominently to student in ride details section with call icon**
  - **Display student phone number prominently to driver in ride details section with call icon**\n  - **Enable in-app chat button (teal background with chat bubble icon) in both student and driver interfaces**
  - **Enable in-app call button (teal background with phone icon) next to phone number display**
  - Enable communication functionality\n  - **Activate 'Play Quiz' option in student interface**
  - **Enable 'Complete Ride' button for student**
- If booking is already accepted:
  - Display message: 'This booking has already been accepted by another driver'
  - Remove booking from driver's available requests list
\n#### 2.4.5 Ride Management

- Driver must arrive within 30 seconds after accepting (for instant bookings)
- **Student can cancel booking before driver acceptance**
- **Once driver accepts booking, cancellation is no longer allowed**
- **After driver accepts, both student and driver can complete the ride**
- **Student sees 'Complete Ride' button after driver acceptance**
- **Driver sees 'Complete Ride' button after accepting the booking**
- **Either student or driver can click 'Complete Ride' to end the ride**
- **When either party clicks 'Complete Ride', system updates ride status to COMPLETED**
- **Student can access in-vehicle quiz application during ride**
- **Student and driver can communicate via in-app chat and call during ride**
- Ride details automatically added to auto booking ride history
- Real-time sync between student and driver interfaces
\n#### 2.4.6 Booking Cancellation Flow

- **Before driver acceptance:**
  - Student sees 'Cancel Booking' button in booking interface
  - Student clicks 'Cancel Booking' button\n  - Confirmation dialog appears: 'Are you sure you want to cancel this booking?'
  - Student confirms cancellation
  - System updates booking status to CANCELLED\n  - Booking removed from all drivers' request lists immediately
  - Student receives cancellation confirmation notification
  - Cancelled booking appears in student's ride history with CANCELLED status
- **After driver acceptance:**
  - 'Cancel Booking' button is hidden or disabled
  - Student cannot cancel the ride
  - Only 'Complete Ride' option is available
\n### 2.5 Student Ride-Sharing System (BlaBlaCar-Style)

#### 2.5.1 Access Control

- Only MBU-verified students can:\n  - Offer a ride (become ride host)
  - Request a ride (become ride participant)
- Non-verified users cannot access ride-sharing features
- **All students have access to 'Start a Ride' option in student dashboard**
\n#### 2.5.2 Offering a Ride (Ride Host Flow)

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
- Specify available seats
- Click 'Offer Ride' to publish\n\n##### Ride Request Management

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
  - **Send confirmation notification to requester with message: Your ride request has been accepted! The host will contact you soon.**
  - **Display requester name in Confirmed Passengers section of host interface**
  - **Enable 'Complete Ride' button for requester (visible only after acceptance)**
  - Exchange contact information between host and participant
  - If seats = 0, hide ride from search results
\n#### 2.5.3 Requesting a Ride (Ride Participant Flow)

##### Address Selection for Ride Requestor

- **Provide 'Saved Addresses' drop-down menu for selecting start_address (pickup location)**
- **Provide second 'Saved Addresses' drop-down menu for selecting end_address (drop location)**
- **Both start_address and end_address are mandatory fields**
- Saved addresses include: Home, Hostel, Relative, and MBU
- System validates that both addresses are selected before enabling search

##### Search for Available Rides

- After selecting start_address and end_address, click dedicated **'Search' button** to trigger search
- **'Refresh' button remains available to reload search results**
- System displays matching rides based on strict address matching logic
\n##### Rider Matching Logic

- **Backend compares requestor's start_address and end_address against available riders' addresses**
- **A rider is displayed in search results ONLY if ALL of the following conditions are met:**\n  - Requestor's start_address matches rider's start_address (exact match)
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
  - System creates RIDE_PARTICIPATION record
  - Reduces available seats by 1
  - **Sends confirmation notification to ride requestor with message: Your ride request has been accepted! The host will contact you soon.**
  - **Requestor's name moves to Confirmed Passengers section in host interface**
  - Requestor receives host contact information
  - Requestor views ride details and meeting point
  - **'Complete Ride' button becomes visible in requestor interface**
  - Ride status updates to CONFIRMED for that participant
- **If host rejects the request:**
  - System sends rejection notification to requestor
  - Notification displays: 'Your request was declined by the host'
  - Requestor can search again and request other available rides

##### Ride Completion by Requestor

- **After host accepts request, requestor sees 'Complete Ride' button in their interface**
- **Requestor clicks 'Complete Ride' button upon reaching destination**
- **System updates ride participation status to COMPLETED for that requestor**
- **Ride details automatically moved to requestor's ride-sharing history**
- **Requestor's completed ride displays:**
  - Ride date and time
  - Route details (start_address → end_address)
  - Host details (name, vehicle type, vehicle number)
  - Ride status: COMPLETED
- **Host interface updates to reflect requestor's completion status**
- **If all participants complete ride, host can mark entire ride as COMPLETED**
\n#### 2.5.4 Ride Completion and History

- Host marks ride as COMPLETED after reaching destination
- **Individual participants can mark their participation as COMPLETED independently**
- All participants receive completion notification
- Ride details saved to student ride-sharing history (separate from auto bookings)
- History displays:
  - Ride date and time
  - Route details (start_address → end_address)
  - Participants list (for hosts)\n  - Host details (for participants)
  - Ride status\n\n### 2.6 Automated Timetable-Based Booking\n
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
\n### 2.7 Leave and Holiday Management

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

- Students access 'Upload Academic Calendar' option in settings menu
- Upload interface allows PDF file selection\n- PDF contains monthly calendars in tabular format with dates in rows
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
  - **Student receives confirmation email with ride details**
  - **Driver phone number displayed prominently to student with call icon**
  - **Student phone number displayed prominently to driver with call icon**
  - **In-app chat button (teal background with chat bubble icon) enabled in both interfaces**
  - **In-app call button (teal background with phone icon) enabled next to phone number**
  - **'Complete Ride' button becomes available for both student and driver**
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
  - Changes in existing requests (e.g., cancellations)\n  - Updates to student availability\n- **Use WebSocket or polling mechanism for live data synchronization**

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
- Display past bookings with details\n- Ride history automatically updated when student or driver clicks 'Complete Ride'
- History shows ride status: Completed, Cancelled, or In Progress
- **Cancelled bookings display cancellation timestamp and reason (if applicable)**

#### 2.12.2 Student Ride-Sharing History

- Separate table for student ride-sharing records
- Host view:\n  - Rides offered
  - Participants list for each ride
  - Ride status and completion details
- Participant view:
  - Rides joined
  - Host details
  - Ride status and completion details
- **Participant history automatically updated when participant clicks 'Complete Ride'**\n- No mixing of auto booking and ride-sharing data

### 2.13 Theme Settings

- Light mode and dark mode options
- User can toggle between themes in settings
- Theme preference saved per user account
- Smooth transition animation when switching themes

### 2.14 In-Vehicle Interactive Quiz Application

#### 2.14.1 Quiz Access Control and Trigger Condition

- **Quiz feature becomes available ONLY after driver confirms booking and ride status changes to CONFIRMED**
- **'Play Quiz' button appears in student interface once driver is assigned**
- **Quiz remains accessible throughout the journey until ride is marked as COMPLETED**
- **Student cannot access quiz before driver confirmation or after ride completion**
- **This is the sole trigger condition for quiz availability - no other point in the ride lifecycle allows quiz access**

#### 2.14.2 Quiz Format and Unlimited Question Serving

- **Quiz is presented exclusively in Multiple-Choice Question (MCQ) format**
- **There is no predefined maximum limit to the number of questions**
- **System continuously serves new questions to the student for as long as they continue playing**
- **Quiz session ends only when:**
  - Student explicitly chooses to stop by clicking 'End Quiz' button
  - Student clicks 'Complete Ride' button (ride completion)\n  - Ride status changes to COMPLETED (automatic termination)
- **Questions are dynamically generated and served one at a time without interruption until termination**

#### 2.14.3 Initial User Preference Selection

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
- All three dropdowns must have a selection before 'Play Quiz' button becomes active
- Dropdown menus are populated from backend data sources (database or API)
- Student can change selections before starting quiz
- Once quiz starts, preferences are locked for that session
- Preferences reset after quiz ends, allowing new customization for next session

#### 2.14.4 Dynamic Question Generation via Gemini API

##### API Integration Requirements
- **All quiz questions must be dynamically loaded and generated using the Google Gemini API**
- **System must utilize the pre-configured Gemini API key that is already connected to the application**
- **No local question database required - all questions generated in real-time**
- **API calls triggered sequentially as student progresses through quiz**
\n##### Question Generation Process
- **When student clicks 'Play Quiz' after selecting preferences, system sends first API request to Gemini**
- **API request includes:**
  - Selected coding language
  - Selected question context
  - Selected difficulty level
  - Request for MCQ format with 4 options (A, B, C, D)\n  - Request for correct answer identification
  - Request for detailed explanation of correct answer
- **Gemini API returns structured response containing:**
  - Question text\n  - Four answer options (A, B, C, D)\n  - Correct answer identifier
  - Explanation for correct answer
- **System parses API response and displays question to student**
- **After student submits answer, system immediately triggers next API call for new question**
- **Process repeats continuously until quiz ends**

##### API Error Handling
- **If API call fails, display error message: 'Failed to load question. Please check connection and try again.'**
- **Provide 'Retry' button to re-attempt API call**
- **If multiple consecutive failures occur, allow student to end quiz gracefully**
- **Log API errors for debugging purposes**
\n#### 2.14.5 Quiz Execution Logic

##### Question Display\n- **Display one question at a time in clear, readable format**
- **Question text displayed prominently at top of screen**
- **Multiple choice options (A, B, C, D) displayed as selectable buttons or radio buttons**
- **Each option clearly labeled and visually distinct**
\n##### Answer Submission and Solution Concealment
- **Student selects one answer option by clicking/tapping**
- **Selected option highlights to indicate active selection**
- **'Submit Answer' button becomes active after selection**
- **Student clicks 'Submit Answer' to confirm choice**
- **CRITICAL RULE: Under no circumstances should the correct answer or explanation be shown immediately after submission**
- **System records answer silently without any feedback (no correct/incorrect indication)**
- **System immediately triggers Gemini API call to fetch next question**
- **Next question loads and displays without revealing previous answer correctness**
- **This process repeats for every question until quiz ends**
\n##### Continuous Question Serving
- **System continuously serves new questions via Gemini API until one of the following occurs:**
  - Student actively clicks 'End Quiz' button (available throughout quiz)
  - Journey is completed and student clicks 'Complete Ride'\n  - Ride status changes to COMPLETED (automatic quiz termination)
- **Questions are generated dynamically based on initial preferences (language, context, difficulty)**
- **Question counter displays current question number (e.g., 'Question 5')**
- **No limit to total questions - student can answer as many as time permits**
\n##### Quiz Navigation
- **'End Quiz' button available at all times during quiz session**
- **Student can voluntarily end quiz at any point**
- **Confirmation dialog appears when 'End Quiz' is clicked: 'Are you sure you want to end the quiz? Your progress will be saved.'**
- **No option to skip questions or go back to previous questions**
- **Linear progression through questions**
\n#### 2.14.6 Quiz Conclusion and Aggregated Results Display

##### End-of-Quiz Summary Generation
- **When quiz ends (voluntarily or automatically), system immediately compiles comprehensive results**
- **Results aggregation includes:**
  - Total number of questions answered
  - Total number of correct answers
  - Total number of incorrect answers
  - Final score calculation
  - Complete list of all questions with student's answers and correct answers
  - Detailed explanations for all questions (generated by Gemini API during quiz)
\n##### Results Screen Display
- **Results screen displays immediately after quiz termination**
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
  - **Clear explanation for why the correct answer is right (generated by Gemini API)**
  - **Explanation includes reasoning, relevant concepts, or code examples if applicable**
- **Incorrect answers displayed in card format with clear visual separation**
- **If all answers are correct, display message: 'Perfect score! You answered all questions correctly.'**
\n##### All Questions Review Option
- **Provide 'Review All Questions' button at bottom of results screen**
- **When clicked, display complete list of all questions answered during quiz**
- **For each question, show:**
  - Question text
  - Student's answer (marked as correct or incorrect)
  - Correct answer\n  - Explanation (generated by Gemini API)
- **Questions displayed in chronological order (order answered during quiz)**
- **Visual indicators (checkmark for correct, cross for incorrect) next to each question**
\n##### Results Screen Actions
- **'Close Results' button to return to main student dashboard**
- **'Start New Quiz' button to begin another quiz session with new preferences**
- **Results are saved to student's quiz history (separate from ride history)**
\n#### 2.14.7 Quiz Data Management

##### Quiz Session Tracking
- **Create QUIZ_SESSIONS table to track each quiz session**
- **Each session record contains:**
  - Session ID\n  - Student ID
  - Ride ID (linked to auto booking)
  - Start timestamp
  - End timestamp
  - Selected language
  - Selected context\n  - Selected difficulty
  - Total questions answered
  - Total correct answers\n  - Session status (In Progress, Completed, Ended Early)
\n##### Quiz Answers Tracking
- **Create QUIZ_ANSWERS table to track individual answers**
- **Each answer record contains:**
  - Answer ID\n  - Session ID (foreign key to QUIZ_SESSIONS)
  - Question text (stored from Gemini API response)
  - Option A text\n  - Option B text
  - Option C text
  - Option D text
  - Student's selected answer (A, B, C, or D)\n  - Correct answer (A, B, C, or D)
  - Explanation text (from Gemini API response)
  - Is correct (boolean)
  - Timestamp

##### Quiz History\n- **Students can view past quiz sessions in 'Quiz History' section under profile or settings**
- **History displays:**
  - Quiz date and time
  - Ride details (pickup and drop location)
  - Selected preferences (language, context, difficulty)
  - Final score
  - Total questions answered
  - Option to review results and explanations

#### 2.14.8 Quiz UI/UX Requirements

##### Preference Selection Screen
- **Clean, centered layout with three dropdown menus stacked vertically**
- **Each dropdown labeled clearly: 'Select Coding Language', 'Select Question Context', 'Select Difficulty Level'**
- **Dropdown menus styled with rounded corners and subtle shadows**
- **'Play Quiz' button centered below dropdowns, disabled state in gray, active state in primary purple**
- **Brief instruction text at top: 'Customize your quiz experience by selecting your preferences below'**
\n##### Question Display Screen
- **Question number displayed at top left (e.g., 'Question 5')**
- **Question text displayed in large, bold font**
- **Four answer options displayed as large, tappable buttons with clear labels (A, B, C, D)**
- **Selected option highlights with border and background color change**
- **'Submit Answer' button at bottom, becomes active after selection**
- **'End Quiz' button in top right corner (small, secondary style)**
- **Progress indicator showing number of questions answered (e.g., '5 questions answered')**
- **Loading indicator displayed while fetching next question from Gemini API**
\n##### Results Screen
- **Score displayed prominently at top with large font and visual indicator (circular progress chart)**
- **'Incorrect Answers' section below score with expandable cards**
- **Each card shows question, student's answer (red), correct answer (green), and explanation**
- **'Review All Questions' button at bottom in secondary style**
- **'Close Results' and 'Start New Quiz' buttons at very bottom**
- **Smooth scrolling for long lists of questions**

##### Responsive Design
- **Quiz interface optimized for mobile screens (primary use case during ride)**
- **Touch-friendly button sizes (minimum 44x44 pixels)**
- **Clear visual feedback for all interactions (button presses, selections)**
- **Readable font sizes (minimum 16px for body text, 20px for questions)**
\n### 2.15 Email Notification System

#### 2.15.1 Booking Confirmation Email

- **Trigger: When driver confirms booking (booking status changes to CONFIRMED)**
- **Recipient: Student who made the booking (email address used for Google login)**
- **Email Content:**
  - Subject: Ride Confirmed - MBU Auto Booking Platform
  - Greeting: Hello [Student Name],
  - Body:\n    - Your ride has been confirmed!\n    - Ride Details:
      - Driver Name: [Driver Name]
      - Vehicle Number: [Vehicle Number]
      - Pickup Time: [Pickup Time]
      - Pickup Location: [Pickup Address]
      - Drop Location: [Drop Address]
      - Payment Mode: [Subscription/Credits/Cash]
    - Additional Information:
      - Please be ready at the pickup location 5 minutes before the scheduled time.
      - You can contact the driver at [Driver Phone Number] if needed.
      - Track your ride in real-time through the MBU Auto app.
    - Footer: Thank you for using MBU Auto Booking Platform!\n- **Email Format: HTML with clean, professional design matching platform branding**
- **Delivery Method: Use SMTP service or email API (e.g., SendGrid, AWS SES, Nodemailer)**
\n#### 2.15.2 Email Configuration

- **Add email service credentials to .env file:**
  - EMAIL_SERVICE=smtp.gmail.com (or other SMTP provider)
  - EMAIL_PORT=587
  - EMAIL_USER=your_email@example.com
  - EMAIL_PASSWORD=your_email_password
  - EMAIL_FROM=noreply@mbuauto.com
- **Backend implementation:**
  - Use email library (e.g., Nodemailer for Node.js)
  - Configure SMTP transport with credentials from .env\n  - Create email template with dynamic content placeholders
  - **Extract student email address from Google OAuth login data**
  - Send email asynchronously after booking confirmation
  - Log email delivery status (success/failure)
  - Implement retry logic for failed email deliveries (up to 3 attempts)
  - Handle email errors gracefully without blocking booking confirmation

#### 2.15.3 Email Error Handling

- **If email delivery fails:**
  - Log error details for debugging
  - Do not block or rollback booking confirmation
  - Display in-app notification to student as fallback
  - Retry email delivery in background
  - Store failed email attempts in database for manual review
\n### 2.16 In-App Communication System

#### 2.16.1 Communication Trigger Condition

- **In-app chat and call features become available ONLY after driver confirms booking (booking status = CONFIRMED)**
- **Communication interface appears in both student and driver interfaces once ride is confirmed**
- **Communication remains active until ride is marked as COMPLETED**
- **Communication features are disabled before driver confirmation and after ride completion**
\n#### 2.16.2 Phone Number Display

- **When driver confirms booking:**
  - **Driver's phone number displayed prominently to student in ride details section with large, bold font**
  - **Student's phone number displayed prominently to driver in ride details section with large, bold font**
- **Phone numbers displayed with clickable call icon (teal background with phone icon) for direct dialing**
- **Phone numbers remain visible throughout ride until completion**
- **Phone number display format: +91 XXXXX XXXXX with call icon button next to it**
- **Call icon button styled with teal background (#00BCD4), white phone icon, rounded corners, and tap feedback animation**

#### 2.16.3 In-App Chat Feature

##### Chat Interface
- **Dedicated chat interface accessible from ride details screen**
- **Chat button prominently displayed in student and driver interfaces after booking confirmation**
- **Chat button styled with teal background (#00BCD4), white chat bubble icon, and label: 'Chat with Driver' / 'Chat with Student'**\n- **Chat button positioned below phone number display in ride details section**
- **Chat interface opens in modal or separate screen**
- **Chat interface displays:**
  - Conversation history (all messages exchanged during current ride)
  - Message input field at bottom
  - Send button\n  - Timestamp for each message
  - Sender identification (Student/Driver)

##### Chat Functionality
- **Real-time message delivery using WebSocket or polling mechanism**
- **Messages sent instantly and displayed in both student and driver chat interfaces**
- **Message history persisted in database for current ride**
- **Unread message counter displayed on chat button**
- **Push notification sent when new message arrives (if app is in background)**
- **Chat history cleared after ride completion**

##### Chat UI/UX\n- **Clean, modern chat interface with message bubbles**
- **Student messages aligned to right with blue background**
- **Driver messages aligned to left with gray background**
- **Timestamp displayed below each message in small gray font**
- **Auto-scroll to latest message when new message arrives**
- **Message input field with placeholder text: Type your message...**
- **Send button with paper plane icon**
- **Loading indicator while message is being sent**
- **Delivery confirmation (checkmark) when message is successfully delivered**

#### 2.16.4 In-App Call Feature

##### Call Interface
- **Call button displayed next to phone number in ride details section**
- **Call button styled with teal background (#00BCD4), white phone icon, and label: Call Driver / Call Student**
- **Clicking call button initiates in-app voice call**
\n##### Call Functionality
- **Use WebRTC or third-party calling API (e.g., Twilio, Agora) for in-app voice calls**
- **Call connects directly within the app without leaving the interface**
- **Call interface displays:**
  - Caller/receiver name
  - Call duration timer
  - Mute button
  - Speaker button
  - End call button
- **Call status indicators: Connecting, Ringing, Connected, Call Ended**
- **Call history logged in database with timestamp and duration**
- **Push notification sent when incoming call arrives (if app is in background)**\n\n##### Call UI/UX\n- **Full-screen call interface with caller/receiver name at top**
- **Large circular profile icon or avatar in center**
- **Call duration timer displayed prominently**
- **Mute, speaker, and end call buttons at bottom in horizontal layout**
- **Mute button toggles microphone on/off with visual indicator**
- **Speaker button toggles speakerphone on/off with visual indicator**
- **End call button in red with phone hang-up icon**
- **Call status text displayed below profile icon (e.g., Connecting..., Ringing..., Connected)**
- **Smooth transition animations when call starts and ends**

#### 2.16.5 Communication Data Management

##### Chat Message Storage
- **Create CHAT_MESSAGES table to store chat messages**
- **Each message record contains:**
  - Message ID (primary key)
  - Ride ID (foreign key to AUTO_BOOKINGS)
  - Sender ID (foreign key to USERS)\n  - Receiver ID (foreign key to USERS)
  - Message text
  - Timestamp
  - Is read (boolean)
\n##### Call History Storage
- **Create CALL_HISTORY table to store call records**
- **Each call record contains:**
  - Call ID (primary key)
  - Ride ID (foreign key to AUTO_BOOKINGS)
  - Caller ID (foreign key to USERS)\n  - Receiver ID (foreign key to USERS)
  - Call start timestamp
  - Call end timestamp\n  - Call duration (in seconds)
  - Call status (Completed, Missed, Failed)

##### Communication History
- **Students and drivers can view communication history in ride details**
- **History displays:**\n  - All chat messages exchanged during ride
  - All call records with duration and timestamp
- **Communication history cleared after ride completion (optional retention for support purposes)**

#### 2.16.6 Communication Security and Privacy

- **All chat messages encrypted in transit using HTTPS/TLS**
- **Phone numbers displayed only to confirmed ride participants**
- **Communication features disabled after ride completion to prevent misuse**
- **Option to report inappropriate messages or calls**
- **Admin dashboard to monitor and review reported communication issues**
\n### 2.17 Real-Time Weather Information Display

#### 2.17.1 Weather Data Source and Location

- **Integrate Weather API (e.g., OpenWeather API) to fetch real-time weather data**
- **Weather data fetched exclusively for MBU campus location**
- **Use fixed coordinates or city data for:**
  - Location: Mohan Babu University\n  - City: Rangampeta, Chittoor
  - State: Andhra Pradesh
  - Country: India
- **Store Weather API credentials in .env file:**
  - WEATHER_API_KEY=your_weather_api_key_here
  - WEATHER_API_URL=https://api.openweathermap.org/data/2.5/weather (or equivalent)
- **Backend fetches weather data at regular intervals (e.g., every 30 minutes) to ensure freshness**
\n#### 2.17.2 Weather Data to Display

- **Fetch and display the following weather information:**
  - Current temperature (in Celsius)
  - Current weather condition (e.g., Sunny, Rainy, Foggy, Cloudy)
- **Map raw weather API data to simple condition labels:**
  - Rain → Rainy
  - Clear → Sunny
  - Fog/Mist → Foggy\n  - Clouds → Cloudy
- **Do not display complex metrics such as:**
  - Humidity
  - Wind speed
  - Atmospheric pressure
  - Hourly forecast
  - Weather alerts
\n#### 2.17.3 Weather Card UI Design

- **Display weather information in a minimal, non-clickable card**
- **Weather card positioned at the top of the homepage, above main booking actions**
- **Card content format:**
  - 📍 Mohan Babu University
  - 🌡️ [Temperature]°C
  - [Weather Icon] [Condition]
- **Example display:**
  - 📍 Mohan Babu University
  - 🌡️ 32°C
  - ☀️ Sunny
- **Weather card styling:**
  - Small, compact card with rounded corners (8px radius)
  - Subtle shadow for depth
  - Light background color (white or light gray in light mode, dark gray in dark mode)
  - Bold font for temperature and condition
  - Icon representing weather condition (sun for Sunny, cloud for Cloudy, raindrop for Rainy, fog icon for Foggy)
- **Card is always visible and non-interactive (no click action)**

#### 2.17.4 Weather API Integration

- **Backend implementation:**
  - Use Weather API (e.g., OpenWeather API) to fetch current weather data
  - API endpoint example: https://api.openweathermap.org/data/2.5/weather?q=Rangampeta,Chittoor,IN&appid=YOUR_API_KEY&units=metric
  - Parse API response to extract:\n    - Temperature (main.temp)
    - Weather condition (weather[0].main)
  - Map weather condition to simple labels (Sunny, Rainy, Foggy, Cloudy)
  - Cache weather data for 30 minutes to reduce API calls
  - Handle API errors gracefully (display fallback message if weather data unavailable)
- **Frontend implementation:**
  - **Fetch weather data from backend API endpoint on homepage load**
  - **Display weather card at top of homepage**
  - **Update weather data automatically every 30 minutes (or on page refresh)**
  - **Display loading indicator while fetching weather data**
  - **Display error message if weather data fetch fails (e.g., Unable to load weather data)**
  - **Connect frontend weather component to backend weather API endpoint**
  - **Implement automatic refresh mechanism using setInterval or similar method**
  - **Handle loading and error states with appropriate UI feedback**

#### 2.17.5 Weather Data Error Handling

- **If Weather API call fails:**
  - Log error details for debugging
  - Display fallback message in weather card: Weather data unavailable
  - Retry API call in background after 5 minutes
  - Do not block homepage loading or other features
- **If API key is invalid or missing:**
  - Log error and display message: Weather service not configured
  - Provide admin notification to configure Weather API key
\n#### 2.17.6 Weather Card Placement and Visibility

- **Weather card displayed prominently at the top of the homepage**
- **Positioned above main booking actions (Book Auto, Share Ride buttons)**
- **Card remains visible at all times (no option to hide or minimize)**
- **Card is non-clickable and serves informational purpose only**
- **Weather card adapts to theme settings (light mode and dark mode)**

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
  - **Include user ID, role, gender, and email address in token payload**
  - Set proper expiration time from JWT_EXPIRATION variable
  - Implement token verification middleware for protected routes
  - Validate token signature, expiration, and payload structure
  - Return 401 status with clear error message for invalid/expired tokens
  - Implement refresh token mechanism for seamless re-authentication
- Frontend JWT handling:\n  - Store JWT in httpOnly cookies or secure localStorage
  - Include token in Authorization header: 'Bearer YOUR_JWT_TOKEN'
  - Implement automatic token refresh before expiration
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
  - **Dynamic quiz question generation with MCQ format**
  - **Quiz answer explanation generation**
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
    - Send clear prompt to Gemini specifying expected output format (JSON with day, start_time, end_time)\n    - Parse API response and extract structured data
    - Display extracted timetable to user for verification before saving
    - Provide fallback option for manual entry if extraction fails
  - For holiday extraction:
    - Validate PDF contains calendar data before processing
    - Send specific prompt requesting holiday dates in structured format
    - Parse response and convert dates to standard format (YYYY-MM-DD)
    - Display extracted holidays in calendar view for user confirmation
    - Allow manual addition/removal of holidays if extraction is incomplete
  - **For quiz question generation:**
    - **Send structured prompt to Gemini API specifying:**
      - Coding language (e.g., 'Python')
      - Question context (e.g., 'Data Structures')
      - Difficulty level (e.g., 'Intermediate')
      - Request format: 'Generate one multiple-choice question with 4 options (A, B, C, D), identify the correct answer, and provide a detailed explanation.'
    - **Parse API response to extract:**
      - Question text
      - Option A, B, C, D texts
      - Correct answer identifier
      - Explanation text
    - **Validate response structure before displaying to student**
    - **If response is malformed or incomplete, retry API call up to 3 times**
    - **If all retries fail, display error message and allow student to end quiz**
  - Display user-friendly error messages:\n    - 'Failed to extract timetable. Please check file format and try again.'
    - 'Failed to extract holidays. Please verify the calendar PDF and retry.'
    - **'Failed to load quiz question. Please check connection and try again.'**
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
- **Real-time updates for requestor when host accepts ride request (notification and 'Complete Ride' button activation)**
- **Real-time updates for host interface when requestor completes ride (participant status update)**
- **Real-time cancellation updates: when student cancels booking, immediately remove from all drivers' request lists**
- **Real-time completion updates: when either student or driver completes ride, update status for both parties**
- **Real-time chat message delivery and display**
- **Real-time call status updates (connecting, ringing, connected, ended)**
- **Real-time phone number display updates: when driver confirms booking, phone numbers immediately appear in both student and driver interfaces**
- **Real-time weather data updates: weather card refreshes automatically every 30 minutes**
\n### 3.6 Scheduled Background Jobs

- Implement nightly scheduled job at 8:00 PM for automatic booking generation
- Job must check timetables, leaves, and holidays for all eligible students
- Generate advance bookings and notify drivers\n- **Implement scheduled job to fetch weather data every 30 minutes**\n\n### 3.7 AI Integration

- Integrate Gemini AI via API key for:
  - Timetable extraction from PDF/image uploads
  - Academic calendar parsing for holiday detection
  - **Real-time quiz question generation in MCQ format**
  - **Dynamic answer explanation generation**
- Ensure accurate extraction of class timings and holiday dates
- **Ensure accurate generation of quiz questions matching student preferences**
- Handle API rate limits and error responses gracefully
\n### 3.8 Database Schema Requirements

#### 3.8.1 Separate Tables for Ride Types

- Create distinct tables:\n  - AUTO_BOOKINGS: For auto-rickshaw bookings
  - STUDENT_RIDES: For student ride-sharing offers
  - RIDE_PARTICIPATIONS: For ride-sharing participant records
  - **QUIZ_SESSIONS: For quiz session tracking**
  - **QUIZ_ANSWERS: For individual quiz answer records (no separate QUESTIONS table needed since questions are generated dynamically)**
  - **CHAT_MESSAGES: For in-app chat message storage**
  - **CALL_HISTORY: For in-app call record storage**
- No foreign key relationships between auto bookings and student rides
- Maintain separate history queries and views
- **Link quiz sessions to auto bookings via ride_id foreign key**
- **Link chat messages and call history to auto bookings via ride_id foreign key**
- **RIDE_PARTICIPATIONS table must include completion_status field to track individual participant completion**
- **AUTO_BOOKINGS table must include cancellation_timestamp and cancellation_reason fields**
\n#### 3.8.2 Gender-Based Filtering Logic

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

#### 3.8.6 Quiz Data Storage Logic

- **QUIZ_ANSWERS table stores complete question data from Gemini API response:**
  - Answer ID (primary key)
  - Session ID (foreign key to QUIZ_SESSIONS)
  - Question text (full text from API)
  - Option A text\n  - Option B text
  - Option C text
  - Option D text
  - Student's selected answer (A, B, C, or D)
  - Correct answer (A, B, C, or D)
  - Explanation text (from API)
  - Is correct (boolean)
  - Timestamp\n- **No separate QUESTIONS table needed since all questions are dynamically generated and stored per session**
- **Index session_id for fast retrieval of all questions in a quiz session**
- **Index is_correct for quick calculation of correct answer count**
\n#### 3.8.7 Ride Participation Completion Tracking

- **RIDE_PARTICIPATIONS table must include:**
  - Participation ID (primary key)
  - Ride ID (foreign key to STUDENT_RIDES)
  - Participant ID (foreign key to USERS)\n  - Request timestamp
  - Acceptance timestamp
  - Completion timestamp
  - Participation status (PENDING, CONFIRMED, COMPLETED)
- **Index participation_status for fast filtering of active/completed participations**
- **Index ride_id for fast retrieval of all participants for a specific ride**
\n#### 3.8.8 Booking Cancellation Tracking
\n- **AUTO_BOOKINGS table must include:**
  - Booking ID (primary key)
  - Student ID (foreign key to USERS)\n  - Driver ID (foreign key to USERS, nullable before acceptance)
  - Pickup location
  - Drop location
  - Booking timestamp
  - Acceptance timestamp (nullable)
  - Completion timestamp (nullable)
  - Cancellation timestamp (nullable)
  - Cancellation reason (nullable)
  - Booking status (PENDING, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED)
- **Index booking_status for fast filtering of active/cancelled bookings**
- **Index student_id for fast retrieval of student's booking history**

#### 3.8.9 Chat Message Storage Logic

- **CHAT_MESSAGES table structure:**
  - Message ID (primary key)
  - Ride ID (foreign key to AUTO_BOOKINGS)
  - Sender ID (foreign key to USERS)
  - Receiver ID (foreign key to USERS)
  - Message text (VARCHAR or TEXT)
  - Timestamp (DATETIME)
  - Is read (BOOLEAN, default FALSE)
- **Index ride_id for fast retrieval of all messages for a specific ride**
- **Index sender_id and receiver_id for fast filtering of messages by user**
- **Index timestamp for chronological ordering of messages**
\n#### 3.8.10 Call History Storage Logic

- **CALL_HISTORY table structure:**
  - Call ID (primary key)\n  - Ride ID (foreign key to AUTO_BOOKINGS)
  - Caller ID (foreign key to USERS)
  - Receiver ID (foreign key to USERS)\n  - Call start timestamp (DATETIME)
  - Call end timestamp (DATETIME, nullable)
  - Call duration (INTEGER, in seconds)
  - Call status (ENUM: Completed, Missed, Failed)
- **Index ride_id for fast retrieval of all calls for a specific ride**
- **Index caller_id and receiver_id for fast filtering of calls by user**
- **Index call_start_timestamp for chronological ordering of calls**

### 3.9 Email Service Integration

- **Configure email service in backend using SMTP or email API**
- **Store email credentials in .env file (EMAIL_SERVICE, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM)**
- **Use email library (e.g., Nodemailer for Node.js) to send emails**
- **Create HTML email templates with dynamic content placeholders**
- **Extract student email address from Google OAuth login data and store in user profile**
- **Send confirmation email asynchronously after driver confirms booking**
- **Implement retry logic for failed email deliveries**
- **Log email delivery status for monitoring and debugging**
- **Handle email errors gracefully without blocking booking confirmation**

### 3.10 WebRTC or Third-Party Calling API Integration

- **Integrate WebRTC for peer-to-peer voice calls within the app**
- **Alternative: Use third-party calling API (e.g., Twilio, Agora, Vonage) for managed voice call infrastructure**
- **Store API credentials in .env file:**
  - CALLING_API_KEY=your_calling_api_key_here
  - CALLING_API_SECRET=your_calling_api_secret_here
  - CALLING_APP_ID=your_calling_app_id_here (if applicable)
- **Backend implementation:**
  - Generate call tokens or session IDs for authenticated users
  - Implement call initiation endpoint to establish connection between student and driver
  - Implement call status tracking (connecting, ringing, connected, ended)\n  - Store call records in CALL_HISTORY table
  - Handle call errors and disconnections gracefully
- **Frontend implementation:**
  - Use WebRTC API or third-party SDK to establish voice call\n  - Display call interface with mute, speaker, and end call controls
  - Handle call status updates in real-time
  - Provide clear visual feedback for call connection status
\n### 3.11 WebSocket or Polling for Real-Time Chat

- **Implement WebSocket connection for real-time chat message delivery**
- **Alternative: Use polling mechanism (HTTP requests every 2-5 seconds) if WebSocket is not feasible**
- **Backend implementation:**
  - Set up WebSocket server (e.g., Socket.io for Node.js)
  - Authenticate WebSocket connections using JWT tokens
  - Implement message broadcasting to specific users (student and driver)
  - Store messages in CHAT_MESSAGES table\n  - Handle WebSocket disconnections and reconnections
- **Frontend implementation:**
  - Establish WebSocket connection after booking confirmation
  - Listen for incoming messages and display in chat interface
  - Send messages via WebSocket and update UI immediately
  - Handle connection errors and retry logic
  - Display connection status indicator (connected/disconnected)

### 3.12 Weather API Integration

- **Integrate Weather API (e.g., OpenWeather API) to fetch real-time weather data**\n- **Store Weather API credentials in .env file:**\n  - WEATHER_API_KEY=your_weather_api_key_here
  - WEATHER_API_URL=https://api.openweathermap.org/data/2.5/weather (or equivalent)
- **Backend implementation:**\n  - Use Weather API to fetch current weather data for MBU campus location
  - API endpoint example: https://api.openweathermap.org/data/2.5/weather?q=Rangampeta,Chittoor,IN&appid=YOUR_API_KEY&units=metric
  - Parse API response to extract temperature and weather condition
  - Map weather condition to simple labels (Sunny, Rainy, Foggy, Cloudy)\n  - Cache weather data for 30 minutes to reduce API calls
  - Implement scheduled job to refresh weather data every 30 minutes\n  - Handle API errors gracefully (log errors, display fallback message)
  - **Create backend API endpoint (e.g., /api/weather) to serve weather data to frontend**
  - **Endpoint returns JSON response with temperature and condition**
- **Frontend implementation:**
  - **Fetch weather data from backend API endpoint (/api/weather) on homepage load**
  - **Display weather card at top of homepage**
  - **Update weather data automatically every 30 minutes using setInterval or similar method**
  - **Display loading indicator while fetching weather data**
  - **Display error message if weather data fetch fails (e.g., Unable to load weather data)**
  - **Connect weather component to backend endpoint and handle loading/error states**

## 4. Business Rules\n
### 4.1 Verification Requirements

- All rides (auto bookings and student ride-sharing) must have MBU as either pickup or drop location
- Only MBU-verified students can access ride-sharing features
- **Only MBU-verified students can access quiz feature**
- **Only confirmed ride participants (student and driver) can access in-app chat and call features**
\n### 4.2 Auto-Rickshaw Booking Cancellation\n
- **Students can cancel bookings ONLY before driver acceptance**
- **Cancellation button visible and active when booking status is PENDING**
- **Once driver accepts (status changes to CONFIRMED), cancellation is no longer allowed**
- **Cancellation button is hidden or disabled after driver acceptance**
- **Cancelled bookings are removed from driver request lists immediately**
- **Cancellation triggers real-time update across all driver interfaces**
- **Cancelled bookings appear in student's ride history with CANCELLED status**
- **Cancellation timestamp recorded in database**

### 4.3 Driver Assignment\n
- Notify nearby available drivers for instant bookings
- Auto-assign driver before ride time for scheduled bookings
- Send reminder notifications to assigned drivers
- Prevent multiple drivers from accepting the same booking through atomic locking mechanism
- **Send confirmation email to student when driver confirms booking**
- **Display driver phone number prominently to student with call icon**
- **Display student phone number prominently to driver with call icon**
- **Enable in-app chat button (teal background with chat bubble icon)**
- **Enable in-app call button (teal background with phone icon)**
- **Enable 'Complete Ride' button for both student and driver after acceptance**
\n### 4.4 Automated Booking Rules

- Auto bookings generated only for weekdays (Monday to Friday)
- Saturday and Sunday are default holidays
- No bookings generated on student leave days or official holidays
- Students must complete initial setup (address, timetable, settings) for auto booking to activate
\n### 4.5 Ride Completion Rules

- **'Complete Ride' button appears for student after driver accepts booking (status = CONFIRMED)**
- **'Complete Ride' button appears for driver after accepting booking**
- **Either student or driver can mark ride as completed**
- **When either party clicks 'Complete Ride', system updates ride status to COMPLETED for both parties**
- **Real-time synchronization ensures both interfaces reflect completion status immediately**
- Only host can mark student ride-sharing as completed
- **Individual participants can mark their own participation as completed independently**
- Once completed, ride cannot be reopened or modified
- Completed rides automatically appear in respective ride history with timestamp
- **When ride is marked as COMPLETED, any active quiz session automatically ends**
- **When ride is marked as COMPLETED, in-app chat and call features are disabled**
- **When participant marks participation as COMPLETED, their ride details move to ride-sharing history**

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
\n#### 4.6.3 Seat Management Rules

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
  - System creates RIDE_PARTICIPATION record with status CONFIRMED
  - Reduces available seats by 1
  - **Sends confirmation notification to requestor with message: Your ride request has been accepted! The host will contact you soon.**
  - **Requestor's name moves to Confirmed Passengers section in host interface**
  - Requestor receives host contact information
  - Requestor views ride details and meeting point
  - **'Complete Ride' button becomes visible in requestor interface**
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
\n#### 4.6.7 Participant Ride Completion Rules

- **After host accepts request, requestor sees 'Complete Ride' button in their interface**
- **'Complete Ride' button remains visible throughout journey until clicked**
- **Requestor clicks 'Complete Ride' button upon reaching destination**
- **System updates RIDE_PARTICIPATION record:**
  - Set completion_timestamp to current time
  - Update participation_status to COMPLETED
- **Ride details automatically moved to requestor's ride-sharing history**
- **Requestor's completed ride displays:**
  - Ride date and time
  - Route details (start_address → end_address)
  - Host details (name, vehicle type, vehicle number)
  - Participation status: COMPLETED
- **Host interface updates in real-time to reflect requestor's completion status**
- **Host can view which participants have completed their journey**
- **If all participants complete ride, host can mark entire ride as COMPLETED**
\n### 4.7 Data Separation Rules

- Auto-rickshaw bookings and student ride-sharing data must never mix
- Separate database tables for each ride type
- Separate history views for each ride type
- Separate analytics and reporting for each service
- **Quiz data stored in separate tables (QUIZ_SESSIONS, QUIZ_ANSWERS)**
- **Quiz history displayed separately from ride history**
- **Chat messages and call history stored in separate tables (CHAT_MESSAGES, CALL_HISTORY)**
- **Communication history linked to auto bookings only**
\n### 4.8 Driver Matching Request Display Rules

- **Only display ride requests where student's pickup and drop locations exactly match driver's route**
- **Exact match means character-for-character comparison or validated normalized address comparison**
- **Requests with partial matches, similar addresses, or non-matching routes are excluded**
- **Display updates in real-time or at frequent intervals (every 5-10 seconds)**
- **If no matching requests exist, display clear empty state message**
- **Driver can view student name and request timestamp for each matching request**
- **Driver can take action (accept/view details) directly from the matching request list**

### 4.9 Quiz Access and Execution Rules

#### 4.9.1 Quiz Availability and Trigger\n
- **Quiz feature becomes available ONLY after driver confirms booking (booking status = CONFIRMED)**
- **This is the sole and exclusive trigger condition for quiz access**
- **'Play Quiz' button appears in student interface once driver is assigned**
- **Quiz remains accessible throughout journey until ride status changes to COMPLETED**
- **Student cannot access quiz before driver confirmation or after ride completion**
- **No other point in the ride lifecycle allows quiz access**
\n#### 4.9.2 Quiz Format and Unlimited Serving

- **Quiz is exclusively in Multiple-Choice Question (MCQ) format**
- **No predefined maximum limit to number of questions**
- **System continuously serves new questions via Gemini API for as long as student continues playing**
- **Quiz session ends only when:**
  - Student clicks 'End Quiz' button (voluntary termination)
  - Student clicks 'Complete Ride' button (ride completion)
  - Ride status changes to COMPLETED (automatic termination)
\n#### 4.9.3 Quiz Preference Rules

- **All three preferences (coding language, question context, difficulty level) must be selected before quiz can start**
- **'Play Quiz' button remains disabled until all preferences are set**
- **Preferences are locked once quiz starts and cannot be changed mid-session**
- **Preferences reset after quiz ends, allowing new customization for next session**
\n#### 4.9.4 Quiz Question Rules and Solution Concealment

- **Questions are served one at a time in linear progression**
- **All questions dynamically generated by Gemini API based on student preferences**
- **Student must submit answer before proceeding to next question**
- **No option to skip questions or return to previous questions**
- **CRITICAL RULE: Correct answers and explanations must NEVER be shown immediately after submission**
- **System records answer silently without any feedback**
- **Next question loads immediately without revealing correctness of previous answer**
- **Questions continuously served until student ends quiz or ride completes**

#### 4.9.5 Quiz Termination Rules

- **Quiz automatically ends when:**
  - Student clicks 'End Quiz' button (voluntary termination)
  - Student clicks 'Complete Ride' button (ride completion)
  - Ride status changes to COMPLETED (automatic termination)
- **Confirmation dialog appears when student clicks 'End Quiz' voluntarily**
- **No confirmation required for automatic termination (ride completion)**
- **All answered questions are saved to database regardless of termination method**
\n#### 4.9.6 Quiz Results and Aggregated Solution Display Rules

- **Results screen displays immediately after quiz ends**
- **Final score calculated as: (correct answers / total questions answered) × 100**
- **Each question awards 1 mark for correct answer, 0 marks for incorrect answer**
- **Results include aggregated display of ALL questions with:**
  - Question text
  - Student's selected answer
  - Correct answer
  - Detailed explanation (generated by Gemini API)
- **Solutions are displayed ONLY at the very end of quiz session, never during quiz**
- **Student can review all incorrect answers with explanations**
- **Student can optionally review all questions (correct and incorrect)**
- **Results are saved to quiz history and remain accessible after session ends**

#### 4.9.7 Quiz Data Persistence Rules

- **Each quiz session creates a record in QUIZ_SESSIONS table**
- **Each answered question creates a record in QUIZ_ANSWERS table with complete question data from Gemini API**
- **Quiz history is separate from ride history**
- **Students can view past quiz sessions with full details (score, questions, answers, explanations)**
- **Quiz data is never deleted, allowing students to track learning progress over time**

### 4.10 Email Notification Rules

- **Confirmation email sent to student immediately after driver confirms booking**
- **Email sent to the email address used for Google login**
- **Email contains complete ride details (driver name, vehicle number, pickup time, pickup location, drop location, payment mode)**
- **Email delivery failures do not block or rollback booking confirmation**
- **Failed email deliveries are retried in background (up to 3 attempts)**
- **In-app notification serves as fallback if email delivery fails**
- **Email credentials stored securely in .env file**
- **Email service errors logged for monitoring and debugging**

### 4.11 Ride-Sharing Notification Rules

- **When host accepts ride request, system sends confirmation notification to requestor**
- **Notification message: Your ride request has been accepted! The host will contact you soon.**
- **Notification triggers real-time UI update in requestor interface**
- **Requestor's name moves to Confirmed Passengers section in host interface**
- **'Complete Ride' button becomes visible in requestor interface immediately after acceptance**
- **Notification includes host contact information for direct communication**
\n### 4.12 Ride Completion by Both Parties Rules

- **After driver accepts auto-rickshaw booking, both student and driver can complete the ride**
- **'Complete Ride' button is visible and active for both parties once booking status is CONFIRMED**
- **Either party can click 'Complete Ride' to end the ride**
- **When either party completes the ride:**
  - System updates ride status to COMPLETED
  - Completion timestamp recorded in database
  - Real-time synchronization updates both student and driver interfaces
  - Ride details moved to ride history for both parties
  - Any active quiz session automatically ends
  - In-app chat and call features are disabled
  - 'Complete Ride' button becomes disabled for both parties
- **No confirmation dialog required when completing ride**
- **Ride cannot be reopened or modified after completion**
\n### 4.13 In-App Communication Rules

#### 4.13.1 Communication Availability

- **In-app chat and call features become available ONLY after driver confirms booking (booking status = CONFIRMED)**
- **Communication interface appears in both student and driver interfaces once ride is confirmed**
- **Communication remains active until ride is marked as COMPLETED**
- **Communication features are disabled before driver confirmation and after ride completion**
\n#### 4.13.2 Phone Number Display Rules

- **Driver's phone number displayed prominently to student after booking confirmation with large, bold font**
- **Student's phone number displayed prominently to driver after booking confirmation with large, bold font**\n- **Phone numbers displayed with clickable call icon (teal background with phone icon) for direct dialing**
- **Phone numbers remain visible throughout ride until completion**
- **Phone numbers are hidden after ride completion**
- **Phone number display format: +91 XXXXX XXXXX with call icon button next to it**

#### 4.13.3 Chat Message Rules

- **Chat messages delivered in real-time using WebSocket or polling**
- **Message history persisted in database for current ride**
- **Unread message counter displayed on chat button**
- **Push notification sent when new message arrives (if app is in background)**
- **Chat history cleared after ride completion (optional retention for support purposes)**
- **No character limit for messages (reasonable limit enforced at backend, e.g., 1000 characters)**

#### 4.13.4 Call Rules

- **In-app voice calls initiated directly within the app**
- **Call connects using WebRTC or third-party calling API**
- **Call duration tracked and stored in database**
- **Call history logged with timestamp and duration**
- **Push notification sent when incoming call arrives (if app is in background)**
- **Call automatically ends when ride is marked as COMPLETED**
\n#### 4.13.5 Communication Privacy Rules

- **All chat messages encrypted in transit using HTTPS/TLS**
- **Phone numbers displayed only to confirmed ride participants**
- **Communication features disabled after ride completion to prevent misuse**
- **Option to report inappropriate messages or calls**
- **Admin dashboard to monitor and review reported communication issues**

### 4.14 Weather Display Rules

- **Weather data fetched exclusively for MBU campus location (Mohan Babu University, Rangampeta, Chittoor, Andhra Pradesh, India)**
- **Weather card displays current temperature and simple weather condition only**
- **Weather condition mapped to simple labels: Sunny, Rainy, Foggy, Cloudy**
- **No complex metrics displayed (humidity, wind, pressure, hourly forecast, alerts)**
- **Weather card positioned at top of homepage, above main booking actions**
- **Weather card is always visible and non-clickable**
- **Weather data refreshed automatically every 30 minutes**
- **Weather card adapts to theme settings (light mode and dark mode)**
- **If weather data fetch fails, display fallback message: Weather data unavailable**
- **Frontend weather component must be connected to backend weather API endpoint**
- **Weather data fetched from backend on homepage load and refreshed automatically**

## 5. Design Style\n
- Color Scheme: Primary blue (#1E88E5) representing trust and reliability, with accent orange (#FF9800) for action buttons and alerts, complemented by neutral grays for backgrounds; Dark mode uses deep navy (#0D1B2A) as primary background with muted blue (#2C5F8D) accents; Green (#4CAF50) for ride-sharing features to differentiate from auto bookings; **Purple (#9C27B0) for quiz feature to distinguish from other services**; **Red (#F44336) for cancellation button**; **Teal (#00BCD4) for in-app chat and call features**; **Light blue (#03A9F4) for weather card background in light mode, dark blue (#1565C0) for weather card background in dark mode**
- Layout: Card-based design with clear separation between auto bookings, ride-sharing, quiz, communication, and weather sections; **weather card positioned prominently at top of homepage, above main booking actions**; tabbed interface for switching between 'Book Auto', 'Share Ride', 'Quiz', and 'Messages' modes; **prominent 'Play Quiz' button in student dashboard (visible only when ride is confirmed)**; **prominent 'Start a Ride' button in student dashboard with vehicle details form**; split-screen view for driver-student real-time sync; dedicated settings section for timetable upload, leave management, holiday extraction, payment preferences, and vehicle details; separate history tabs for auto bookings, ride-sharing, quiz sessions, and communication history; **gender selection modal during first-time login**; **'Find a Ride' section with dual drop-down menus for start_address and end_address selection, followed by dedicated 'Search' button and 'Refresh' button**; **dedicated 'Matching Requests' section in driver interface displaying filtered list of students with exact address matches**; **quiz preference selection screen with three stacked dropdown menus and centered 'Play Quiz' button**; **quiz question display screen with large question text, four answer option buttons, and 'Submit Answer' button**; **quiz results screen with prominent score display, expandable answer review cards, and action buttons**; **Confirmed Passengers section in host interface displaying accepted requestors with completion status indicators**; **'Complete Ride' button in requestor interface (visible after host acceptance)**; **'Cancel Booking' button in student interface (visible only when booking status is PENDING)**; **'Complete Ride' button visible for both student and driver after booking acceptance**; **dedicated chat interface with message bubbles and input field**; **call interface with caller name, duration timer, and control buttons**; **phone number display section prominently positioned in ride details with large, bold font and clickable call icon (teal background with phone icon)**; **chat button (teal background with chat bubble icon and label: Chat with Driver / Chat with Student) positioned below phone number display**; **weather card with minimal design, displaying location icon, temperature, and weather condition icon with label**\n- Visual Details: Rounded corners (8px radius) for cards and buttons, subtle shadows for depth, bold sans-serif fonts for headings, clear iconography for ride status indicators (car icon for ride-sharing, auto icon for auto bookings, brain icon for quiz feature, chat bubble icon for messages, phone icon for calls, **cloud/sun/rain/fog icons for weather conditions**), gender badges with distinct colors (blue for male, pink for female, purple for other), seat availability indicators with progress bars, **vehicle details input fields with validation icons**, **address drop-down menus with saved address icons**, **search button with magnifying glass icon**, **matching indicator badges showing exact address matches**, **timestamp display in gray color with clock icon**, **student name in bold with profile icon**, **route details with arrow icon (pickup → drop)**; **quiz preference dropdowns with rounded corners and subtle shadows**; **'Play Quiz' button with gradient background (purple to blue) when active, gray when disabled**; **question counter badge in top left corner**; **answer option buttons with hover effect and selection highlight**; **'Submit Answer' button in primary blue, 'End Quiz' button in secondary gray**; **score display with circular progress chart in purple**; **answer review cards with student's answer and correct answer side-by-side, explanation text below**; **explanation text in smaller font with lightbulb icon**; **Confirmed Passengers cards with participant name, acceptance timestamp, and completion status badge (green checkmark for completed, gray clock for in progress)**; **'Complete Ride' button in requestor interface with green background and checkmark icon**; **notification badge with confirmation message and host contact info**; **'Cancel Booking' button with red background and X icon**; **'Complete Ride' button with green background and checkmark icon for both student and driver**; **disabled 'Cancel Booking' button in gray when booking is confirmed**; **chat message bubbles with rounded corners (student messages in blue, driver messages in gray)**; **message timestamp in small gray font below each bubble**; **unread message counter badge in red on chat button**; **call button with phone icon and teal background**; **call interface with large circular profile icon, call duration timer, and control buttons (mute, speaker, end call)**; **phone number display with large, bold font (minimum 18px), format: +91 XXXXX XXXXX, positioned prominently in ride details section with clear label: Driver Phone Number / Student Phone Number**; **clickable call icon button (teal background #00BCD4, white phone icon, rounded corners, minimum 44x44 pixels) positioned directly next to phone number**; **chat button (teal background #00BCD4, white chat bubble icon, label: Chat with Driver / Chat with Student, rounded corners, minimum 44x44 pixels) positioned below phone number display with 16px margin**; **weather card with small, compact design (maximum width 300px), rounded corners (8px radius), subtle shadow, light background (white in light mode, dark gray in dark mode), bold font for temperature (minimum 20px), weather condition icon (sun, cloud, raindrop, fog) with label in regular font (minimum 14px), location icon (pin) with location name in smaller font (minimum 12px)**\n- Interactive Elements: Real-time status badges (Pending/Confirmed/In Progress/Completed/Full/Cancelled), animated transitions for booking confirmations, prominent 'Complete Ride' button with confirmation dialog, theme toggle switch in settings menu, calendar interface for leave and holiday management, 'Extract Holidays' action button after academic calendar upload, **vehicle details form with validation and save button**, ride request cards with accept/reject buttons, seat counter with visual feedback, gender filter toggle in ride search, retry and manual entry buttons for failed AI extractions, **'Start a Ride' call-to-action button with icon in dashboard**, **real-time notification badges for matching ride requests**, **'Search' button with loading animation during query execution**, **'Request Ride' button with confirmation modal**, **approval/rejection action buttons in host's request management interface**, **'Accept Request' and 'View Details' buttons in driver's matching request cards**, **real-time update indicator (e.g., pulsing dot) showing live data sync**, **empty state illustration with message when no matching requests exist**; **'Play Quiz' button with pulsing animation when ride is confirmed**; **dropdown menus with smooth expand/collapse animation**; **answer option buttons with tap feedback (scale animation)**; **'Submit Answer' button with loading spinner during Gemini API call**; **'End Quiz' confirmation dialog with 'Yes' and 'Cancel' buttons**; **results screen with fade-in animation**; **expandable answer review cards with smooth accordion animation**; **'Review All Questions' button with scroll-to-top functionality**; **'Start New Quiz' button with reset animation**; **quiz history cards with tap-to-expand functionality**; **email icon with notification badge indicating confirmation email sent**; **confirmation notification toast with slide-in animation when host accepts request**; **'Complete Ride' button with tap feedback and success animation**; **Confirmed Passengers section with real-time status updates and smooth transitions**; **completion status badge with color-coded indicators (green for completed, gray for in progress)**; **'Cancel Booking' button with confirmation dialog: Are you sure you want to cancel this booking?**; **cancellation confirmation toast with slide-in animation**; **'Complete Ride' button with tap feedback for both student and driver**; **real-time completion status update animation when either party completes ride**; **chat button with unread message counter badge**; **chat interface with smooth slide-in animation**; **message input field with send button (paper plane icon)**; **message bubbles with fade-in animation**; **call button with phone icon and tap feedback**; **call interface with full-screen overlay and smooth transition**; **mute and speaker buttons with toggle animation**; **end call button with tap feedback and call termination animation**; **phone number display with tap-to-call functionality (clicking phone number or call icon initiates in-app call)**; **hover effect on call icon button (slight scale increase and shadow)**; **chat button with hover effect (slight scale increase and shadow)**; **real-time phone number display update animation when driver confirms booking**; **weather card with subtle fade-in animation on homepage load**; **weather icon with smooth transition when weather condition changes**; **loading indicator displayed while fetching weather data**; **error state with retry button if weather data fetch fails**\n
## 6. Reference Files

1. Uploaded images: image.png, image-2.png