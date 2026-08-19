import { Router } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Assignment } from '../models/Assignment.js';
import { Attendance } from '../models/Attendance.js';
import { Exam } from '../models/Exam.js';
import { Result } from '../models/Result.js';
import { Notice } from '../models/Notice.js';
import { Department } from '../models/Department.js';
import { Report } from '../models/Report.js';
import { requireAuth, requireRole } from '../utils/auth.js';

const router = Router();

const getUserId = (user) => user?.customId || user?._id?.toString();

const getPublicUser = (user) => {
  if (!user) return null;
  const plain = user.toObject ? user.toObject() : { ...user };
  const { password, ...safeUser } = plain;
  return { ...safeUser, id: getUserId(user) };
};

const buildUserLookup = (id) => {
  const conditions = [{ customId: id }];

  if (id && mongoose.Types.ObjectId.isValid(id)) {
    conditions.push({ _id: new mongoose.Types.ObjectId(id) });
  }

  return { $or: conditions };
};

const buildCourseLookup = (id) => {
  const conditions = [{ code: id }];

  if (id && mongoose.Types.ObjectId.isValid(id)) {
    conditions.push({ _id: new mongoose.Types.ObjectId(id) });
  }

  return { $or: conditions };
};

const findUserByTokenId = async (id) => {
  if (!id) return null;

  return User.findOne(buildUserLookup(id));
};

const getStudentId = (user) => getUserId(user) || user?._id?.toString();

// Global Dashboard Overview
router.get('/dashboard', requireAuth, async (req, res) => {
  const [users, courses, notices, assignments, departments] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Notice.countDocuments(),
    Assignment.countDocuments(),
    Department.countDocuments(),
  ]);

  res.status(200).json({
    role: req.user.role,
    summary: {
      users,
      courses,
      notices,
      assignments,
      departments,
    },
  });
});

// Global Search API
router.get('/search', requireAuth, async (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.status(200).json({ courses: [], notices: [], assignments: [] });

  const [courses, notices, assignments] = await Promise.all([
    Course.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { code: { $regex: q, $options: 'i' } },
        { department: { $regex: q, $options: 'i' } },
      ],
    }),
    Notice.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { message: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ],
    }),
    Assignment.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { courseCode: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ],
    }),
  ]);

  res.status(200).json({ courses, notices, assignments });
});

/* ==========================================================================
   STUDENT ROUTES
   ========================================================================== */

