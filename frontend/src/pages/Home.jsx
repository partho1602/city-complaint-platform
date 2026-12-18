import { Link } from "react-router-dom";
import {
  FiCheckCircle,
  FiClock,
  FiEdit3,
  FiMapPin,
  FiSearch,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

const steps = [
  {
    icon: FiEdit3,
    title: "1. Submit a complaint",
    text: "Describe the problem, pick a category and add the location.",
  },
  {
    icon: FiClock,
    title: "2. Admin reviews it",
    text: "Our team checks your report and marks it in progress.",
  },
  {
    icon: FiCheckCircle,
    title: "3. Track until resolved",
    text: "Follow every status update until the issue is fixed.",
  },
];

const features = [
  {
    icon: FiMapPin,
    title: "Location based",
    text: "Every report carries the exact place of the problem.",
  },
  {
    icon: FiSearch,
    title: "Search and filter",
    text: "Find any complaint by title, ID, category, status or date.",
  },
  {
    icon: FiShield,
    title: "Secure accounts",
    text: "Protected login with separate admin and user access.",
  },
];

export default function Home() {
  const { isAuthenticated, isAdmin } = useAuth();
  const dashboardPath = isAdmin ? "/admin" : "/dashboard";

  return (
    <div className="space-y-16 py-4">
      <section className="hero bg-base-100 rounded-box shadow-sm py-10 sm:py-16">
        <div className="hero-content text-center">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              Report city problems.
              <span className="text-primary"> Track every fix.</span>
            </h1>
            <p className="py-6 text-base-content/70">
              A simple platform to report issues like broken roads, water
              shortage or garbage, and watch them get resolved.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {isAuthenticated ? (
                <Link to={dashboardPath} className="btn btn-primary">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="btn btn-primary">
                    Get Started
                  </Link>
                  <Link to="/login" className="btn btn-outline">
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-center mb-8">How it works</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="card bg-base-100 shadow-sm">
              <div className="card-body items-center text-center">
                <div className="bg-primary/10 text-primary rounded-full p-4">
                  <step.icon className="h-7 w-7" />
                </div>
                <h3 className="card-title">{step.title}</h3>
                <p className="text-base-content/70">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-center mb-8">Why use it</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="card bg-base-100 shadow-sm">
              <div className="card-body">
                <div className="flex items-center gap-3">
                  <feature.icon className="h-6 w-6 text-secondary" />
                  <h3 className="card-title text-lg">{feature.title}</h3>
                </div>
                <p className="text-base-content/70">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}