
import Brand from "@/components/Brand";
import {
  Stethoscope,
  CalendarCheck,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export default function AuthShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const features = [
    [Stethoscope, "Find Expert Doctors"],
    [CalendarCheck, "Book Appointments"],
    [Sparkles, "Get AI Health Support"],
  ] as const;

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between p-12 bg-mist relative overflow-hidden">
        <Brand />

        <div className="max-w-lg relative z-10">
          <p className="text-royal font-bold mb-3">
            YOUR HEALTH, OUR PRIORITY.
          </p>

          <h1 className="text-5xl font-extrabold leading-tight text-navy">
            Better Care,
            <br />
            A Healthier You
          </h1>

          <p className="text-slate-600 mt-5 text-lg">
            Connect with trusted healthcare professionals and manage
            your care in one simple place.
          </p>

          <div className="grid gap-4 mt-9">
            {features.map(([Icon, label], index) => (
              <div
                key={label}
                className="flex items-center gap-3 bg-white/80 p-4 rounded-2xl"
              >
                <span className="text-royal">
                  <Icon size={22} />
                </span>

                <b>{label}</b>
              </div>
            ))}
          </div>
        </div>

        <div className="text-sm text-slate-500 flex items-center gap-2">
          <ShieldCheck size={16} />
          Private, secure healthcare access
        </div>
      </aside>

      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-2xl">
          <div className="lg:hidden mb-8">
            <Brand />
          </div>

          {children}
        </div>
      </section>
    </main>
  );
}
