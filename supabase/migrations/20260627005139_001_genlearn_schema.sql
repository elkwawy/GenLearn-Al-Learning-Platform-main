/*
# GenLearn Database Schema

Creates the complete schema for the AI-powered learning platform including:
- Courses, sections, lectures hierarchy
- Quiz system with multiple quiz types
- User progress tracking
- Gamification (XP, levels, badges, certificates)

## Tables Created:
1. `courses` - Generated courses from PDFs
2. `sections` - Course sections
3. `lectures` - Video lectures within sections
4. `quizzes` - Lecture, section, and course quizzes
5. `quiz_questions` - Individual questions for each quiz
6. `user_courses` - User enrollment and progress
7. `user_lectures` - Lecture completion tracking
8. `user_quiz_attempts` - Quiz attempt history
9. `user_xp` - Experience points ledger
10. `user_badges` - Earned badges
11. `user_certificates` - Completion certificates

## Security:
- All tables have RLS enabled
- Owner-scoped policies using auth.uid()
- User can only access their own data
*/

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  thumbnail_url text,
  difficulty text NOT NULL DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'error')),
  total_duration_minutes integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Sections table
CREATE TABLE IF NOT EXISTS sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Lectures table
CREATE TABLE IF NOT EXISTS lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  video_url text,
  transcript text,
  duration_seconds integer DEFAULT 0,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Quizzes table (for lecture, section, and course quizzes)
CREATE TABLE IF NOT EXISTS quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  section_id uuid REFERENCES sections(id) ON DELETE CASCADE,
  lecture_id uuid REFERENCES lectures(id) ON DELETE CASCADE,
  quiz_type text NOT NULL CHECK (quiz_type IN ('lecture', 'section', 'course')),
  title text NOT NULL,
  description text,
  passing_score integer NOT NULL DEFAULT 70,
  time_limit_minutes integer,
  max_attempts integer DEFAULT 3,
  created_at timestamptz DEFAULT now()
);

-- Quiz questions table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  options jsonb NOT NULL,
  correct_answer_index integer NOT NULL,
  explanation text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- User course enrollment and progress
CREATE TABLE IF NOT EXISTS user_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  progress_percent integer DEFAULT 0,
  last_lecture_id uuid REFERENCES lectures(id),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- User lecture completion tracking
CREATE TABLE IF NOT EXISTS user_lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lecture_id uuid NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  completed boolean DEFAULT false,
  watch_time_seconds integer DEFAULT 0,
  notes text,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, lecture_id)
);

-- User quiz attempts
CREATE TABLE IF NOT EXISTS user_quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id uuid NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  score integer NOT NULL,
  passed boolean NOT NULL,
  answers jsonb NOT NULL,
  time_taken_seconds integer,
  attempt_number integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- User XP (experience points ledger)
CREATE TABLE IF NOT EXISTS user_xp (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  xp_amount integer NOT NULL,
  source text NOT NULL CHECK (source IN ('lecture_complete', 'quiz_pass', 'course_complete', 'streak_bonus', 'badge_reward')),
  source_id uuid,
  description text,
  created_at timestamptz DEFAULT now()
);

-- User badges
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_type text NOT NULL,
  badge_name text NOT NULL,
  earned_at timestamptz DEFAULT now(),
  UNIQUE(user_id, badge_type)
);

-- User certificates
CREATE TABLE IF NOT EXISTS user_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  certificate_url text,
  issued_at timestamptz DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- User learning streak
CREATE TABLE IF NOT EXISTS user_streaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak integer DEFAULT 0,
  longest_streak integer DEFAULT 0,
  last_activity_date date,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_xp ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;

-- Courses policies
DROP POLICY IF EXISTS "select_own_courses" ON courses;
CREATE POLICY "select_own_courses" ON courses FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_courses" ON courses;
CREATE POLICY "insert_own_courses" ON courses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_courses" ON courses;
CREATE POLICY "update_own_courses" ON courses FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_courses" ON courses;
CREATE POLICY "delete_own_courses" ON courses FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Sections policies (inherit from course ownership)
DROP POLICY IF EXISTS "select_own_sections" ON sections;
CREATE POLICY "select_own_sections" ON sections FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = sections.course_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_sections" ON sections;
CREATE POLICY "insert_own_sections" ON sections FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = sections.course_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_sections" ON sections;
CREATE POLICY "update_own_sections" ON sections FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = sections.course_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_sections" ON sections;
CREATE POLICY "delete_own_sections" ON sections FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = sections.course_id AND courses.user_id = auth.uid())
  );

-- Lectures policies (inherit from course ownership)
DROP POLICY IF EXISTS "select_own_lectures" ON lectures;
CREATE POLICY "select_own_lectures" ON lectures FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM sections JOIN courses ON courses.id = sections.course_id WHERE sections.id = lectures.section_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_lectures" ON lectures;
CREATE POLICY "insert_own_lectures" ON lectures FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM sections JOIN courses ON courses.id = sections.course_id WHERE sections.id = lectures.section_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_lectures" ON lectures;
CREATE POLICY "update_own_lectures" ON lectures FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM sections JOIN courses ON courses.id = sections.course_id WHERE sections.id = lectures.section_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_lectures" ON lectures;
CREATE POLICY "delete_own_lectures" ON lectures FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM sections JOIN courses ON courses.id = sections.course_id WHERE sections.id = lectures.section_id AND courses.user_id = auth.uid())
  );