router.get('/student/profile', requireAuth, requireRole('student'), async (req, res) => {
  const user = await findUserByTokenId(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  res.status(200).json({ user: getPublicUser(user) });
});

router.put('/student/profile', requireAuth, requireRole('student'), async (req, res) => {
  const { name, phone, bio, department } = req.body || {};
  const user = await findUserByTokenId(req.user.id);

  if (!user) return res.status(404).json({ message: 'User not found' });

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (bio) user.bio = bio;
  if (department) user.department = department;

  await user.save();
  res.status(200).json({ message: 'Profile updated successfully', user: getPublicUser(user) });
});

router.get('/student/courses', requireAuth, requireRole('student'), async (req, res) => {
  const allCourses = await Course.find({});
  const enrolled = allCourses.filter((course) => (course.enrolledStudents || []).includes(req.user.id));
  const available = allCourses.filter((course) => !(course.enrolledStudents || []).includes(req.user.id));

  res.status(200).json({ enrolled, available });
});

router.post('/student/courses/register', requireAuth, requireRole('student'), async (req, res) => {
  const { courseId } = req.body || {};
  if (!courseId) return res.status(400).json({ message: 'Course ID is required' });

  const course = await Course.findOne(buildCourseLookup(courseId));
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const studentId = req.user.id;
  if (!course.enrolledStudents) course.enrolledStudents = [];
  if (course.enrolledStudents.includes(studentId)) {
    return res.status(400).json({ message: 'Already enrolled in this course' });
  }

  if (course.enrolledStudents.length >= (course.maxCapacity || 40)) {
    return res.status(400).json({ message: 'Course capacity reached' });
  }

  course.enrolledStudents.push(studentId);
  await course.save();

  const user = await findUserByTokenId(studentId);
  const existingAttendance = await Attendance.findOne({ studentId, courseCode: course.code });
  if (!existingAttendance) {
    await Attendance.create({
      studentId,
      studentName: user ? user.name : req.user.email,
      courseCode: course.code,
      courseName: course.name,
      present: 0,
      total: 0,
      records: [],
    });
  }

  res.status(200).json({ message: `Successfully registered for ${course.name}`, course });
});

router.post('/student/courses/drop', requireAuth, requireRole('student'), async (req, res) => {
  const { courseId } = req.body || {};
  if (!courseId) return res.status(400).json({ message: 'Course ID is required' });

  const course = await Course.findOne(buildCourseLookup(courseId));
  if (!course) return res.status(404).json({ message: 'Course not found' });

  course.enrolledStudents = (course.enrolledStudents || []).filter((id) => id !== req.user.id);
  await course.save();

  res.status(200).json({ message: `Dropped course ${course.name}` });
});

router.get('/student/attendance', requireAuth, requireRole('student'), async (req, res) => {
  const attendance = await Attendance.find({ studentId: req.user.id });
  res.status(200).json({ attendance });
});

router.get('/student/assignments', requireAuth, requireRole('student'), async (req, res) => {
  const assignments = await Assignment.find({});
  const studentAssignments = assignments.map((assign) => {
    const submission = (assign.submissions || []).find((s) => s.studentId === req.user.id) || null;
    return {
      ...assign.toObject(),
      submission,
    };
  });

  res.status(200).json({ assignments: studentAssignments });
});

router.post('/student/assignments/:id/submit', requireAuth, requireRole('student'), async (req, res) => {
  const { id } = req.params;
  const { fileUrl = 'submission_doc.pdf' } = req.body || {};

  const assign = await Assignment.findById(id);
  if (!assign) return res.status(404).json({ message: 'Assignment not found' });

  const currentUser = await findUserByTokenId(req.user.id);
  const existingSubIndex = (assign.submissions || []).findIndex((s) => s.studentId === req.user.id);

  const submissionObj = {
    studentId: req.user.id,
    studentName: currentUser ? currentUser.name : req.user.email,
    submittedAt: new Date().toISOString(),
    fileUrl,
    grade: existingSubIndex >= 0 ? assign.submissions[existingSubIndex].grade : null,
    feedback: existingSubIndex >= 0 ? assign.submissions[existingSubIndex].feedback : '',
    status: existingSubIndex >= 0 && assign.submissions[existingSubIndex].status === 'Graded' ? 'Graded' : 'Submitted',
  };

  if (existingSubIndex >= 0) {
    assign.submissions[existingSubIndex] = submissionObj;
  } else {
    assign.submissions.push(submissionObj);
  }

  await assign.save();
  res.status(200).json({ message: 'Assignment submitted successfully', submission: submissionObj });
});

router.get('/student/exam-schedule', requireAuth, requireRole('student', 'faculty', 'admin'), async (req, res) => {
  const exams = await Exam.find({}).sort({ date: 1, createdAt: 1 });
  res.status(200).json({ exams });
});

router.get('/student/results', requireAuth, requireRole('student'), async (req, res) => {
  const resultObj = (await Result.findOne({ studentId: req.user.id })) || {
    studentId: req.user.id,
    cgpa: '3.80',
    totalCreditsCompleted: 36,
    semesters: [
      {
        term: 'Fall 2025 (Semester 3)',
        gpa: '3.80',
        courses: [
          { code: 'CS101', name: 'Intro to Programming', grade: 'A', credits: 3, points: 4.0 },
          { code: 'CS201', name: 'Data Structures', grade: 'A-', credits: 4, points: 3.7 },
        ],
      },
    ],
  };

  res.status(200).json({ results: resultObj.toObject ? resultObj.toObject() : resultObj });
});

router.get('/student/notices', requireAuth, async (req, res) => {
  const notices = await Notice.find({}).sort({ createdAt: -1 });
  res.status(200).json({ notices });
});

/* ==========================================================================
   FACULTY ROUTES
   ========================================================================== */

router.get('/faculty/profile', requireAuth, requireRole('faculty'), async (req, res) => {
  const user = await findUserByTokenId(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  res.status(200).json({ user: getPublicUser(user) });
});

router.put('/faculty/profile', requireAuth, requireRole('faculty'), async (req, res) => {
  const { name, phone, title, department } = req.body || {};
  const user = await findUserByTokenId(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (title) user.title = title;
  if (department) user.department = department;

  await user.save();
  res.status(200).json({ message: 'Profile updated successfully', user: getPublicUser(user) });
});

router.get('/faculty/courses', requireAuth, requireRole('faculty'), async (req, res) => {
  const courses = await Course.find({
    $or: [{ instructorId: req.user.id }, { instructor: 'Faculty User' }],
  });
  res.status(200).json({ courses });
});

router.get('/faculty/attendance', requireAuth, requireRole('faculty'), async (req, res) => {
  const [students, attendance, courses] = await Promise.all([
    User.find({ role: 'student' }),
    Attendance.find({}),
    Course.find({}),
  ]);

  const normalizedStudents = students.map((student) => getPublicUser(student));

  res.status(200).json({ students: normalizedStudents, attendance, courses });
});

router.post('/faculty/attendance', requireAuth, requireRole('faculty'), async (req, res) => {
  const { courseCode, date, attendanceData } = req.body || {};
  if (!courseCode || !attendanceData) {
    return res.status(400).json({ message: 'Course code and attendance data are required' });
  }

  const course = await Course.findOne({ code: courseCode });
  const courseName = course ? course.name : courseCode;

  for (const [studentId, status] of Object.entries(attendanceData)) {
    let studentAtt = await Attendance.findOne({ studentId, courseCode });
    const studentUser = await User.findOne(buildUserLookup(studentId));

    if (!studentAtt) {
      studentAtt = new Attendance({
        studentId,
        studentName: studentUser ? studentUser.name : 'Student',
        courseCode,
        courseName,
        present: 0,
        total: 0,
        records: [],
      });
    }

    if (!studentAtt.records) studentAtt.records = [];
    const dateStr = date || new Date().toISOString().split('T')[0];

    const existingRecIndex = studentAtt.records.findIndex((record) => record.date === dateStr);
    if (existingRecIndex >= 0) {
      studentAtt.records[existingRecIndex].status = status;
    } else {
      studentAtt.records.push({ date: dateStr, status });
    }

    studentAtt.total = studentAtt.records.length;
    studentAtt.present = studentAtt.records.filter((record) => record.status === 'Present').length;
    await studentAtt.save();
  }

  res.status(200).json({ message: 'Attendance recorded successfully' });
});

router.get('/faculty/assignments', requireAuth, requireRole('faculty'), async (req, res) => {
  const [assignments, courses] = await Promise.all([
    Assignment.find({
      $or: [{ createdById: req.user.id }, { createdById: 'faculty-1' }],
    }),
    Course.find({}),
  ]);

  res.status(200).json({ assignments, courses });
});

router.post('/faculty/assignments', requireAuth, requireRole('faculty'), async (req, res) => {
  const { title, courseCode, dueDate, totalPoints, description } = req.body || {};
  if (!title || !courseCode || !dueDate) {
    return res.status(400).json({ message: 'Title, course code, and due date are required' });
  }

  const course = await Course.findOne({ code: courseCode });
  const newAssignment = await Assignment.create({
    title,
    courseCode,
    courseName: course ? course.name : courseCode,
    dueDate,
    totalPoints: Number(totalPoints) || 100,
    description: description || '',
    createdById: req.user.id,
    submissions: [],
  });

  res.status(201).json({ message: 'Assignment created successfully', assignment: newAssignment });
});

router.post('/faculty/grading', requireAuth, requireRole('faculty'), async (req, res) => {
  const { assignmentId, studentId, grade, feedback } = req.body || {};
  if (!assignmentId || !studentId || grade === undefined) {
    return res.status(400).json({ message: 'Assignment ID, student ID, and grade are required' });
  }

  const assign = await Assignment.findById(assignmentId);
  if (!assign) return res.status(404).json({ message: 'Assignment not found' });

  const student = await User.findOne(buildUserLookup(studentId));
  const subIndex = (assign.submissions || []).findIndex((s) => s.studentId === studentId);

  const submission = {
    studentId,
    studentName: student ? student.name : 'Student',
    submittedAt: new Date().toISOString(),
    fileUrl: 'manual_entry.pdf',
    grade: Number(grade),
    feedback: feedback || '',
    status: 'Graded',
  };

  if (subIndex === -1) {
    assign.submissions.push(submission);
  } else {
    assign.submissions[subIndex] = { ...assign.submissions[subIndex].toObject ? assign.submissions[subIndex].toObject() : assign.submissions[subIndex], ...submission };
  }

  await assign.save();
  res.status(200).json({ message: 'Grade submitted successfully' });
});

router.post('/faculty/results', requireAuth, requireRole('faculty'), async (req, res) => {
  const { studentId, courseCode, courseName, grade, credits = 3, term = 'Fall 2026' } = req.body || {};
  if (!studentId || !courseCode || !grade) {
    return res.status(400).json({ message: 'Student ID, course code, and grade are required' });
  }

  const gradePointMap = { A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, F: 0.0 };
  const points = gradePointMap[grade.toUpperCase()] || 3.0;

  let studentResult = await Result.findOne({ studentId });
  if (!studentResult) {
    studentResult = new Result({
      studentId,
      cgpa: '3.50',
      totalCreditsCompleted: 0,
      semesters: [],
    });
  }

  let sem = studentResult.semesters.find((s) => s.term === term);
  if (!sem) {
    sem = { term, gpa: '3.50', courses: [] };
    studentResult.semesters.push(sem);
  }

  const existingCourseIdx = sem.courses.findIndex((c) => c.code === courseCode);
  if (existingCourseIdx >= 0) {
    sem.courses[existingCourseIdx] = { code: courseCode, name: courseName || courseCode, grade: grade.toUpperCase(), credits: Number(credits), points };
  } else {
    sem.courses.push({ code: courseCode, name: courseName || courseCode, grade: grade.toUpperCase(), credits: Number(credits), points });
  }

  const totalSemPoints = sem.courses.reduce((acc, c) => acc + c.points * c.credits, 0);
  const totalSemCredits = sem.courses.reduce((acc, c) => acc + c.credits, 0);
  sem.gpa = totalSemCredits > 0 ? (totalSemPoints / totalSemCredits).toFixed(2) : '3.50';

  let allPoints = 0;
  let allCredits = 0;
  studentResult.semesters.forEach((s) => {
    s.courses.forEach((c) => {
      allPoints += c.points * c.credits;
      allCredits += c.credits;
    });
  });

  studentResult.cgpa = allCredits > 0 ? (allPoints / allCredits).toFixed(2) : '3.50';
  studentResult.totalCreditsCompleted = allCredits;

  await studentResult.save();
  res.status(200).json({ message: 'Student grade recorded and GPA updated', results: studentResult.toObject() });
});

/* ==========================================================================
   ADMIN ROUTES
   ========================================================================== */

router.get('/admin/profile', requireAuth, requireRole('admin'), async (req, res) => {
  const user = await findUserByTokenId(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  res.status(200).json({ user: getPublicUser(user) });
});

router.put('/admin/profile', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, phone, department } = req.body || {};
  const user = await findUserByTokenId(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (department) user.department = department;

  await user.save();
  res.status(200).json({ message: 'Profile updated successfully', user: getPublicUser(user) });
});

router.get('/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  const users = await User.find({});
  res.status(200).json({ users: users.map((u) => getPublicUser(u)) });
});

router.post('/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, email, password, role = 'student', department = 'Computer Science' } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: 'User with this email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({
    customId: `${role}-${Date.now()}`,
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role,
    department,
    status: 'active',
  });

  res.status(201).json({ message: 'User created successfully', user: getPublicUser(newUser) });
});

router.put('/admin/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { name, role, department, status } = req.body || {};

  const user = await User.findOne(buildUserLookup(id));
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (name) user.name = name;
  if (role) user.role = role;
  if (department) user.department = department;
  if (status) user.status = status;

  await user.save();
  res.status(200).json({ message: 'User updated successfully', user: getPublicUser(user) });
});

