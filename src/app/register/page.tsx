
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import RolePicker from "@/components/RolePicker";
import { api } from "@/lib/api";

const week = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const common = [
  "name",
  "email",
  "phone",
  "password",
  "confirmPassword",
];

const specializations = [
  "Anesthesiology",
  "Cardiology",
  "Dentistry",
  "Dermatology",
  "Endocrinology",
  "ENT",
  "Gastroenterology",
  "General Medicine",
  "General Surgery",
  "Gynecology",
  "Hepatology",
  "Nephrology",
  "Neurology",
  "Neurosurgery",
  "Oncology",
  "Ophthalmology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Pulmonology",
  "Urology",
];

export default function Register() {
  const [role, setRole] = useState("PATIENT");
  const [form, setForm] = useState<any>({});

  const [schedule, setSchedule] = useState<any[]>(
    week.map((_, weekday) => ({
      weekday,
      active: false,
      startTime: "",
      endTime: "",
      startTime2: "",
      endTime2: "",
      slotMinutes: 30,
    }))
  );

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  const set = (key: string, value: string) => {
    setForm((previous: any) => ({
      ...previous,
      [key]: value,
    }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!["PATIENT", "DOCTOR", "ADMIN"].includes(role)) {
      return setError("Invalid registration role.");
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    if (
      role === "DOCTOR" &&
      !schedule.some((day) => day.active)
    ) {
      return setError("Please select at least one chamber day.");
    }

    if (
      role === "DOCTOR" &&
      schedule.some(
        (day) =>
          day.active &&
          (
            !day.startTime ||
            !day.endTime ||
            day.startTime >= day.endTime ||
            (
              (day.startTime2 || day.endTime2) &&
              (
                !day.startTime2 ||
                !day.endTime2 ||
                day.startTime2 >= day.endTime2
              )
            )
          )
      )
    ) {
      return setError(
        "For each selected chamber day, enter a valid opening and closing time for every session you use."
      );
    }

    setBusy(true);

    try {
      const payload: any = {
        ...form,
        role,
      };

      delete payload.confirmPassword;
      delete payload.inviteCode;

      if (role === "DOCTOR") {
        payload.availability = schedule;
        payload.experienceYears = form.experienceYears
          ? Number(form.experienceYears)
          : undefined;
        payload.fee = form.fee
          ? Number(form.fee)
          : undefined;
      }

      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (role === "DOCTOR") {
        router.push("/login");
      } else if (role === "ADMIN") {
        router.push("/dashboard/admin");
      } else {
        router.push("/dashboard/patient");
      }
    } catch (e: any) {
      setError(e.message || "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <p className="text-royal font-bold text-sm">
        JOIN MEDICONNECT
      </p>

      <h1 className="text-3xl font-extrabold text-navy mt-2">
        Create Your Account
      </h1>

      <p className="muted mt-2">
        Choose your role and register.
      </p>

      <RolePicker
        value={role}
        onChange={(value: string) => {
          if (["PATIENT", "DOCTOR", "ADMIN"].includes(value)) {
            setRole(value);
            setError("");
          }
        }}
      />

      <form
        onSubmit={submit}
        className="grid sm:grid-cols-2 gap-3 max-h-[62vh] overflow-y-auto pr-1"
      >
        {/* Common Fields */}
        {common.map((key) => (
          <label
            key={key}
            className="text-sm font-semibold capitalize"
          >
            {key === "confirmPassword"
              ? "Confirm Password"
              : key.replace(/([A-Z])/g, " $1")}

            <input
              className="field mt-2"
              required={key !== "phone"}
              type={
                key.toLowerCase().includes("password")
                  ? "password"
                  : key === "email"
                  ? "email"
                  : "text"
              }
              value={form[key] || ""}
              onChange={(e) => set(key, e.target.value)}
            />
          </label>
        ))}

        {/* Doctor Fields */}
        {role === "DOCTOR" && (
          <>
            {[
              "specialization",
              "qualification",
              "experienceYears",
              "licenseNumber",
              "fee",
              "district",
              "division",
              "chamberName",
              "chamberAddress",
              "bio",
            ].map((key) => (
              <label
                key={key}
                className="text-sm font-semibold capitalize"
              >
                {key.replace(/([A-Z])/g, " $1")}

                {key === "specialization" ? (
                  <select
                    className="field mt-2"
                    required
                    value={form[key] || ""}
                    onChange={(e) => set(key, e.target.value)}
                  >
                    <option value="">
                      Select specialization
                    </option>

                    {specializations.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="field mt-2"
                    required={[
                      "licenseNumber",
                      "district",
                    ].includes(key)}
                    type={
                      ["experienceYears", "fee"].includes(key)
                        ? "number"
                        : "text"
                    }
                    min={
                      ["experienceYears", "fee"].includes(key)
                        ? 0
                        : undefined
                    }
                    value={form[key] || ""}
                    onChange={(e) => set(key, e.target.value)}
                  />
                )}
              </label>
            ))}

            {/* Weekly Chamber Schedule */}
            <div className="sm:col-span-2 border rounded-2xl p-4">
              <h3 className="font-bold text-navy">
                Weekly Chamber Schedule
              </h3>

              <p className="muted text-xs mt-1">
                Select the days and enter the actual chamber hours.
                Unselected days will show as Closed.
              </p>

              <div className="space-y-3 mt-4">
                {week.map((day, i) => (
                  <div
                    key={day}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr] gap-2 items-center border-b pb-3"
                  >
                    <label className="flex items-center gap-2 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={schedule[i].active}
                        onChange={(e) =>
                          setSchedule((old) =>
                            old.map((item, j) =>
                              j === i
                                ? {
                                    ...item,
                                    active: e.target.checked,
                                  }
                                : item
                            )
                          )
                        }
                      />
                      {day}
                    </label>

                    <label className="text-xs muted">
                      Opens
                      <input
                        aria-label={`${day} opening time`}
                        type="time"
                        className="field mt-1"
                        disabled={!schedule[i].active}
                        value={schedule[i].startTime}
                        onChange={(e) =>
                          setSchedule((old) =>
                            old.map((item, j) =>
                              j === i
                                ? {
                                    ...item,
                                    startTime: e.target.value,
                                  }
                                : item
                            )
                          )
                        }
                      />
                    </label>

                    <label className="text-xs muted">
                      Closes
                      <input
                        aria-label={`${day} closing time`}
                        type="time"
                        className="field mt-1"
                        disabled={!schedule[i].active}
                        value={schedule[i].endTime}
                        onChange={(e) =>
                          setSchedule((old) =>
                            old.map((item, j) =>
                              j === i
                                ? {
                                    ...item,
                                    endTime: e.target.value,
                                  }
                                : item
                            )
                          )
                        }
                      />
                    </label>

                    <label className="text-xs muted">
                      Second session opens
                      <input
                        aria-label={`${day} second session opening time`}
                        type="time"
                        className="field mt-1"
                        disabled={!schedule[i].active}
                        value={schedule[i].startTime2}
                        onChange={(e) =>
                          setSchedule((old) =>
                            old.map((item, j) =>
                              j === i
                                ? {
                                    ...item,
                                    startTime2: e.target.value,
                                  }
                                : item
                            )
                          )
                        }
                      />
                    </label>

                    <label className="text-xs muted">
                      Second session closes
                      <input
                        aria-label={`${day} second session closing time`}
                        type="time"
                        className="field mt-1"
                        disabled={!schedule[i].active}
                        value={schedule[i].endTime2}
                        onChange={(e) =>
                          setSchedule((old) =>
                            old.map((item, j) =>
                              j === i
                                ? {
                                    ...item,
                                    endTime2: e.target.value,
                                  }
                                : item
                            )
                          )
                        }
                      />
                    </label>

                    <label className="text-xs muted">
                      Slot minutes
                      <select
                        className="field mt-1"
                        disabled={!schedule[i].active}
                        value={schedule[i].slotMinutes}
                        onChange={(e) =>
                          setSchedule((old) =>
                            old.map((item, j) =>
                              j === i
                                ? {
                                    ...item,
                                    slotMinutes: Number(e.target.value),
                                  }
                                : item
                            )
                          )
                        }
                      >
                        <option value={15}>15 min</option>
                        <option value={20}>20 min</option>
                        <option value={30}>30 min</option>
                        <option value={45}>45 min</option>
                        <option value={60}>60 min</option>
                      </select>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {error && (
          <p className="sm:col-span-2 text-red-600 text-sm">
            {error}
          </p>
        )}

        <button
          disabled={busy}
          className="btn sm:col-span-2"
          type="submit"
        >
          {busy ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="text-center text-sm muted mt-5">
        Already registered?{" "}
        <Link
          className="text-royal font-bold"
          href="/login"
        >
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
