
"use client";
function Section({
  id,
  title,
  description,
  children
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="card p-5 sm:p-6 mt-6">
      <h2 className="font-extrabold text-lg text-navy">
        {title}
      </h2>

      {description && (
        <p className="muted text-sm mt-1">
          {description}
        </p>
      )}

      <div className="mt-5">
        {children}
      </div>
    </section>
  );
}
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CalendarDays, Stethoscope, LogOut, MessageCircle, FileText,
  Bell, LayoutDashboard, Clock, UserRound, Pencil, Save, X,
  Heart, Pill, CreditCard, Users, ClipboardList, Wallet,
  Plus, Trash2, CheckCircle, RefreshCw, Download, Upload,
  Star, BarChart3, Search, Printer
} from "lucide-react";

import { api } from "@/lib/api";
import Brand from "@/components/Brand";
import MobileNavbar from "@/components/MobileNavbar";

const DAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday"
];

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getArray(data: any, ...keys: string[]) {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

function formatDate(value: any) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString();
}

function section({
  title,
  description,
  children
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-5 sm:p-6 mt-6">
      <h2 className="font-extrabold text-lg text-navy">{title}</h2>
      {description && <p className="muted text-sm mt-1">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Status({ value }: { value: any }) {
  const status = String(value || "UNKNOWN").toUpperCase();
  const color =
    status === "APPROVED" || status === "PAID" ||
    status === "COMPLETED" || status === "CONFIRMED"
      ? "bg-green-100 text-green-700"
      : status === "REJECTED" || status === "FAILED" ||
        status === "CANCELLED" || status === "DECLINED"
      ? "bg-red-100 text-red-700"
      : "bg-amber-100 text-amber-700";

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
      {status === "DEMO_PAID" ? "DEMO PAID" : status}
    </span>
  );
}

export default function Dashboard() {
  const params = useParams<{ role: string }>();
  const router = useRouter();
  const role = (params.role || "patient").toUpperCase();

  const [me, setMe] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [appointments, setAppointments] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [accountProfile, setAccountProfile] = useState({
    name: "",
    phone: ""
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const [profile, setProfile] = useState<any>({});
  const [schedule, setSchedule] = useState<any[]>([]);
  const [scheduleMsg, setScheduleMsg] = useState("");

  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");

  // Patient data
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [paymentBusy, setPaymentBusy] = useState("");
  const [favoriteDoctorId, setFavoriteDoctorId] = useState("");
  const [recordTitle, setRecordTitle] = useState("");
  const [recordCategory, setRecordCategory] = useState("LAB_REPORT");
  const [recordFile, setRecordFile] = useState<File | null>(null);
  const [medicineName, setMedicineName] = useState("");
  const [medicineDosage, setMedicineDosage] = useState("");
  const [medicineTimes, setMedicineTimes] = useState("08:00,20:00");
  const [medicineStart, setMedicineStart] = useState("");
  const [medicineEnd, setMedicineEnd] = useState("");

  // Doctor data
  const [doctorPatients, setDoctorPatients] = useState<any[]>([]);
  const [doctorPrescriptions, setDoctorPrescriptions] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<any>({});
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [prescriptionPatient, setPrescriptionPatient] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [medicineText, setMedicineText] = useState("");
  const [consultPatient, setConsultPatient] = useState("");
  const [consultAppointment, setConsultAppointment] = useState("");
  const [consultNotes, setConsultNotes] = useState("");
  const [followPatient, setFollowPatient] = useState("");
  const [followAppointment, setFollowAppointment] = useState("");
  const [followDate, setFollowDate] = useState("");
  const [followNotes, setFollowNotes] = useState("");

  // Admin data
  const [adminAppointments, setAdminAppointments] = useState<any[]>([]);
  const [adminPayments, setAdminPayments] = useState<any[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({});
  const [specializationName, setSpecializationName] = useState("");
  const [specializationDescription, setSpecializationDescription] = useState("");
  const [refundReason, setRefundReason] = useState("");

  async function loadOptional(path: string) {
    try {
      return await api(path);
    } catch {
      return null;
    }
  }

  async function loadRoleData(user: any) {
    if (role === "DOCTOR") {
      const [
        doctorData,
        patients,
        prescriptionsData,
        consultationsData,
        earningsData,
        followUpsData
      ]: any[] = await Promise.all([
        loadOptional(`/doctors/${user.id}`),
        loadOptional("/doctor-management/patients"),
        loadOptional("/prescriptions/doctor"),
        loadOptional("/doctor-management/consultations"),
        loadOptional("/doctor-management/earnings"),
        loadOptional("/doctor-management/follow-ups")
      ]);

      setProfile(doctorData?.doctor || {});

      const availability = doctorData?.availability || [];
      setSchedule(
        DAYS.map((_, weekday) => {
          const rows = availability.filter(
            (item: any) => item.weekday === weekday
          );

          return {
            weekday,
            active: rows.length > 0,
            startTime: rows[0]?.startTime || "",
            endTime: rows[0]?.endTime || "",
            startTime2: rows[1]?.startTime || "",
            endTime2: rows[1]?.endTime || "",
            slotMinutes: rows[0]?.slotMinutes || 30
          };
        })
      );

      setDoctorPatients(getArray(patients, "patients"));
      setDoctorPrescriptions(getArray(prescriptionsData, "prescriptions"));
      setConsultations(getArray(consultationsData, "consultations"));
      setEarnings(earningsData?.earnings || earningsData || {});
      setFollowUps(getArray(followUpsData, "followUps", "followups"));
    }

    if (role === "PATIENT") {
      const [p, r, rem, fav, pay]: any[] = await Promise.all([
        loadOptional("/prescriptions/my"),
        loadOptional("/records"),
        loadOptional("/reminders"),
        loadOptional("/favorites"),
        loadOptional("/payments/my")
      ]);

      setPrescriptions(getArray(p, "prescriptions"));
      setRecords(getArray(r, "records"));
      setReminders(getArray(rem, "reminders"));
      setFavorites(getArray(fav, "favorites"));
      setPayments(getArray(pay, "payments"));
    }

    if (role === "ADMIN") {
      const [a, p, s, r, an]: any[] = await Promise.all([
        loadOptional("/admin/appointments"),
        loadOptional("/admin/payments"),
        loadOptional("/admin/specializations"),
        loadOptional("/admin/reviews"),
        loadOptional("/admin/analytics")
      ]);

      setAdminAppointments(getArray(a, "appointments"));
      setAdminPayments(getArray(p, "payments"));
      setSpecializations(getArray(s, "specializations"));
      setReviews(getArray(r, "reviews"));
      setAnalytics(an?.analytics || an || {});
    }
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [userData, statsData, appointmentData]: any[] =
        await Promise.all([
          api("/auth/me"),
          api(`/dashboard/${role.toLowerCase()}`),
          api("/appointments/me")
        ]);

      const user = userData.user;

      setMe(user);
      setAccountProfile({
        name: user?.name || "",
        phone: user?.phone || ""
      });
      setStats(statsData.stats || {});
      setAppointments(getArray(appointmentData, "appointments"));

      // Show the main dashboard without waiting for optional data.
      setLoading(false);

      // Load role-specific information in the background.
      void loadRoleData(user).catch((error) => {
        console.error("Additional dashboard data loading failed:", error);
      });
    } catch (e: any) {
      setError(e.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!["PATIENT", "DOCTOR", "ADMIN"].includes(role)) return;
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  async function checkoutPayment(paymentId: string) {
    setPaymentBusy(paymentId);
    setNotice("");

    try {
      const result: any = await api(`/payments/${paymentId}/checkout`, {
        method: "POST"
      });

      if (!result.GatewayPageURL) {
        throw new Error("Checkout URL was not returned.");
      }

      window.location.assign(result.GatewayPageURL);
    } catch (e: any) {
      setNotice(e.message || "Could not start payment.");
      setPaymentBusy("");
    }
  }

  async function demoPayment(paymentId: string) {
    setPaymentBusy(paymentId);
    setNotice("");

    try {
      const result: any = await api(`/payments/${paymentId}/demo`, {
        method: "POST"
      });

      if (!result.success || !result.demo) {
        throw new Error("Demo payment could not be completed.");
      }

      setNotice("Demo payment recorded — no money was charged.");
      await loadDashboard();
    } catch (e: any) {
      setNotice(e.message || "Demo payment failed.");
    } finally {
      setPaymentBusy("");
    }
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch (e) {
      console.error(e);
    } finally {
      router.replace("/login");
    }
  }

  async function saveProfile() {
    setBusy(true);
    setProfileMsg("");

    try {
      const result: any = await api("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(accountProfile)
      });

      setMe(result.user);
      setAccountProfile({
        name: result.user.name || "",
        phone: result.user.phone || ""
      });
      setEditingProfile(false);
      setProfileMsg("Profile updated successfully.");
    } catch (e: any) {
      setProfileMsg(e.message || "Could not update profile.");
    } finally {
      setBusy(false);
    }
  }

  async function ask(e: FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      const result: any = await api("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message })
      });
      setReply(result.reply || "No response received.");
      setMessage("");
    } catch (e: any) {
      setReply(e.message);
    }
  }

  async function saveSchedule() {
    const fee = Number(profile.fee);

    if (!Number.isFinite(fee) || fee < 10 || fee > 500000) {
      setScheduleMsg("Please enter a valid consultation fee between BDT 10 and BDT 500,000.");
      return;
    }

    setBusy(true);
    setScheduleMsg("");

    try {
      await api("/doctors/me/profile", {
        method: "PATCH",
        body: JSON.stringify(profile)
      });

      await api("/doctors/me/availability", {
        method: "PUT",
        body: JSON.stringify({
          slots: schedule.filter((item) => item.active)
        })
      });

      setScheduleMsg("Chamber details and weekly schedule saved.");
    } catch (e: any) {
      setScheduleMsg(e.message || "Could not save schedule.");
    } finally {
      setBusy(false);
    }
  }

  // Patient: favorite doctors
  async function addFavorite(e: FormEvent) {
    e.preventDefault();
    if (!favoriteDoctorId.trim()) return;

    try {
      await api(`/favorites/${encodeURIComponent(favoriteDoctorId)}`, {
        method: "POST"
      });
      setFavoriteDoctorId("");
      const data: any = await api("/favorites");
      setFavorites(getArray(data, "favorites"));
      setNotice("Doctor added to favorites.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function removeFavorite(id: string) {
    try {
      await api(`/favorites/${id}`, { method: "DELETE" });
      setFavorites((old) =>
        old.filter((item) => (item.doctor?._id || item.doctor || item._id) !== id)
      );
      setNotice("Favorite removed.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  // Patient: upload health/lab report
  async function uploadRecord(e: FormEvent) {
    e.preventDefault();

    if (!recordFile || !recordTitle.trim()) {
      setNotice("Please enter a title and choose a file.");
      return;
    }

    const form = new FormData();
    form.append("file", recordFile);
    form.append("title", recordTitle);
    form.append("category", recordCategory);

    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/records`, {
        method: "POST",
        credentials: "include",
        body: form
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Upload failed.");
      }

      setRecordTitle("");
      setRecordFile(null);
      const data: any = await api("/records");
      setRecords(getArray(data, "records"));
      setNotice("Report uploaded successfully.");
    } catch (e: any) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function downloadRecord(id: string) {
    try {
      const response = await fetch(
        `${API_URL}/records/${id}/download`,
        { credentials: "include" }
      );
      if (!response.ok) throw new Error("Could not download file.");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "medical-report";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function createReminder(e: FormEvent) {
    e.preventDefault();

    try {
      await api("/reminders", {
        method: "POST",
        body: JSON.stringify({
          medicineName,
          dosage: medicineDosage,
          times: medicineTimes.split(",").map((t) => t.trim()).filter(Boolean),
          startDate: medicineStart,
          endDate: medicineEnd || undefined
        })
      });

      setMedicineName("");
      setMedicineDosage("");
      const data: any = await api("/reminders");
      setReminders(getArray(data, "reminders"));
      setNotice("Medicine reminder saved.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function deleteReminder(id: string) {
    try {
      await api(`/reminders/${id}`, { method: "DELETE" });
      setReminders((old) => old.filter((item) => item._id !== id));
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  // Doctor: create prescription
  async function createPrescription(e: FormEvent) {
    e.preventDefault();

    const medicines = medicineText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({ name: line }));

    if (!prescriptionPatient || !diagnosis.trim() || !medicines.length) {
      setNotice("Patient, diagnosis and at least one medicine are required.");
      return;
    }

    try {
      await api("/prescriptions", {
        method: "POST",
        body: JSON.stringify({
          patientId: prescriptionPatient,
          diagnosis,
          medicines
        })
      });

      setDiagnosis("");
      setMedicineText("");
      const data: any = await api("/prescriptions/doctor");
      setDoctorPrescriptions(getArray(data, "prescriptions"));
      setNotice("Prescription created.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function createConsultation(e: FormEvent) {
    e.preventDefault();

    try {
      await api("/doctor-management/consultations", {
        method: "POST",
        body: JSON.stringify({
          patientId: consultPatient,
          appointmentId: consultAppointment,
          notes: consultNotes
        })
      });

      setConsultNotes("");
      const data: any = await api("/doctor-management/consultations");
      setConsultations(getArray(data, "consultations"));
      setNotice("Consultation saved.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function createFollowUp(e: FormEvent) {
    e.preventDefault();

    try {
      await api("/doctor-management/follow-ups", {
        method: "POST",
        body: JSON.stringify({
          patientId: followPatient,
          appointmentId: followAppointment,
          scheduledAt: followDate,
          notes: followNotes
        })
      });

      setFollowNotes("");
      const data: any = await api("/doctor-management/follow-ups");
      setFollowUps(getArray(data, "followUps", "followups"));
      setNotice("Follow-up scheduled.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function updateFollowUp(id: string, status: string) {
    try {
      await api(`/doctor-management/follow-ups/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      const data: any = await api("/doctor-management/follow-ups");
      setFollowUps(getArray(data, "followUps", "followups"));
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  // Admin actions
  async function updateAdminAppointment(id: string, status: string) {
    try {
      await api(`/admin/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      const data: any = await api("/admin/appointments");
      setAdminAppointments(getArray(data, "appointments"));
      setNotice("Appointment status updated.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function updatePayment(id: string, status: string) {
    const body: any = { status };

    if (status === "REFUNDED") {
      const reason = window.prompt("Enter refund reason:");
      if (!reason) return;
      const amount = window.prompt("Enter refund amount:");
      if (!amount || Number(amount) <= 0) return;
      body.refundReason = reason;
      body.refundAmount = Number(amount);
    }

    try {
      await api(`/admin/payments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(body)
      });
      const data: any = await api("/admin/payments");
      setAdminPayments(getArray(data, "payments"));
      setNotice("Payment record updated.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function addSpecialization(e: FormEvent) {
    e.preventDefault();

    try {
      await api("/admin/specializations", {
        method: "POST",
        body: JSON.stringify({
          name: specializationName,
          description: specializationDescription
        })
      });

      setSpecializationName("");
      setSpecializationDescription("");
      const data: any = await api("/admin/specializations");
      setSpecializations(getArray(data, "specializations"));
      setNotice("Specialization added.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function deleteSpecialization(id: string) {
    if (!window.confirm("Delete this specialization?")) return;

    try {
      await api(`/admin/specializations/${id}`, { method: "DELETE" });
      setSpecializations((old) => old.filter((item) => item._id !== id));
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  async function moderateReview(id: string, status: string) {
    try {
      await api(`/admin/reviews/${id}/moderation`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      const data: any = await api("/admin/reviews");
      setReviews(getArray(data, "reviews"));
      setNotice("Review moderation updated.");
    } catch (e: any) {
      setNotice(e.message);
    }
  }

  const nav: any[] =
    role === "PATIENT"
      ? [
          { label: "Dashboard", icon: LayoutDashboard, href: "#top" },
          { label: "Find Doctors", icon: Stethoscope, href: "/doctors" },
          { label: "My Appointments", icon: CalendarDays, href: "/appointments" },
          { label: "Prescriptions", icon: FileText, href: "#prescriptions" },
          { label: "Lab Reports", icon: ClipboardList, href: "#records" },
          { label: "Medicine Reminders", icon: Pill, href: "#reminders" },
          { label: "Favorite Doctors", icon: Heart, href: "#favorites" },
          { label: "Payment History", icon: CreditCard, href: "#payments" },
          { label: "Notifications", icon: Bell, href: "/notifications" },
          { label: "MediMate AI", icon: MessageCircle, href: "#medimate" }
        ]
      : role === "DOCTOR"
      ? [
          { label: "Dashboard", icon: LayoutDashboard, href: "#top" },
          { label: "My Appointments", icon: CalendarDays, href: "/appointments" },
          { label: "Chamber Schedule", icon: Clock, href: "#schedule" },
          { label: "Patients", icon: Users, href: "#patients" },
          { label: "Prescriptions", icon: FileText, href: "#doctor-prescriptions" },
          { label: "Consultations", icon: ClipboardList, href: "#consultations" },
          { label: "Earnings", icon: Wallet, href: "#earnings" },
          { label: "Follow-ups", icon: CalendarDays, href: "#followups" },
          { label: "Notifications", icon: Bell, href: "/notifications" }
        ]
      : [
          { label: "Dashboard", icon: LayoutDashboard, href: "#top" },
          { label: "Doctor Verification", icon: Stethoscope, href: "/admin/doctors" },
          { label: "Appointments", icon: CalendarDays, href: "#admin-appointments" },
          { label: "Payments", icon: CreditCard, href: "#admin-payments" },
          { label: "Specializations", icon: Search, href: "#specializations" },
          { label: "Reviews", icon: Star, href: "#reviews" },
          { label: "Analytics", icon: BarChart3, href: "#analytics" },
          { label: "Notifications", icon: Bell, href: "/notifications" }
        ];

  if (!["PATIENT", "DOCTOR", "ADMIN"].includes(role)) {
    return <p className="p-10">Unknown dashboard.</p>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-white">
      <aside className="hidden md:flex w-64 bg-navy text-white p-6 flex-col shrink-0">
        <Brand />
        <p className="text-blue-200 text-xs mt-10 mb-4">
          {role} WORKSPACE
        </p>
        <nav className="space-y-2">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex gap-3 items-center p-3 rounded-xl hover:bg-white/10 text-sm transition"
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main id="top" className="flex-1 min-w-0 p-5 sm:p-9 overflow-hidden">
        <header className="flex justify-between items-center gap-3">
          <div>
            <p className="muted text-sm">MediConnect / {role}</p>
            <h1 className="text-2xl font-extrabold text-navy">
              Good day{me?.name ? `, ${me.name}` : ""}!
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadDashboard}
              className="p-2.5 rounded-xl border hover:bg-slate-50"
              title="Refresh dashboard"
            >
              <RefreshCw size={18} />
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-100"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
            <MobileNavbar nav={nav} />
          </div>
        </header>

        {error && (
          <p className="text-red-600 mt-5 bg-red-50 p-3 rounded-xl">
            {error}
          </p>
        )}

        {notice && (
          <div className="mt-5 flex justify-between items-center gap-3 bg-blue-50 text-blue-800 rounded-xl p-3 text-sm">
            <span>{notice}</span>
            <button onClick={() => setNotice("")}><X size={17} /></button>
          </div>
        )}

        <section className="card bg-mist border-0 p-6 sm:p-8 mt-8">
          <p className="text-royal font-bold text-sm">
            YOUR HEALTH, OUR PRIORITY
          </p>
          <h2 className="text-2xl font-extrabold text-navy mt-2">
            Welcome to your {role.toLowerCase()} dashboard
          </h2>
          <p className="muted mt-2">
            Your account information and activity are securely connected to MediConnect.
          </p>
          {role === "PATIENT" && (
            <Link href="/doctors" className="btn mt-5 inline-block">
              Find a doctor to book
            </Link>
          )}
        </section>

        {/* PROFILE */}
        <Section
          title="My Profile"
          description="Manage your account information"
        >
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-mist flex items-center justify-center text-royal">
                <UserRound size={25} />
              </div>
              <div>
                <b>{me?.name || "User"}</b>
                <p className="muted text-sm">{role}</p>
              </div>
            </div>
            {!editingProfile && (
              <button
                onClick={() => setEditingProfile(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-mist text-royal font-bold text-sm"
              >
                <Pencil size={16} /> Edit Profile
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            <label className="text-sm font-semibold">
              Full Name
              <input
                className="field mt-2"
                value={accountProfile.name}
                disabled={!editingProfile}
                onChange={(e) =>
                  setAccountProfile((v) => ({ ...v, name: e.target.value }))
                }
              />
            </label>
            <label className="text-sm font-semibold">
              Email Address
              <input className="field mt-2 bg-slate-100" value={me?.email || ""} disabled />
            </label>
            <label className="text-sm font-semibold">
              Phone Number
              <input
                className="field mt-2"
                value={accountProfile.phone}
                disabled={!editingProfile}
                onChange={(e) =>
                  setAccountProfile((v) => ({ ...v, phone: e.target.value }))
                }
              />
            </label>
            <label className="text-sm font-semibold">
              Account Type
              <input className="field mt-2 bg-slate-100" value={role} disabled />
            </label>
          </div>

          {editingProfile && (
            <div className="flex gap-3 mt-5">
              <button className="btn flex gap-2 items-center" onClick={saveProfile} disabled={busy}>
                <Save size={17} /> {busy ? "Saving..." : "Save Changes"}
              </button>
              <button
                className="px-4 py-2 rounded-xl border flex gap-2 items-center"
                onClick={() => {
                  setAccountProfile({
                    name: me?.name || "",
                    phone: me?.phone || ""
                  });
                  setEditingProfile(false);
                }}
              >
                <X size={17} /> Cancel
              </button>
            </div>
          )}
          {profileMsg && <p className="text-sm mt-3 text-royal">{profileMsg}</p>}
        </Section>

        {/* STATISTICS */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="card p-5">
              <p className="muted text-sm">
                {key.replace(/([A-Z])/g, " $1")}
              </p>
              <p className="text-3xl font-extrabold text-navy mt-2">
                {String(value)}
              </p>
            </div>
          ))}
        </div>

        {/* DOCTOR CHAMBER */}
        {role === "DOCTOR" && (
          <Section
            title="Chamber & Weekly Schedule"
            description="Set your chamber address and weekly visiting hours."
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm font-semibold">
                Consultation Fee (BDT)
                <input
                  className="field mt-1"
                  type="number"
                  min="10"
                  max="500000"
                  step="1"
                  value={profile.fee ?? ""}
                  onChange={(e) =>
                    setProfile((v: any) => ({ ...v, fee: e.target.value }))
                  }
                  placeholder="Enter your actual consultation fee"
                />
              </label>
              {["chamberName", "chamberAddress", "district", "division"].map((key) => (
                <label key={key} className="text-sm font-semibold capitalize">
                  {key.replace(/([A-Z])/g, " $1")}
                  <input
                    className="field mt-1"
                    value={profile[key] || ""}
                    onChange={(e) =>
                      setProfile((v: any) => ({ ...v, [key]: e.target.value }))
                    }
                  />
                </label>
              ))}
            </div>

            <div className="space-y-3 mt-5">
              {DAYS.map((day, index) => (
                <div
                  key={day}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_1fr_1fr] gap-2 items-center border-b pb-3"
                >
                  <label className="flex gap-2 items-center text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={!!schedule[index]?.active}
                      onChange={(e) =>
                        setSchedule((old) =>
                          old.map((item, i) =>
                            i === index ? { ...item, active: e.target.checked } : item
                          )
                        )
                      }
                    />
                    {day}
                  </label>

                  {(["startTime", "endTime", "startTime2", "endTime2"] as const).map((field) => (
                    <input
                      key={field}
                      aria-label={`${day} ${field}`}
                      type="time"
                      className="field"
                      disabled={!schedule[index]?.active}
                      value={schedule[index]?.[field] || ""}
                      onChange={(e) =>
                        setSchedule((old) =>
                          old.map((item, i) =>
                            i === index ? { ...item, [field]: e.target.value } : item
                          )
                        )
                      }
                    />
                  ))}
                </div>
              ))}
            </div>

            <button className="btn mt-4" onClick={saveSchedule} disabled={busy}>
              Save Chamber Schedule
            </button>
            {scheduleMsg && <p className="text-sm mt-3 text-royal">{scheduleMsg}</p>}
          </Section>
        )}

        {/* RECENT APPOINTMENTS */}
        <Section title="Recent Appointments" description="Your latest appointment activity.">
          <div className="flex justify-end">
            <Link href="/appointments" className="text-royal text-sm font-semibold">
              View all appointments
            </Link>
          </div>
          {appointments.length ? (
            appointments.slice(0, 8).map((item) => (
              <div key={item._id || item.id} className="border-b py-3 flex justify-between gap-3 text-sm">
                <div>
                  <b>{role === "PATIENT" ? item.doctor?.name : item.patient?.name}</b>
                  <p className="muted">{formatDate(item.startsAt)}</p>
                </div>
                <Status value={item.status} />
              </div>
            ))
          ) : (
            <p className="muted">No appointments yet.</p>
          )}
        </Section>

        {/* PATIENT FEATURES */}
        {role === "PATIENT" && (
          <>
            <Section
              title="Prescription History"
              description="View your prescriptions. Use Print to save a copy as PDF."
            >
              {prescriptions.length ? prescriptions.map((item) => (
                <div key={item._id} className="border-b py-4">
                  <div className="flex justify-between flex-wrap gap-2">
                    <b>{item.diagnosis || "Prescription"}</b>
                    <span className="text-xs muted">{formatDate(item.createdAt)}</span>
                  </div>
                  <p className="text-sm muted mt-1">
                    Doctor: {item.doctor?.name || "Not specified"}
                  </p>
                  <div className="text-sm mt-2">
                    {item.medicines?.map((med: any, i: number) => (
                      <p key={i}>• {med.name || med.medicineName} {med.dosage || ""}</p>
                    ))}
                  </div>
                  <button
                    className="mt-3 px-3 py-2 rounded-lg bg-mist text-royal text-sm flex gap-2 items-center"
                    onClick={() => window.print()}
                  >
                    <Printer size={16} /> Print / Save PDF
                  </button>
                </div>
              )) : <p className="muted">No prescriptions available.</p>}
            </Section>

            <Section
              title="Lab Reports & Health Records"
              description="Upload PDF, JPG or PNG reports (maximum 10 MB)."
            >
              <form onSubmit={uploadRecord} className="grid sm:grid-cols-2 gap-3">
                <input
                  className="field"
                  placeholder="Report title"
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  required
                />
                <select
                  className="field"
                  value={recordCategory}
                  onChange={(e) => setRecordCategory(e.target.value)}
                >
                  <option value="LAB_REPORT">Lab Report</option>
                  <option value="MEDICAL_REPORT">Medical Report</option>
                </select>
                <input
                  className="field sm:col-span-2"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setRecordFile(e.target.files?.[0] || null)}
                  required
                />
                <button className="btn flex gap-2 items-center" disabled={busy}>
                  <Upload size={17} /> Upload Report
                </button>
              </form>

              <div className="mt-5">
                {records.length ? records.map((item) => (
                  <div key={item._id} className="border-b py-3 flex justify-between gap-3 items-center">
                    <div>
                      <b className="text-sm">{item.title}</b>
                      <p className="muted text-xs">{item.category} · {formatDate(item.createdAt)}</p>
                    </div>
                    <button
                      onClick={() => downloadRecord(item._id)}
                      className="text-royal text-sm flex gap-1 items-center"
                    >
                      <Download size={16} /> Download
                    </button>
                  </div>
                )) : <p className="muted">No uploaded records.</p>}
              </div>
            </Section>

            <Section
              title="Medicine Reminders"
              description="Save your medicine names and reminder times. This stores a schedule; it does not send automatic notifications."
            >
              <form onSubmit={createReminder} className="grid sm:grid-cols-2 gap-3">
                <input className="field" placeholder="Medicine name" value={medicineName} onChange={(e) => setMedicineName(e.target.value)} required />
                <input className="field" placeholder="Dosage (optional)" value={medicineDosage} onChange={(e) => setMedicineDosage(e.target.value)} />
                <input className="field" placeholder="Times, e.g. 08:00,20:00" value={medicineTimes} onChange={(e) => setMedicineTimes(e.target.value)} required />
                <label className="text-sm">Start date<input className="field mt-1" type="date" value={medicineStart} onChange={(e) => setMedicineStart(e.target.value)} required /></label>
                <label className="text-sm">End date (optional)<input className="field mt-1" type="date" value={medicineEnd} onChange={(e) => setMedicineEnd(e.target.value)} /></label>
                <button className="btn flex gap-2 items-center"><Plus size={17} /> Add Reminder</button>
              </form>

              {reminders.map((item) => (
                <div key={item._id} className="border-b py-3 flex justify-between gap-3">
                  <div>
                    <b>{item.medicineName}</b>
                    <p className="muted text-sm">{item.dosage || ""}</p>
                    <p className="text-xs muted">{(item.times || []).join(", ")}</p>
                  </div>
                  <button onClick={() => deleteReminder(item._id)} className="text-red-600"><Trash2 size={18} /></button>
                </div>
              ))}
              {!reminders.length && <p className="muted mt-3">No reminders saved.</p>}
            </Section>

            <Section title="Favorite Doctors" description="Save doctors for easier access.">
              <form onSubmit={addFavorite} className="flex flex-wrap gap-2">
                <input
                  className="field flex-1 min-w-0"
                  placeholder="Doctor ID"
                  value={favoriteDoctorId}
                  onChange={(e) => setFavoriteDoctorId(e.target.value)}
                />
                <button className="btn"><Plus size={16} className="inline" /> Add</button>
              </form>
              {favorites.map((item) => {
                const doctor = item.doctor || item;
                const id = doctor._id || item.doctor;
                return (
                  <div key={id} className="border-b py-3 flex justify-between items-center">
                    <div>
                      <b>{doctor.name || "Favorite doctor"}</b>
                      <p className="muted text-xs">{doctor.email || ""}</p>
                    </div>
                    <button onClick={() => removeFavorite(id)} className="text-red-600"><Trash2 size={18} /></button>
                  </div>
                );
              })}
              {!favorites.length && <p className="muted mt-3">No favorite doctors yet.</p>}
            </Section>

            <Section id="payments" title="Payment History" description="Track your appointment payments and transaction status.">
              {payments.length ? payments.map((item) => (
                <div key={item._id} className="border-b py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <b>{item.appointment?.doctor?.name
                      ? `Dr. ${item.appointment.doctor.name}`
                      : item.transactionId || "Appointment Payment"}</b>
                    <p className="muted text-xs mt-1">
                      {item.appointment?.startsAt
                        ? `Appointment: ${formatDate(item.appointment.startsAt)}`
                        : formatDate(item.createdAt)}
                    </p>
                    <p className="text-sm font-semibold mt-1">
                      {item.currency || "BDT"} {item.amount}
                    </p>
                    <p className="muted text-xs mt-1">
                      Transaction: {item.transactionId || "Not generated yet"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Status value={item.status} />
                    {item.status !== "PAID" &&
                      item.status !== "REFUNDED" &&
                      item.status !== "DEMO_PAID" &&
                      !["CANCELLED", "DECLINED", "COMPLETED"].includes(
                        item.appointment?.status
                      ) && (
                        <>
                        <div className="flex flex-wrap gap-2">
                          <button
                            className="btn"
                            disabled={paymentBusy === item._id}
                            onClick={() => demoPayment(item._id)}
                          >
                            {paymentBusy === item._id ? "Processing..." : "Complete Demo Payment"}
                          </button>
                          <button
                            className="btn btn-outline"
                            disabled={paymentBusy === item._id}
                            onClick={() => checkoutPayment(item._id)}
                          >
                            SSLCommerz Sandbox
                          </button>
                        </div>
                        <p className="text-xs text-amber-700 mt-2">
                          Demo only — no money is charged or received.
                        </p>
                        </>
                      )}
                  </div>
                </div>
              )) : (
                <p className="muted">No payment records found. Book an appointment to see its payment here.</p>
              )}
            </Section>

            <Section title="MediMate AI" description="General health information only—not diagnosis or treatment.">
              <form onSubmit={ask}>
                <textarea
                  className="field"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask a general health question..."
                />
                <button type="submit" className="btn mt-3" disabled={!message.trim()}>
                  Send message
                </button>
              </form>
              {reply && <div className="bg-mist rounded-xl p-4 mt-4 text-sm whitespace-pre-wrap">{reply}</div>}
            </Section>
          </>
        )}

        {/* DOCTOR FEATURES */}
        {role === "DOCTOR" && (
          <>
            <Section id="patients" title="Patient Management" description="Patients associated with your appointments.">
              {doctorPatients.length ? doctorPatients.map((item) => {
                const patient = item.patient || item;
                return (
                  <div key={patient._id || item._id} className="border-b py-3">
                    <b>{patient.name || "Patient"}</b>
                    <p className="muted text-sm">{patient.email || ""}</p>
                    <p className="text-xs muted">Appointments: {item.totalAppointments ?? item.appointmentCount ?? "—"}</p>
                  </div>
                );
              }) : <p className="muted">No patient records found.</p>}
            </Section>

            <Section id="doctor-prescriptions" title="Digital Prescription" description="Create a prescription for a patient you have treated.">
              <form onSubmit={createPrescription} className="space-y-3">
                <select className="field" value={prescriptionPatient} onChange={(e) => setPrescriptionPatient(e.target.value)} required>
                  <option value="">Select patient</option>
                  {doctorPatients.map((item) => {
                    const patient = item.patient || item;
                    return <option key={patient._id} value={patient._id}>{patient.name}</option>;
                  })}
                </select>
                <input className="field" placeholder="Diagnosis" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required />
                <textarea className="field" rows={4} placeholder={"Medicines — one per line\nExample: Medicine name, dosage, instructions"} value={medicineText} onChange={(e) => setMedicineText(e.target.value)} required />
                <button className="btn">Create Prescription</button>
              </form>

              <h3 className="font-bold mt-6 mb-2">Prescription History</h3>
              {doctorPrescriptions.map((item) => (
                <div key={item._id} className="border-b py-3 text-sm">
                  <b>{item.patient?.name || "Patient"}</b>
                  <p>{item.diagnosis}</p>
                  <p className="muted">{formatDate(item.createdAt)}</p>
                </div>
              ))}
            </Section>

            <Section id="consultations" title="Consultation History" description="Record a consultation linked to a completed appointment.">
              <form onSubmit={createConsultation} className="grid sm:grid-cols-2 gap-3">
                <select className="field" value={consultPatient} onChange={(e) => setConsultPatient(e.target.value)} required>
                  <option value="">Select patient</option>
                  {doctorPatients.map((item) => {
                    const patient = item.patient || item;
                    return <option key={patient._id} value={patient._id}>{patient.name}</option>;
                  })}
                </select>
                <select className="field" value={consultAppointment} onChange={(e) => setConsultAppointment(e.target.value)} required>
                  <option value="">Select appointment</option>
                  {appointments.filter((a) => a.status === "COMPLETED").map((a) => (
                    <option key={a._id} value={a._id}>{a.patient?.name} — {formatDate(a.startsAt)}</option>
                  ))}
                </select>
                <textarea className="field sm:col-span-2" placeholder="Consultation notes" value={consultNotes} onChange={(e) => setConsultNotes(e.target.value)} />
                <button className="btn">Save Consultation</button>
              </form>

              {consultations.map((item) => (
                <div key={item._id} className="border-b py-3 text-sm">
                  <b>{item.patient?.name || "Patient"}</b>
                  <p className="muted">{formatDate(item.createdAt)}</p>
                  <p>{item.notes || item.summary || ""}</p>
                </div>
              ))}
            </Section>

            <Section id="earnings" title="Earnings & Payments" description="Summary of recorded paid appointment payments.">
              <div className="grid sm:grid-cols-3 gap-3">
                {Object.entries(earnings).map(([key, value]) => (
                  <div key={key} className="bg-mist rounded-xl p-4">
                    <p className="muted text-sm">{key.replace(/([A-Z])/g, " $1")}</p>
                    <b className="text-xl">{String(value)}</b>
                  </div>
                ))}
              </div>
              {!Object.keys(earnings).length && <p className="muted">No earnings data available.</p>}
            </Section>

            <Section id="followups" title="Patient Follow-up" description="Schedule follow-ups for patients with completed appointments.">
              <form onSubmit={createFollowUp} className="grid sm:grid-cols-2 gap-3">
                <select className="field" value={followPatient} onChange={(e) => setFollowPatient(e.target.value)} required>
                  <option value="">Select patient</option>
                  {doctorPatients.map((item) => {
                    const patient = item.patient || item;
                    return <option key={patient._id} value={patient._id}>{patient.name}</option>;
                  })}
                </select>
                <select className="field" value={followAppointment} onChange={(e) => setFollowAppointment(e.target.value)} required>
                  <option value="">Select completed appointment</option>
                  {appointments.filter((a) => a.status === "COMPLETED").map((a) => (
                    <option key={a._id} value={a._id}>{a.patient?.name} — {formatDate(a.startsAt)}</option>
                  ))}
                </select>
                <label className="text-sm">Follow-up date
                  <input className="field mt-1" type="datetime-local" value={followDate} onChange={(e) => setFollowDate(e.target.value)} required />
                </label>
                <input className="field" placeholder="Notes (optional)" value={followNotes} onChange={(e) => setFollowNotes(e.target.value)} />
                <button className="btn">Schedule Follow-up</button>
              </form>

              {followUps.map((item) => (
                <div key={item._id} className="border-b py-3 flex flex-wrap justify-between gap-3">
                  <div>
                    <b>{item.patient?.name || "Patient"}</b>
                    <p className="muted text-sm">{formatDate(item.scheduledAt)}</p>
                    <Status value={item.status} />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => updateFollowUp(item._id, "COMPLETED")} className="text-green-700 text-sm">Complete</button>
                    <button onClick={() => updateFollowUp(item._id, "CANCELLED")} className="text-red-600 text-sm">Cancel</button>
                  </div>
                </div>
              ))}
            </Section>
          </>
        )}

        {/* ADMIN FEATURES */}
        {role === "ADMIN" && (
          <>
            <Section id="admin-appointments" title="Appointment Management" description="View and update appointment statuses.">
              {adminAppointments.map((item) => (
                <div key={item._id} className="border-b py-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <b>{item.patient?.name || "Patient"} → {item.doctor?.name || "Doctor"}</b>
                      <p className="muted text-xs">{formatDate(item.startsAt)}</p>
                    </div>
                    <Status value={item.status} />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {["CONFIRMED", "DECLINED", "COMPLETED", "CANCELLED"].map((status) => (
                      <button
                        key={status}
                        onClick={() => updateAdminAppointment(item._id, status)}
                        className="px-3 py-1.5 rounded-lg bg-mist text-xs font-bold text-royal"
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {!adminAppointments.length && <p className="muted">No appointments found.</p>}
            </Section>

            <Section id="admin-payments" title="Payment Management" description="Review payment records and update their status. Refund status updates only record the refund in MediConnect; they do not send money through the payment gateway.">
              {adminPayments.map((item) => (
                <div key={item._id} className="border-b py-3">
                  <div className="flex justify-between flex-wrap gap-2">
                    <div>
                      <b>{item.patient?.name || "Patient"}</b>
                      <p className="text-sm">{item.currency || "BDT"} {item.amount}</p>
                      <p className="muted text-xs">{item.transactionId || item._id}</p>
                    </div>
                    <Status value={item.status} />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {["PAID", "FAILED", "CANCELLED", "REFUNDED"].map((status) => (
                      <button
                        key={status}
                        onClick={() => updatePayment(item._id, status)}
                        className="px-3 py-1.5 rounded-lg bg-mist text-xs font-bold text-royal"
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {!adminPayments.length && <p className="muted">No payment records found.</p>}
            </Section>

            <Section id="specializations" title="Specialization Management" description="Add and remove doctor specializations.">
              <form onSubmit={addSpecialization} className="grid sm:grid-cols-2 gap-3">
                <input className="field" placeholder="Specialization name" value={specializationName} onChange={(e) => setSpecializationName(e.target.value)} required />
                <input className="field" placeholder="Description (optional)" value={specializationDescription} onChange={(e) => setSpecializationDescription(e.target.value)} />
                <button className="btn sm:col-span-2"><Plus size={16} className="inline" /> Add Specialization</button>
              </form>
              {specializations.map((item) => (
                <div key={item._id} className="border-b py-3 flex justify-between items-center gap-3">
                  <div>
                    <b>{item.name}</b>
                    <p className="muted text-xs">{item.description || ""}</p>
                  </div>
                  <button onClick={() => deleteSpecialization(item._id)} className="text-red-600"><Trash2 size={18} /></button>
                </div>
              ))}
            </Section>

            <Section id="reviews" title="Review & Rating Moderation" description="Approve or reject submitted reviews.">
              {reviews.map((item) => (
                <div key={item._id} className="border-b py-3">
                  <div className="flex justify-between gap-2">
                    <b>{item.patient?.name || item.user?.name || "Reviewer"}</b>
                    <Status value={item.status} />
                  </div>
                  <p className="text-sm mt-1">Rating: {item.rating ?? "—"} / 5</p>
                  <p className="text-sm muted">{item.comment || item.review || ""}</p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => moderateReview(item._id, "APPROVED")} className="text-green-700 text-sm">Approve</button>
                    <button onClick={() => moderateReview(item._id, "REJECTED")} className="text-red-600 text-sm">Reject</button>
                    <button onClick={() => moderateReview(item._id, "PENDING")} className="text-slate-600 text-sm">Pending</button>
                  </div>
                </div>
              ))}
              {!reviews.length && <p className="muted">No reviews found.</p>}
            </Section>

            <Section id="analytics" title="Analytics Dashboard" description="Platform-wide overview.">
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {Object.entries(analytics).map(([key, value]) => (
                  <div key={key} className="bg-mist rounded-xl p-4">
                    <p className="muted text-sm">{key.replace(/([A-Z])/g, " $1")}</p>
                    <p className="text-2xl font-extrabold text-navy mt-1">
                      {typeof value === "object" ? JSON.stringify(value) : String(value)}
                    </p>
                  </div>
                ))}
              </div>
              {!Object.keys(analytics).length && <p className="muted">No analytics data available.</p>}
            </Section>
          </>
        )}

        <footer className="text-center muted text-xs py-8">
          MediConnect · Your Health, Our Priority
        </footer>
      </main>
    </div>
  );
}