router.delete('/admin/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const user = await User.findOneAndDelete(buildUserLookup(id));

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.status(200).json({ message: 'User deleted successfully' });
});

router.post('/admin/courses', requireAuth, requireRole('admin'), async (req, res) => {
  const { code, name, department = 'Computer Science', credits = 3, instructor = 'Faculty User', schedule = 'TBD', room = 'Hall A', maxCapacity = 40, description = '' } = req.body || {};
  if (!code || !name) return res.status(400).json({ message: 'Course code and name are required' });

  const existingCourse = await Course.findOne({ code: code.trim() });
  if (existingCourse) {
    return res.status(409).json({ message: 'Course with this code already exists' });
  }

  const newCourse = await Course.create({
    code: code.trim().toUpperCase(),
    name,
    department,
    credits: Number(credits),
    instructor,
    instructorId: req.user.id,
    schedule,
    room,
    maxCapacity: Number(maxCapacity),
    enrolledStudents: [],
    description,
  });

  res.status(201).json({ message: 'Course created successfully', course: newCourse });
});

router.put('/admin/courses/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { name, credits, instructor, schedule, room, maxCapacity, description } = req.body || {};

  const course = await Course.findOne(buildCourseLookup(id));
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (name) course.name = name;
  if (credits) course.credits = Number(credits);
  if (instructor) course.instructor = instructor;
  if (schedule) course.schedule = schedule;
  if (room) course.room = room;
  if (maxCapacity) course.maxCapacity = Number(maxCapacity);
  if (description) course.description = description;

  await course.save();
  res.status(200).json({ message: 'Course updated successfully', course });
});

