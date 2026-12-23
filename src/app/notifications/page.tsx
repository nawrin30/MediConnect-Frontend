
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Brand from "@/components/Brand";
import { api } from "@/lib/api";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  CalendarDays,
  Info,
  RefreshCw,
} from "lucide-react";

type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  type?: string;
  readAt?: string | null;
  createdAt: string;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  async function loadNotifications() {
    try {
      setError("");

      const data = await api<{
        notifications: NotificationItem[];
        unreadCount: number;
      }>("/notifications");

      setNotifications(data.notifications || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markRead(id: string) {
    try {
      setBusy(id);

      await api(`/notifications/${id}/read`, {
        method: "PATCH",
      });

      setNotifications((old) =>
        old.map((item) =>
          item._id === id
            ? { ...item, readAt: new Date().toISOString() }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Action failed."
      );
    } finally {
      setBusy("");
    }
  }

  async function markAllRead() {
    try {
      setBusy("all");

      await api("/notifications/read-all", {
        method: "PATCH",
      });

      setNotifications((old) =>
        old.map((item) => ({
          ...item,
          readAt: item.readAt || new Date().toISOString(),
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Action failed."
      );
    } finally {
      setBusy("");
    }
  }

  async function deleteNotification(id: string) {
    try {
      setBusy(id);

      await api(`/notifications/${id}`, {
        method: "DELETE",
      });

      setNotifications((old) =>
        old.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      setBusy("");
    }
  }

  const unreadCount = notifications.filter(
    (item) => !item.readAt
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Brand />

          <Link
            href="/dashboard/patient"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">
                <Bell size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Notifications
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                  Stay updated with your MediConnect activity.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadNotifications}
              className="border bg-white rounded-lg px-3 py-2 text-sm flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                disabled={busy !== ""}
                className="bg-blue-700 text-white rounded-lg px-3 py-2 text-sm flex items-center gap-2 disabled:opacity-50"
              >
                <CheckCheck size={16} />
                Read all
              </button>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">Total</p>
            <h2 className="text-3xl font-bold mt-2">
              {notifications.length}
            </h2>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">Unread</p>
            <h2 className="text-3xl font-bold text-blue-700 mt-2">
              {unreadCount}
            </h2>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">Read</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {notifications.length - unreadCount}
            </h2>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 mb-5">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white border rounded-2xl p-12 text-center">
            <div className="mx-auto bg-slate-100 rounded-full w-16 h-16 flex items-center justify-center">
              <Bell size={28} className="text-slate-400" />
            </div>

            <h3 className="text-lg font-bold mt-5">
              No notifications yet
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Your appointment and account updates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => (
              <article
                key={item._id}
                className={`bg-white border rounded-xl p-4 flex gap-4 items-start ${
                  !item.readAt ? "border-l-4 border-l-blue-600" : ""
                }`}
              >
                <div className="bg-blue-50 text-blue-700 rounded-xl p-3">
                  {item.type === "APPOINTMENT" ? (
                    <CalendarDays size={22} />
                  ) : (
                    <Info size={22} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-2 items-center">
                    <h3 className="font-bold text-slate-900">
                      {item.title}
                    </h3>

                    {!item.readAt && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                        New
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 mt-2">
                    {item.message}
                  </p>

                  <p className="text-xs text-slate-400 mt-3">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  {!item.readAt && (
                    <button
                      title="Mark as read"
                      disabled={busy !== ""}
                      onClick={() => markRead(item._id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg disabled:opacity-50"
                    >
                      <Check size={19} />
                    </button>
                  )}

                  <button
                    title="Delete notification"
                    disabled={busy !== ""}
                    onClick={() => deleteNotification(item._id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50"
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
