
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  AlertCircle,
  Loader2,
  RefreshCw,
  Trash2,
  Plus,
  FolderOpen,
} from "lucide-react";
import { api } from "@/lib/api";
import Brand from "@/components/Brand";

type MedicalRecord = {
  _id: string;
  title: string;
  category?: string;
  notes?: string;
  privateStorageKey?: string;
  createdAt?: string;
};

export default function HealthRecordsPage() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState("");

  async function loadRecords() {
    try {
      setLoading(true);
      setError("");

      const response = await api<{ records: MedicalRecord[] }>("/records");

      setRecords(response.records || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load health records."
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteRecord(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this health record?"
    );

    if (!confirmed) return;

    try {
      setDeleting(id);
      await api(`/records/${id}`, {
        method: "DELETE",
      });

      setRecords((previous) =>
        previous.filter((record) => record._id !== id)
      );
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to delete record."
      );
    } finally {
      setDeleting("");
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Brand />

          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10">
        {/* Page Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold tracking-wider text-teal-600">
              <FileText size={17} />
              MEDICAL INFORMATION
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Health Records
            </h1>

            <p className="mt-2 text-slate-500">
              Manage and view your personal medical history.
            </p>
          </div>

          <button
            onClick={loadRecords}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Records
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {records.length}
                </h2>
              </div>

              <div className="rounded-xl bg-teal-50 p-4 text-teal-600">
                <ClipboardList size={26} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Record Type
                </p>

                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  Medical History
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                <FolderOpen size={26} />
              </div>
            </div>
          </div>
        </div>

        {/* Records Section */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Your Medical Records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your saved medical documents and information.
              </p>
            </div>

            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <FileText size={23} />
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center py-16 text-slate-500">
              <Loader2
                className="mb-3 animate-spin text-teal-600"
                size={32}
              />
              <p>Loading health records...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle size={20} />
                Unable to Load Records
              </div>

              <p className="mt-2 text-sm">{error}</p>

              <button
                onClick={loadRecords}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && records.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FileText size={36} />
              </div>

              <h3 className="text-xl font-bold text-slate-800">
                No Health Records Yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                You don't have any medical records saved yet.
                Your records will appear here when they are added
                to your account.
              </p>
            </div>
          )}

          {/* Record List */}
          {!loading && !error && records.length > 0 && (
            <div className="space-y-4">
              {records.map((record) => (
                <div
                  key={record._id}
                  className="rounded-xl border border-slate-200 p-5 transition hover:border-teal-300 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
                        <FileText size={23} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {record.title}
                        </h3>

                        <span className="mt-2 inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                          {record.category || "General"}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteRecord(record._id)}
                      disabled={deleting === record._id}
                      className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deleting === record._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </div>

                  {record.notes && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {record.notes}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <CalendarDays size={15} />

                    {record.createdAt
                      ? new Date(record.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Information */}
        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-blue-600"
            />

            <div>
              <h3 className="font-semibold text-blue-900">
                Privacy Information
              </h3>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                Your health records are private and accessible
                through your authenticated patient account.
                Keep your login credentials secure.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
