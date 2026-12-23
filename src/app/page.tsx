
import Link from "next/link";
import Brand from "@/components/Brand";
import {
  ArrowRight,
  CalendarCheck,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  Sparkles,
} from "lucide-react";

export default function Home() {
  const steps = [
    [
      "Find a doctor",
      "Explore approved healthcare professionals.",
    ],
    [
      "Book with ease",
      "Choose a suitable time and request a visit.",
    ],
    [
      "Stay informed",
      "Keep track of appointments and updates.",
    ],
  ];

  return (
    <main>
      {/* Navigation */}
      <nav className="container flex items-center justify-between py-5">
        <Brand />

        <div className="hidden md:flex gap-7 text-sm font-semibold text-slate-600">
          <a href="#how">How it works</a>
          <a href="/doctors">Find doctors</a>
          <a href="#services">Services</a>
        </div>

        <div className="flex gap-2">
          <Link className="btn btn-outline" href="/login">
            Login
          </Link>
          <Link className="btn" href="/register">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container grid lg:grid-cols-2 gap-10 items-center py-16 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 bg-mint text-emerald-800 rounded-full px-4 py-2 text-sm font-bold">
            <HeartPulse size={16} />
            Care that connects
          </span>

          <h1 className="text-5xl sm:text-6xl font-extrabold text-navy leading-tight mt-6">
            Your Health,
            <br />
            <span className="text-royal">Our Priority.</span>
          </h1>

          <p className="text-lg text-slate-600 leading-8 mt-6 max-w-xl">
            Connect with trusted doctors, book appointments easily, and get
            intelligent healthcare guidance with MediConnect.
          </p>

          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/doctors" className="btn">
              Find a Doctor <ArrowRight size={18} />
            </Link>

            <Link href="/login" className="btn btn-outline">
              <Sparkles size={18} /> Explore MediMate AI
            </Link>
          </div>

          <div className="flex gap-7 mt-10 text-sm text-slate-500">
            <span className="flex gap-2 items-center">
              <ShieldCheck className="text-emerald-600" />
              Secure access
            </span>

            <span className="flex gap-2 items-center">
              <CalendarCheck className="text-royal" />
              Easy booking
            </span>
          </div>
        </div>

        {/* Hero Illustration */}
        <div className="relative">
          <div className="absolute inset-8 bg-blue-100 rounded-[40px] rotate-3" />

          <div className="relative card p-8 sm:p-12">
            <div className="bg-mist rounded-3xl aspect-square flex flex-col items-center justify-center text-center p-8">
              <div className="bg-white rounded-full p-7 text-royal shadow-soft">
                <Stethoscope size={76} />
              </div>

              <h2 className="text-2xl font-extrabold text-navy mt-7">
                Healthcare, made simpler
              </h2>

              <p className="text-slate-500 mt-2">
                One connected place for your care journey.
              </p>
            </div>

            <div className="absolute -left-5 top-12 card p-4">
              <HeartPulse className="text-emerald-600" />
              <b className="block text-sm mt-2">Care first</b>
            </div>

            <div className="absolute -right-4 bottom-12 card p-4">
              <Sparkles className="text-royal" />
              <b className="block text-sm mt-2">MediMate AI</b>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="bg-white py-16">
        <div className="container text-center">
          <p className="text-royal font-bold">
            HOW MEDICONNECT WORKS
          </p>

          <h2 className="text-3xl font-extrabold text-navy mt-2">
            A simpler way to manage care
          </h2>

          <div className="grid md:grid-cols-3 gap-5 mt-10">
            {steps.map((x, i) => (
              <div key={i} className="card p-7 text-left">
                <div className="text-royal font-extrabold text-2xl">
                  0{i + 1}
                </div>

                <h3 className="font-bold text-xl mt-4">
                  {x[0]}
                </h3>

                <p className="muted mt-2">
                  {x[1]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container py-8 flex flex-col sm:flex-row justify-between gap-3 text-sm muted">
        <Brand />

        <span>
          © {new Date().getFullYear()} MediConnect. General information only;
          not emergency care.
        </span>
      </footer>
    </main>
  );
}
