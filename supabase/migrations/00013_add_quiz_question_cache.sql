-- Create quiz question cache table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  options JSONB NOT NULL, -- Array of 4 options
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  difficulty TEXT DEFAULT 'medium', -- easy, medium, hard
  category TEXT DEFAULT 'general', -- general, traffic, safety, etc.
  used_count INTEGER DEFAULT 0, -- Track how many times this question was used
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_quiz_questions_difficulty ON quiz_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_category ON quiz_questions(category);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_used_count ON quiz_questions(used_count);

-- Enable RLS
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read questions (no auth required for quiz)
CREATE POLICY "Anyone can read quiz questions"
  ON quiz_questions
  FOR SELECT
  USING (true);

-- Only service role can insert/update questions (via edge function)
CREATE POLICY "Service role can manage quiz questions"
  ON quiz_questions
  FOR ALL
  USING (auth.role() = 'service_role');

-- Insert some default offline questions for fallback
INSERT INTO quiz_questions (question, options, correct_answer, explanation, difficulty, category) VALUES
  (
    'What is the maximum speed limit in residential areas in India?',
    '["20 km/h", "30 km/h", "40 km/h", "50 km/h"]',
    '40 km/h',
    'In residential areas, the speed limit is typically 40 km/h to ensure safety of pedestrians and residents.',
    'easy',
    'traffic'
  ),
  (
    'What does a red traffic light mean?',
    '["Slow down", "Stop completely", "Proceed with caution", "Speed up"]',
    'Stop completely',
    'A red traffic light means you must stop completely before the stop line or intersection.',
    'easy',
    'traffic'
  ),
  (
    'What should you do when an ambulance approaches with sirens on?',
    '["Speed up", "Stop immediately", "Give way by moving to the side", "Continue at same speed"]',
    'Give way by moving to the side',
    'You must give way to emergency vehicles by safely moving to the side of the road.',
    'medium',
    'safety'
  ),
  (
    'What is the minimum age to drive a car in India?',
    '["16 years", "18 years", "21 years", "25 years"]',
    '18 years',
    'The minimum age to obtain a driving license for a car in India is 18 years.',
    'easy',
    'general'
  ),
  (
    'What does a yellow traffic light indicate?',
    '["Stop if safe to do so", "Speed up to cross", "No change in speed", "Reverse"]',
    'Stop if safe to do so',
    'A yellow light means the signal is about to turn red. You should stop if it is safe to do so.',
    'medium',
    'traffic'
  ),
  (
    'What should you do if your brakes fail while driving?',
    '["Jump out of the vehicle", "Use handbrake gradually", "Accelerate", "Turn off engine immediately"]',
    'Use handbrake gradually',
    'If brakes fail, gradually apply the handbrake while downshifting to slow down safely.',
    'hard',
    'safety'
  ),
  (
    'What is the purpose of a zebra crossing?',
    '["For vehicles to park", "For pedestrians to cross safely", "For emergency vehicles only", "For decoration"]',
    'For pedestrians to cross safely',
    'Zebra crossings are designated areas for pedestrians to cross the road safely.',
    'easy',
    'traffic'
  ),
  (
    'What should you do when driving in heavy rain?',
    '["Increase speed", "Use high beam lights", "Reduce speed and increase following distance", "Turn off lights"]',
    'Reduce speed and increase following distance',
    'In heavy rain, reduce speed and maintain a greater following distance for safety.',
    'medium',
    'safety'
  ),
  (
    'What does a triangular road sign indicate?',
    '["Mandatory instruction", "Warning or caution", "Information", "Prohibition"]',
    'Warning or caution',
    'Triangular signs are used to warn drivers of potential hazards ahead.',
    'medium',
    'traffic'
  ),
  (
    'What is the safe following distance in normal conditions?',
    '["1 second", "2 seconds", "3 seconds", "5 seconds"]',
    '3 seconds',
    'A 3-second following distance is recommended in normal driving conditions.',
    'medium',
    'safety'
  ),
  (
    'What should you do before changing lanes?',
    '["Just turn the steering wheel", "Check mirrors and blind spots", "Honk continuously", "Speed up"]',
    'Check mirrors and blind spots',
    'Always check mirrors and blind spots before changing lanes to ensure safety.',
    'easy',
    'safety'
  ),
  (
    'What does a circular road sign with a red border indicate?',
    '["Warning", "Mandatory instruction", "Prohibition", "Information"]',
    'Prohibition',
    'Circular signs with red borders indicate prohibitions or restrictions.',
    'medium',
    'traffic'
  ),
  (
    'What is the purpose of wearing a seatbelt?',
    '["To look professional", "To prevent ejection in a crash", "To avoid police fines only", "For comfort"]',
    'To prevent ejection in a crash',
    'Seatbelts prevent ejection from the vehicle and reduce injury severity in crashes.',
    'easy',
    'safety'
  ),
  (
    'What should you do at a stop sign?',
    '["Slow down only", "Stop completely", "Honk and proceed", "Speed up"]',
    'Stop completely',
    'At a stop sign, you must come to a complete stop before proceeding.',
    'easy',
    'traffic'
  ),
  (
    'What is the correct way to use a roundabout?',
    '["Enter from any direction", "Give way to traffic from the right", "Speed through quickly", "Stop in the middle"]',
    'Give way to traffic from the right',
    'When entering a roundabout, give way to traffic already in the roundabout from your right.',
    'medium',
    'traffic'
  ),
  (
    'What should you do if you feel drowsy while driving?',
    '["Drink coffee and continue", "Open windows and continue", "Stop and rest", "Speed up to reach faster"]',
    'Stop and rest',
    'If you feel drowsy, the safest option is to stop and rest before continuing.',
    'medium',
    'safety'
  ),
  (
    'What is the purpose of indicators/turn signals?',
    '["To decorate the vehicle", "To communicate your intentions to other road users", "To show off", "No specific purpose"]',
    'To communicate your intentions to other road users',
    'Indicators are used to signal your intentions to turn or change lanes to other drivers.',
    'easy',
    'traffic'
  ),
  (
    'What should you do when approaching a school zone?',
    '["Speed up to pass quickly", "Honk continuously", "Reduce speed and be alert for children", "No special action needed"]',
    'Reduce speed and be alert for children',
    'School zones require reduced speed and extra caution for children crossing.',
    'easy',
    'safety'
  ),
  (
    'What is the correct position for adjusting mirrors?',
    '["To see your own car mostly", "To minimize blind spots", "To see the sky", "Mirrors are not important"]',
    'To minimize blind spots',
    'Mirrors should be adjusted to minimize blind spots and maximize visibility.',
    'medium',
    'safety'
  ),
  (
    'What should you do if you miss your exit on a highway?',
    '["Reverse back", "Stop and turn around", "Continue to next exit", "Cut across lanes quickly"]',
    'Continue to next exit',
    'If you miss your exit, continue to the next exit safely. Never reverse or stop on a highway.',
    'medium',
    'safety'
  );

COMMENT ON TABLE quiz_questions IS 'Cache of quiz questions to reduce API calls and enable offline functionality';