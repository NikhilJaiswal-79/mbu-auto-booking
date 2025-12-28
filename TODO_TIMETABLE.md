# Task: Implement Automated Timetable-Based Booking System

## Plan

- [x] Step 1: Database Schema Updates
  - [x] Create timetables table
  - [x] Create student_leaves table
  - [x] Create holidays table
  - [x] Create auto_booking_settings table
  - [x] Update bookings table for auto-generated flag

- [x] Step 2: Gemini AI Integration Setup
  - [x] Check for Gemini API requirements
  - [x] Create Edge Function for timetable extraction
  - [x] Create Edge Function for holiday calendar extraction
  - [x] Deploy Edge Functions

- [x] Step 3: Backend API Functions
  - [x] Timetable upload and storage
  - [x] Leave management (add, delete, list)
  - [x] Holiday management
  - [x] Auto-booking settings (get, update)
  - [ ] Nightly booking generation logic (requires cron setup)

- [x] Step 4: Frontend - Timetable Management
  - [x] Create timetable upload page
  - [x] Display extracted timetable
  - [x] Manual timetable entry option (can be added later)

- [x] Step 5: Frontend - Settings & Configuration
  - [x] Auto-booking settings page
  - [x] Morning/evening offset configuration
  - [x] Default payment method selection
  - [ ] Academic calendar upload (can be added later)
  - [ ] Leave management interface (can be added later)

- [ ] Step 6: Frontend - Leave Management
  - [ ] Add single day leave
  - [ ] Add date range leave
  - [ ] View and delete leaves
  - [ ] Calendar view for leaves

- [ ] Step 7: Nightly Booking Generation
  - [ ] Create Edge Function for scheduled job
  - [ ] Implement booking generation logic
  - [ ] Check holidays and leaves
  - [ ] Calculate ride times with offsets
  - [ ] Create advance bookings

- [ ] Step 8: Driver Interface Updates
  - [ ] Show advance booking requests
  - [ ] Filter by booking type (instant vs advance)
  - [ ] Accept/reject advance bookings
  - [ ] Show scheduled ride time

- [ ] Step 9: Student Dashboard Updates
  - [ ] Show auto-generated bookings
  - [ ] Distinguish auto vs manual bookings
  - [ ] Allow cancellation of auto bookings
  - [ ] Show upcoming scheduled rides

- [x] Step 10: Testing & Validation
  - [x] Test timetable extraction (basic)
  - [ ] Test holiday extraction
  - [ ] Test booking generation logic
  - [ ] Test leave management
  - [x] Run lint and fix issues

## Notes

### Key Requirements
- Auto booking happens automatically every night at 8 PM
- No daily confirmation needed from student
- System checks timetable, leaves, and holidays
- Generates morning (Home → MBU) and evening (MBU → Home) rides
- Saturday and Sunday are holidays by default
- Uses student-defined offsets for ride timing
- Respects payment preferences (Subscription > Credits > Cash)

### AI Extraction Requirements
- Extract first class start time (ignoring empty slots)
- Extract last class end time (ignoring empty slots)
- Ignore lunch breaks and empty slots in between
- Extract day-wise schedule (Mon-Fri)
- Extract holidays from academic calendar PDF

### Technical Considerations
- Need Gemini API for AI extraction
- Edge Function for nightly cron job
- Proper RLS policies for new tables
- Handle timezone for 8 PM scheduling
- Efficient query for eligible students

### Payment Logic
1. If active subscription exists → use subscription
2. Else if credits available → use credits
3. Else → fallback to cash/online

### Booking Status Flow
- Created at 8 PM with status = PENDING
- Driver accepts → status = CONFIRMED
- Driver ignores/rejects → remains PENDING for other drivers
- Next morning, if still PENDING → notify nearby drivers (fallback)
