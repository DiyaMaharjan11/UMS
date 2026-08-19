import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_STORAGE_KEY = 'sums-token'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const umsApi = {
  // Common / Search / Password
  async getDashboard() {
    const { data } = await api.get('/dashboard')
    return data
  },

  async globalSearch(query) {
    const { data } = await api.get(`/search?q=${encodeURIComponent(query)}`)
    return data
  },

  async changePassword(currentPassword, newPassword) {
    const { data } = await api.put('/auth/change-password', { currentPassword, newPassword })
    return data
  },

  // Student API
  async getStudentProfile() {
    const { data } = await api.get('/student/profile')
    return data
  },

  async updateStudentProfile(payload) {
    const { data } = await api.put('/student/profile', payload)
    return data
  },

  async getStudentCourses() {
    const { data } = await api.get('/student/courses')
    return data
  },

  async registerCourse(courseId) {
    const { data } = await api.post('/student/courses/register', { courseId })
    return data
  },

  async dropCourse(courseId) {
    const { data } = await api.post('/student/courses/drop', { courseId })
    return data
  },

  async getStudentAttendance() {
    const { data } = await api.get('/student/attendance')
    return data
  },

  async getStudentAssignments() {
    const { data } = await api.get('/student/assignments')
    return data
  },

  async submitAssignment(assignmentId, fileUrl) {
    const { data } = await api.post(`/student/assignments/${assignmentId}/submit`, { fileUrl })
    return data
  },

  async getStudentExamSchedule() {
    const { data } = await api.get('/student/exam-schedule')
    return data
  },

  async getStudentResults() {
    const { data } = await api.get('/student/results')
    return data
  },

  async getStudentNotices() {
    const { data } = await api.get('/student/notices')
    return data
  },

  // Faculty API
  async getFacultyProfile() {
    const { data } = await api.get('/faculty/profile')
    return data
  },

  async updateFacultyProfile(payload) {
    const { data } = await api.put('/faculty/profile', payload)
    return data
  },

  async getFacultyCourses() {
    const { data } = await api.get('/faculty/courses')
    return data
  },

  async getFacultyAttendance() {
    const { data } = await api.get('/faculty/attendance')
    return data
  },

  async submitFacultyAttendance(payload) {
    const { data } = await api.post('/faculty/attendance', payload)
    return data
  },

  async getFacultyAssignments() {
    const { data } = await api.get('/faculty/assignments')
    return data
  },

  async createFacultyAssignment(payload) {
    const { data } = await api.post('/faculty/assignments', payload)
    return data
  },

  async gradeAssignment(payload) {
    const { data } = await api.post('/faculty/grading', payload)
    return data
  },

  async submitStudentGradeResult(payload) {
    const { data } = await api.post('/faculty/results', payload)
    return data
  },

  // Admin API
  async getAdminProfile() {
    const { data } = await api.get('/admin/profile')
    return data
  },

  async updateAdminProfile(payload) {
    const { data } = await api.put('/admin/profile', payload)
    return data
  },

  async getAdminUsers() {
    const { data } = await api.get('/admin/users')
    return data
  },

  async createAdminUser(payload) {
    const { data } = await api.post('/admin/users', payload)
    return data
  },

  async updateAdminUser(id, payload) {
    const { data } = await api.put(`/admin/users/${id}`, payload)
    return data
  },

  async deleteAdminUser(id) {
    const { data } = await api.delete(`/admin/users/${id}`)
    return data
  },

  // Admin Course CRUD
  async createAdminCourse(payload) {
    const { data } = await api.post('/admin/courses', payload)
    return data
  },

  async updateAdminCourse(id, payload) {
    const { data } = await api.put(`/admin/courses/${id}`, payload)
    return data
  },

  async deleteAdminCourse(id) {
    const { data } = await api.delete(`/admin/courses/${id}`)
    return data
  },

  // Admin Notice CRUD
  async createAdminNotice(payload) {
    const { data } = await api.post('/admin/notices', payload)
    return data
  },

  async deleteAdminNotice(id) {
    const { data } = await api.delete(`/admin/notices/${id}`)
    return data
  },

  // Admin Exam Schedule CRUD
  async createAdminExam(payload) {
    const { data } = await api.post('/admin/exams', payload)
    return data
  },

  async deleteAdminExam(id) {
    const { data } = await api.delete(`/admin/exams/${id}`)
    return data
  },

  // Admin Department CRUD
  async getAdminDepartments() {
    const { data } = await api.get('/admin/departments')
    return data
  },

  async createAdminDepartment(payload) {
    const { data } = await api.post('/admin/departments', payload)
    return data
  },

  async deleteAdminDepartment(id) {
    const { data } = await api.delete(`/admin/departments/${id}`)
    return data
  },

  // Admin Reports CRUD
  async getAdminReports() {
    const { data } = await api.get('/admin/reports')
    return data
  },

  async createAdminReport(payload) {
    const { data } = await api.post('/admin/reports', payload)
    return data
  },

  async deleteAdminReport(id) {
    const { data } = await api.delete(`/admin/reports/${id}`)
    return data
  },

  async getAdminAnalytics() {
    const { data } = await api.get('/admin/analytics')
    return data
  },
}