router.delete('/admin/courses/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const deleted = await Course.findOneAndDelete(buildCourseLookup(id));

  if (!deleted) {
    return res.status(404).json({ message: 'Course not found' });
  }

  res.status(200).json({ message: 'Course removed successfully' });
});

router.post('/admin/notices', requireAuth, requireRole('admin', 'faculty'), async (req, res) => {
  const { title, message, category = 'Academic', priority = 'Medium' } = req.body || {};
  if (!title || !message) return res.status(400).json({ message: 'Notice title and message are required' });

  const currentUser = await findUserByTokenId(req.user.id);
  const newNotice = await Notice.create({
    title,
    message,
    category,
    priority,
    date: new Date().toISOString().split('T')[0],
    author: currentUser ? currentUser.name : 'University Admin',
  });

  res.status(201).json({ message: 'Notice published successfully', notice: newNotice });
});

router.delete('/admin/notices/:id', requireAuth, requireRole('admin', 'faculty'), async (req, res) => {
  const { id } = req.params;
  const deleted = await Notice.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Notice not found' });

  res.status(200).json({ message: 'Notice deleted successfully' });
});

router.post('/admin/exams', requireAuth, requireRole('admin'), async (req, res) => {
  const { courseCode, subject, date, time, venue, seat } = req.body || {};
  if (!courseCode || !subject || !date || !time) {
    return res.status(400).json({ message: 'Course code, subject, date, and time are required' });
  }

  const newExam = await Exam.create({
    courseCode,
    subject,
    date,
    time,
    venue: venue || 'Main Hall',
    seat: seat || 'TBD',
  });

  res.status(201).json({ message: 'Exam scheduled successfully', exam: newExam });
});

