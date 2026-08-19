import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/connection.js';
import { User } from './models/User.js';
import { Course } from './models/Course.js';
import { Assignment } from './models/Assignment.js';
import { Attendance } from './models/Attendance.js';
import { Exam } from './models/Exam.js';
import { Result } from './models/Result.js';
import { Notice } from './models/Notice.js';
import { Department } from './models/Department.js';
import { Report } from './models/Report.js';

export const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Seeding MongoDB collections...');

    // 1. Seed Users
    await User.deleteMany({});
    const studentUser = await User.create({
      customId: 'student-1',
      name: 'Student User',
      email: 'student@example.com',
      password: await bcrypt.hash('student123', 10),
      role: 'student',
      department: 'Computer Science',
      status: 'active',
      phone: '+1 234-567-8900',
      enrollmentNo: 'CS-2023-042',
      semester: 'Semester 4',
      bio: 'Enthusiastic Computer Science student focusing on web development and algorithms.',
    });

    const facultyUser = await User.create({
      customId: 'faculty-1',
      name: 'Faculty User',
      email: 'faculty@example.com',
      password: await bcrypt.hash('faculty123', 10),
      role: 'faculty',
      department: 'Computer Science',
      status: 'active',
      phone: '+1 987-654-3210',
      employeeId: 'FAC-809',
      title: 'Associate Professor',
    });

    const adminUser = await User.create({
      customId: 'admin-1',
      name: 'Admin User',
      email: 'admin@example.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin',
      department: 'Administration',
      status: 'active',
      phone: '+1 555-019-2831',
      employeeId: 'ADM-001',
    });

    console.log('✔ Users seeded (Student, Faculty, Admin)');

    // 2. Seed Courses
    await Course.deleteMany({});
    await Course.create([
      {
        code: 'CS101',
        name: 'Intro to Programming',
        department: 'Computer Science',
        credits: 3,
        instructor: facultyUser.name,
        instructorId: facultyUser._id.toString(),
        schedule: 'Mon / Wed 10:00 AM - 11:30 AM',
        room: 'Lab 201',
        maxCapacity: 40,
        enrolledStudents: [studentUser._id.toString()],
        description: 'Fundamentals of programming using Python and basic problem solving techniques.',
      },
      {
        code: 'CS201',
        name: 'Data Structures & Algorithms',
        department: 'Computer Science',
        credits: 4,
        instructor: facultyUser.name,
        instructorId: facultyUser._id.toString(),
        schedule: 'Tue / Thu 01:00 PM - 02:30 PM',
        room: 'Hall B',
        maxCapacity: 35,
        enrolledStudents: [studentUser._id.toString()],
        description: 'Arrays, Linked Lists, Stacks, Queues, Trees, Graphs and sorting algorithms.',
      },
      {
        code: 'CS301',
        name: 'Database Management Systems',
        department: 'Computer Science',
        credits: 3,
        instructor: 'Dr. Sarah Connor',
        instructorId: '',
        schedule: 'Fri 09:00 AM - 12:00 PM',
        room: 'Lab 105',
        maxCapacity: 30,
        enrolledStudents: [],
        description: 'Relational database model, SQL, normalization, and indexing concepts.',
      },
      {
        code: 'CS401',
        name: 'Web Engineering & Architecture',
        department: 'Computer Science',
        credits: 4,
        instructor: facultyUser.name,
        instructorId: facultyUser._id.toString(),
        schedule: 'Mon / Wed 02:00 PM - 04:00 PM',
        room: 'Lab 302',
        maxCapacity: 40,
        enrolledStudents: [studentUser._id.toString()],
        description: 'Full-stack web architecture, REST APIs, reactive client applications.',
      },
    ]);
    console.log('✔ Courses seeded');

    // 3. Seed Assignments
    await Assignment.deleteMany({});
    await Assignment.create([
      {
        title: 'Python Data Structures & Recursion',
        courseCode: 'CS101',
        courseName: 'Intro to Programming',
        dueDate: '2026-08-25',
        totalPoints: 100,
        description: 'Implement recursive binary search and stack data structures with full test coverage.',
        createdById: facultyUser._id.toString(),
        submissions: [
          {
            studentId: studentUser._id.toString(),
            studentName: studentUser.name,
            submittedAt: new Date('2026-08-20T14:30:00Z'),
            fileUrl: 'recursion_hw.pdf',
            grade: 95,
            feedback: 'Excellent recursive implementation and clean code organization!',
            status: 'Graded',
          },
        ],
      },
      {
        title: 'AVL Tree Balancing & Heap Sort',
        courseCode: 'CS201',
        courseName: 'Data Structures & Algorithms',
        dueDate: '2026-08-28',
        totalPoints: 50,
        description: 'Write a self-balancing AVL Tree insertion module and implement Heap Sort in C++.',
        createdById: facultyUser._id.toString(),
        submissions: [],
      },
    ]);
    console.log('✔ Assignments seeded');

    // 4. Seed Attendance
    await Attendance.deleteMany({});
    await Attendance.create([
      {
        studentId: studentUser._id.toString(),
        studentName: studentUser.name,
        courseCode: 'CS101',
        courseName: 'Intro to Programming',
        present: 14,
        total: 15,
        records: [
          { date: '2026-08-01', status: 'Present' },
          { date: '2026-08-03', status: 'Present' },
          { date: '2026-08-05', status: 'Absent' },
          { date: '2026-08-08', status: 'Present' },
        ],
      },
      {
        studentId: studentUser._id.toString(),
        studentName: studentUser.name,
        courseCode: 'CS201',
        courseName: 'Data Structures & Algorithms',
        present: 11,
        total: 12,
        records: [
          { date: '2026-08-02', status: 'Present' },
          { date: '2026-08-04', status: 'Present' },
          { date: '2026-08-09', status: 'Present' },
        ],
      },
    ]);
    console.log('✔ Attendance seeded');

    // 5. Seed Exams
    await Exam.deleteMany({});
    await Exam.create([
      {
        courseCode: 'CS101',
        subject: 'Intro to Programming (Midterm)',
        date: '2026-09-05',
        time: '09:00 AM - 11:00 AM',
        venue: 'Main Auditorium',
        seat: 'A-42',
      },
      {
        courseCode: 'CS201',
        subject: 'Data Structures & Algorithms (Midterm)',
        date: '2026-09-08',
        time: '01:30 PM - 03:30 PM',
        venue: 'Science Block 204',
        seat: 'B-15',
      },
      {
        courseCode: 'CS401',
        subject: 'Web Engineering (Practical Exam)',
        date: '2026-09-12',
        time: '10:00 AM - 01:00 PM',
        venue: 'Computer Lab 3',
        seat: 'PC-09',
      },
    ]);
    console.log('✔ Exams seeded');

    // 6. Seed Results
    await Result.deleteMany({});
    await Result.create({
      studentId: studentUser._id.toString(),
      cgpa: '3.82',
      totalCreditsCompleted: 48,
      semesters: [
        {
          term: 'Fall 2025 (Semester 3)',
          gpa: '3.85',
          courses: [
            { code: 'CS201', name: 'Data Structures', grade: 'A', credits: 4, points: 4.0 },
            { code: 'MATH202', name: 'Discrete Mathematics', grade: 'A-', credits: 3, points: 3.7 },
            { code: 'ENG102', name: 'Technical Writing', grade: 'A', credits: 3, points: 4.0 },
          ],
        },
        {
          term: 'Spring 2025 (Semester 2)',
          gpa: '3.78',
          courses: [
            { code: 'CS101', name: 'Intro to Programming', grade: 'A', credits: 3, points: 4.0 },
            { code: 'PHYS101', name: 'General Physics', grade: 'B+', credits: 4, points: 3.3 },
          ],
        },
      ],
    });
    console.log('✔ Results seeded');

    // 7. Seed Notices
    await Notice.deleteMany({});
    await Notice.create([
      {
        title: 'Fall 2026 Semester Registration Notice',
        category: 'Academic',
        date: '2026-08-10',
        author: 'Office of the Registrar',
        message: 'Course registration for all undergraduate programs is now active. Please ensure all prerequisite checks are cleared.',
        priority: 'High',
      },
      {
        title: 'Annual Faculty Research Symposium',
        category: 'Event',
        date: '2026-08-14',
        author: 'Dean of Research',
        message: 'All faculty members and final year students are invited to present research proposals on Friday at 10:00 AM.',
        priority: 'Medium',
      },
      {
        title: 'Campus Network Maintenance Window',
        category: 'IT Service',
        date: '2026-08-16',
        author: 'IT Infrastructure Dept',
        message: 'Wi-Fi and portal access will experience intermittent downtime on Sunday between 02:00 AM and 05:00 AM.',
        priority: 'Low',
      },
    ]);
    console.log('✔ Notices seeded');

    // 8. Seed Departments
    await Department.deleteMany({});
    await Department.create([
      {
        name: 'Computer Science & Engineering',
        code: 'CSE',
        head: 'Dr. Alan Turing',
        facultyCount: 18,
        studentCount: 420,
      },
      {
        name: 'Electrical Engineering',
        code: 'EE',
        head: 'Dr. Nikola Tesla',
        facultyCount: 14,
        studentCount: 310,
      },
      {
        name: 'Business Administration',
        code: 'BBA',
        head: 'Dr. Peter Drucker',
        facultyCount: 12,
        studentCount: 280,
      },
    ]);
    console.log('✔ Departments seeded');

    // 9. Seed Reports
    await Report.deleteMany({});
    await Report.create([
      {
        title: 'Fall Semester Student Enrollment Summary',
        category: 'Academic',
        date: '2026-08-12',
        value: '1,010 Enrolled',
        status: 'Finalized',
      },
      {
        title: 'Faculty Course Load & Attendance Metric',
        category: 'Performance',
        date: '2026-08-14',
        value: '94.2% Attendance',
        status: 'Active',
      },
      {
        title: 'Annual Department Budget & Allocation',
        category: 'Financial',
        date: '2026-08-15',
        value: '$1.4M Allocated',
        status: 'Pending Audit',
      },
    ]);
    console.log('✔ Reports seeded');

    console.log('🎉 MongoDB database successfully populated with all demo data!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

if (process.argv[1].endsWith('seed.js')) {
  seedDatabase().then(() => process.exit(0));
}
