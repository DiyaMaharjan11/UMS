import Navbar from "./Navbar";
import Footer from "./Footer";
import { Link } from "react-router-dom";

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-app-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="container mx-auto max-w-5xl text-center relative z-10 space-y-6">
          <span className=" px-4 py-1.5 rounded-full text-5xl font-extrabold text-app-primary tracking-wide inline-block ">
            ✦ Smart University Management System
          </span>

          <h1 className="text-xl md:text-3xl font-extrabold text-app-text leading-loose">
            Elevate Campus Operations with <br /><span className="text-app-primary underline decoration-app-clay/40">Warm Clay Tactile Design</span>
          </h1>

          <p className="text-sm md:text-base text-app-softText max-w-2xl mx-auto leading-relaxed font-medium">
            A unified digital portal designed for Students, Faculty, and Administrators. Real-time course registrations, attendance tracking, assignment submissions, and academic analytics.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              to="/login"
              className="skeuo-btn-accent px-8 py-3.5 rounded-2xl text-lg font-extrabold shadow-skeuoGlow flex items-center gap-2"
            >
              Sign-In to Portal →
            </Link>
            <Link
              to="/signup"
              className="skeuo-btn-primary px-8 py-3.5 rounded-2xl text-lg font-extrabold"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Role Selection / Access Portals */}
      <section className="px-4 container mx-auto max-w-6xl">
        <div className="text-center mb-10">
          <p className="text-2xl font-extrabold text-app-text">Explore Role Portals</p>
          <p className="text-xl text-app-softText font-medium mt-1">Select your access role to test pre-configured demo workflows</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Portal Card */}
          <div className="app-card p-6 space-y-4 flex flex-col justify-between hover:-translate-y-1 transition duration-300">
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-700 font-bold grid place-items-center text-xl shadow-skeuoIn border border-amber-300">
                🎓
              </div>
              <h3 className="text-xl font-extrabold text-app-text">Student Portal</h3>
              <p className="text-xs text-app-softText font-medium leading-relaxed">
                Register for semester courses, check real-time attendance stats, submit homework, and download official grade transcripts.
              </p>
            </div>
            <div className="pt-3 border-t border-app-border flex justify-between items-center text-xs">
              <span className="text-app-softText">Demo Email: <strong className="text-app-text">student@example.com</strong></span>
              <Link to="/login" className="text-app-primary font-bold hover:underline">Access Portal →</Link>
            </div>
          </div>

          {/* Faculty Portal Card */}
          <div className="app-card p-6 space-y-4 flex flex-col justify-between hover:-translate-y-1 transition duration-300">
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-700 font-bold grid place-items-center text-xl shadow-skeuoIn border border-teal-300">
                👨‍🏫
              </div>
              <h3 className="text-xl font-extrabold text-app-text">Faculty Portal</h3>
              <p className="text-xs text-app-softText font-medium leading-relaxed">
                Manage course rosters, mark daily lecture attendance with batch toggles, post new assignment tasks, and grade student submissions.
              </p>
            </div>
            <div className="pt-3 border-t border-app-border flex justify-between items-center text-xs">
              <span className="text-app-softText">Demo Email: <strong className="text-app-text">faculty@example.com</strong></span>
              <Link to="/login" className="text-app-primary font-bold hover:underline">Access Portal →</Link>
            </div>
          </div>

          {/* Admin Portal Card */}
          <div className="app-card p-6 space-y-4 flex flex-col justify-between hover:-translate-y-1 transition duration-300">
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-700 font-bold grid place-items-center text-xl shadow-skeuoIn border border-rose-300">
                🛡️
              </div>
              <h3 className="text-xl font-extrabold text-app-text">Admin Portal</h3>
              <p className="text-xs text-app-softText font-medium leading-relaxed">
                Full governance over user accounts, department structures, faculty assignments, system reports, and campus analytics telemetry.
              </p>
            </div>
            <div className="pt-3 border-t border-app-border flex justify-between items-center text-xs">
              <span className="text-app-softText">Demo Email: <strong className="text-app-text">admin@example.com</strong></span>
              <Link to="/login" className="text-app-primary font-bold hover:underline">Access Portal →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="mt-auto">
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