router.delete('/admin/exams/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const deleted = await Exam.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Exam not found' });

  res.status(200).json({ message: 'Exam removed successfully' });
});

router.get('/admin/departments', requireAuth, requireRole('admin'), async (req, res) => {
  const departments = await Department.find({});
  res.status(200).json({ departments });
});

router.post('/admin/departments', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, code, head = 'TBD' } = req.body || {};
  if (!name || !code) return res.status(400).json({ message: 'Name and code are required' });

  const newDept = await Department.create({
    name,
    code: code.toUpperCase(),
    head,
    facultyCount: 0,
    studentCount: 0,
  });

  res.status(201).json({ message: 'Department added successfully', department: newDept });
});

router.delete('/admin/departments/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const deleted = await Department.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Department not found' });

  res.status(200).json({ message: 'Department removed' });
});

router.get('/admin/reports', requireAuth, requireRole('admin'), async (req, res) => {
  const reports = await Report.find({}).sort({ createdAt: -1 });
  res.status(200).json({ reports });
});

router.post('/admin/reports', requireAuth, requireRole('admin'), async (req, res) => {
  const { title, category = 'General', value = 'Generated' } = req.body || {};
  if (!title) return res.status(400).json({ message: 'Report title is required' });

  const newReport = await Report.create({
    title,
    category,
    date: new Date().toISOString().split('T')[0],
    value,
    status: 'Finalized',
  });

  res.status(201).json({ message: 'Report generated successfully', report: newReport });
});

router.delete('/admin/reports/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const deleted = await Report.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Report not found' });

  res.status(200).json({ message: 'Report deleted successfully' });
});

router.get('/admin/analytics', requireAuth, requireRole('admin'), async (req, res) => {
  const [studentsCount, facultyCount, adminCount, totalCourses, totalDepartments, activeAssignments] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'faculty' }),
    User.countDocuments({ role: 'admin' }),
    Course.countDocuments(),
    Department.countDocuments(),
    Assignment.countDocuments(),
  ]);

  res.status(200).json({
    analytics: {
      roleDistribution: [
        { name: 'Students', count: studentsCount },
        { name: 'Faculty', count: facultyCount },
        { name: 'Admins', count: adminCount },
      ],
      totalCourses,
      totalDepartments,
      activeAssignments,
      averageAttendance: '92.4%',
    },
  });
});

export default router;
