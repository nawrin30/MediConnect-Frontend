"use client";

import { UserRound, Stethoscope, ShieldCheck, Check } from "lucide-react";

const roles = [
  {
    id: "PATIENT",
    name: "Patient",
    desc: "Book appointments & manage health",
    Icon: UserRound,
  },
  {
    id: "DOCTOR",
    name: "Doctor",
    desc: "Manage patients & schedule",
    Icon: Stethoscope,
  },
  {
    id: "ADMIN",
    name: "Admin",
    desc: "Manage the platform",
    Icon: ShieldCheck,
  },
];

export default function RolePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3 my-6">
      {roles.map(({ id, name, desc, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`relative text-left rounded-xl border-2 p-3 transition ${
            value === id
              ? "border-royal bg-mist"
              : "border-slate-200 hover:border-blue-200"
          }`}
        >
          <span className="text-royal">
            <Icon size={21} />
          </span>

          <div className="font-bold text-sm mt-2">{name}</div>

          <div className="hidden sm:block text-xs text-slate-500 mt-1 leading-snug">
            {desc}
          </div>

          {value === id && (
            <Check
              className="absolute right-2 top-2 text-royal"
              size={15}
            />
          )}
        </button>
      ))}
    </div>
  );
}