-- Quizzes policies
DROP POLICY IF EXISTS "select_own_quizzes" ON quizzes;
CREATE POLICY "select_own_quizzes" ON quizzes FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = quizzes.course_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_quizzes" ON quizzes;
CREATE POLICY "insert_own_quizzes" ON quizzes FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = quizzes.course_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_quizzes" ON quizzes;
CREATE POLICY "update_own_quizzes" ON quizzes FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = quizzes.course_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_quizzes" ON quizzes;
CREATE POLICY "delete_own_quizzes" ON quizzes FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE courses.id = quizzes.course_id AND courses.user_id = auth.uid())
  );

-- Quiz questions policies
DROP POLICY IF EXISTS "select_own_quiz_questions" ON quiz_questions;
CREATE POLICY "select_own_quiz_questions" ON quiz_questions FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM quizzes JOIN courses ON courses.id = quizzes.course_id WHERE quizzes.id = quiz_questions.quiz_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_quiz_questions" ON quiz_questions;
CREATE POLICY "insert_own_quiz_questions" ON quiz_questions FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM quizzes JOIN courses ON courses.id = quizzes.course_id WHERE quizzes.id = quiz_questions.quiz_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_quiz_questions" ON quiz_questions;
CREATE POLICY "update_own_quiz_questions" ON quiz_questions FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM quizzes JOIN courses ON courses.id = quizzes.course_id WHERE quizzes.id = quiz_questions.quiz_id AND courses.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_quiz_questions" ON quiz_questions;
CREATE POLICY "delete_own_quiz_questions" ON quiz_questions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM quizzes JOIN courses ON courses.id = quizzes.course_id WHERE quizzes.id = quiz_questions.quiz_id AND courses.user_id = auth.uid())
  );

-- User courses policies
DROP POLICY IF EXISTS "select_own_user_courses" ON user_courses;
CREATE POLICY "select_own_user_courses" ON user_courses FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_courses" ON user_courses;
CREATE POLICY "insert_own_user_courses" ON user_courses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_user_courses" ON user_courses;
CREATE POLICY "update_own_user_courses" ON user_courses FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_user_courses" ON user_courses;
CREATE POLICY "delete_own_user_courses" ON user_courses FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- User lectures policies
DROP POLICY IF EXISTS "select_own_user_lectures" ON user_lectures;
CREATE POLICY "select_own_user_lectures" ON user_lectures FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_lectures" ON user_lectures;
CREATE POLICY "insert_own_user_lectures" ON user_lectures FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_user_lectures" ON user_lectures;
CREATE POLICY "update_own_user_lectures" ON user_lectures FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_user_lectures" ON user_lectures;
CREATE POLICY "delete_own_user_lectures" ON user_lectures FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- User quiz attempts policies
DROP POLICY IF EXISTS "select_own_user_quiz_attempts" ON user_quiz_attempts;
CREATE POLICY "select_own_user_quiz_attempts" ON user_quiz_attempts FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_quiz_attempts" ON user_quiz_attempts;
CREATE POLICY "insert_own_user_quiz_attempts" ON user_quiz_attempts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- User XP policies
DROP POLICY IF EXISTS "select_own_user_xp" ON user_xp;
CREATE POLICY "select_own_user_xp" ON user_xp FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_xp" ON user_xp;
CREATE POLICY "insert_own_user_xp" ON user_xp FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- User badges policies
DROP POLICY IF EXISTS "select_own_user_badges" ON user_badges;
CREATE POLICY "select_own_user_badges" ON user_badges FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_badges" ON user_badges;
CREATE POLICY "insert_own_user_badges" ON user_badges FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- User certificates policies
DROP POLICY IF EXISTS "select_own_user_certificates" ON user_certificates;
CREATE POLICY "select_own_user_certificates" ON user_certificates FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_certificates" ON user_certificates;
CREATE POLICY "insert_own_user_certificates" ON user_certificates FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- User streaks policies
DROP POLICY IF EXISTS "select_own_user_streaks" ON user_streaks;
CREATE POLICY "select_own_user_streaks" ON user_streaks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_streaks" ON user_streaks;
CREATE POLICY "insert_own_user_streaks" ON user_streaks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_user_streaks" ON user_streaks;
CREATE POLICY "update_own_user_streaks" ON user_streaks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_courses_user_id ON courses(user_id);
CREATE INDEX IF NOT EXISTS idx_sections_course_id ON sections(course_id);
CREATE INDEX IF NOT EXISTS idx_lectures_section_id ON lectures(section_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_course_id ON quizzes(course_id);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz_id ON quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_user_id ON user_courses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_lectures_user_id ON user_lectures(user_id);
CREATE INDEX IF NOT EXISTS idx_user_quiz_attempts_user_id ON user_quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_user_xp_user_id ON user_xp(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_certificates_user_id ON user_certificates(user_id);
CREATE INDEX IF NOT EXISTS idx_user_streaks_user_id ON user_streaks(user_id);