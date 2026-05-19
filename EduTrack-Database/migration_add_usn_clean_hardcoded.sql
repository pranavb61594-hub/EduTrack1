-- ============================================================
--  EduTrack Migration Script
--  Run this on your TiDB/MySQL database to apply all changes
--  without needing a full backend restart first.
-- ============================================================

-- Step 1: Add USN column to students table (if not exists)
ALTER TABLE students ADD COLUMN IF NOT EXISTS usn VARCHAR(20) UNIQUE;

-- Step 2: Delete all hardcoded sample students (and their related data via CASCADE)
-- First delete related records since cascade may not auto-fire in all MySQL modes
DELETE FROM attendance WHERE student_id IN (
  SELECT student_id FROM students 
  WHERE email IN ('arjun@college.edu','priya@college.edu','ravi@college.edu','sneha@college.edu',
                  'kiran@college.edu','divya@college.edu','rahul@college.edu','anjali@college.edu')
);
DELETE FROM marks WHERE student_id IN (
  SELECT student_id FROM students 
  WHERE email IN ('arjun@college.edu','priya@college.edu','ravi@college.edu','sneha@college.edu',
                  'kiran@college.edu','divya@college.edu','rahul@college.edu','anjali@college.edu')
);
DELETE FROM students 
WHERE email IN ('arjun@college.edu','priya@college.edu','ravi@college.edu','sneha@college.edu',
                'kiran@college.edu','divya@college.edu','rahul@college.edu','anjali@college.edu');

-- Step 3: Also clear any students uploaded with wrong data (numbers as names like "1", "2", "3")
-- These were created when the endpoint was /api/auth/register-student (typo, returned 404)
-- Delete any students whose names are just numbers
DELETE FROM attendance WHERE student_id IN (SELECT student_id FROM students WHERE name REGEXP '^[0-9]+$');
DELETE FROM marks WHERE student_id IN (SELECT student_id FROM students WHERE name REGEXP '^[0-9]+$');
DELETE FROM students WHERE name REGEXP '^[0-9]+$';

-- Step 4: Delete all students not yet imported via correct CSV flow
-- (Only do this if you want a clean slate before re-uploading CSV)
-- Uncomment below to wipe ALL students:
-- DELETE FROM attendance;
-- DELETE FROM marks;
-- DELETE FROM students;

-- Verify current state
SELECT COUNT(*) AS total_students FROM students;
SELECT student_id, usn, name, email, department, year FROM students ORDER BY student_id;
