// SuperAdminLayout.tsx
import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import SuperAdminSidebar from "./SuperAdminSidebar";
import { Toast } from "./SharedComponents";
import type { Client, ClientStatus, Counts, ToastType } from "../types/types";

// ── Firebase imports ────────────────────────────────────────────────────────
import { initializeApp, getApps } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// ── Firebase config ─────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyCm6A3ecdnRuM2BtqcU8hbViNVmtSYowNE",
  authDomain: "crm-notification-system-b1fbf.firebaseapp.com",
  projectId: "crm-notification-system-b1fbf",
  storageBucket: "crm-notification-system-b1fbf.firebasestorage.app",
  messagingSenderId: "822813005343",
  appId: "1:822813005343:web:9b60be7829ac4a5615e72a",
};

const VAPID_KEY =
  "BOrsq40DwgRJYZ6MUfTq6evI-iBEF2rknTh-sgONupO8DJNDFiZF-nRY49GAOE8fwUwqa_I2R0nXYTmkUHmC1eU";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const firebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export interface SuperAdminOutletContext {
  clients: Client[];
  counts: Counts;
  handleApprove: (id: string) => void;
  handleReject: (id: string) => void;
}

interface Notification {
  id: number;
  message: string;
  time: string;
  read: boolean;
}

export default function SuperAdminLayout() {
  const [clients, setClients] = useState<Client[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);

  // ── Notification state ───────────────────────────────────────────────────
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const saved = localStorage.getItem("crm_notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hasRegistered = useRef(false);

  useEffect(() => {
    localStorage.setItem("crm_notifications", JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (message: string) => {
    const newNotif: Notification = {
      id: Date.now(),
      message,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const showDesktopNotification = (message: string) => {
    if (!("Notification" in window)) return;
    const fire = () => {
      new Notification("🔔 New Client Alert", {
        body: message,
        icon: "/icons.svg",
        tag: `crm-${Date.now()}`,
      });
    };
    if (Notification.permission === "granted") {
      fire();
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") fire();
      });
    }
  };

  useEffect(() => {
    if (!("Notification" in window)) {
      console.warn("This browser does not support desktop notifications");
      return;
    }
    if (Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        console.log("Notification permission:", permission);
      });
    }
  }, []);

  useEffect(() => {
    const registerAndSaveToken = async () => {
      if (hasRegistered.current) return;
      hasRegistered.current = true;

      try {
        if (!("serviceWorker" in navigator)) return;

        const swRegistration = await navigator.serviceWorker.register(
          "/firebase-messaging-sw.js"
        );

        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          console.warn("Notification permission not granted");
          return;
        }

        const messaging = getMessaging(firebaseApp);

        const token = await getToken(messaging, {
          vapidKey: VAPID_KEY,
          serviceWorkerRegistration: swRegistration,
        });

        if (!token) {
          console.warn("No FCM token received");
          return;
        }

        console.log("FCM Token:", token);

        await fetch(`${BASE_URL}/save_fcm_token/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        console.log("FCM token saved to backend");
      } catch (err) {
        console.error("FCM setup error:", err);
      }
    };

    registerAndSaveToken();
  }, []);

  useEffect(() => {
    try {
      const messaging = getMessaging(firebaseApp);
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("FCM foreground message:", payload);
        const message =
          payload.notification?.body || payload.data?.message || "New notification";
        addNotification(message);
        showDesktopNotification(message);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("FCM onMessage error:", err);
    }
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
    localStorage.removeItem("crm_notifications");
    setShowDropdown(false);
  };

  const handleToggleDropdown = () => {
    setShowDropdown((prev) => !prev);
    if (!showDropdown) markAllRead();
  };

  // ── Fetch clients ────────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${BASE_URL}/get_all_clients/`, {
      headers: { "ngrok-skip-browser-warning": "1" },
    })
      .then((r) => r.json())
      .then((data) => {
        const mapped = data.map((c: any) => ({
          id: c.client_id,
          reporting_id: c.reporting_id,
          company_name: c.name,
          company_type: c.company_type,
          agency_type: c.agency_type,
          email: c.email,
          phone: c.phone,
          website: c.website,
          country: c.country,
          state: c.state,
          city: c.city,
          cin_number: c.cin_number,
          vast_number: c.vast_number,
          place_of_supply: c.place_of_supply,
          is_active: c.is_active,
          status: c.status ?? "pending",
          submitted_at: c.created_at,
          billing: c.billing ?? {},
          contacts: c.contacts ?? [],
          ownership: c.ownership ?? {},
          classification: c.classification ?? {},
        }));
        setClients(mapped);
      })
      .catch((err) => console.error("Failed to fetch clients", err));
  }, []);

  // ── Fetch campaigns ──────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${BASE_URL}/get_campaigns/`, {
      headers: { "ngrok-skip-browser-warning": "1" },
    })
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.campaigns)
            ? data.campaigns
            : [];
        setCampaigns(list);
      })
      .catch((err) => console.error("Failed to fetch campaigns", err));
  }, []);

  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const counts: Counts = {
    total: clients.length,
    pending: clients.filter((c) => c.status === "pending").length,
    approved: clients.filter((c) => c.status === "approved").length,
    rejected: clients.filter((c) => c.status === "rejected").length,
    campaignTotal: campaigns.length,
  };

  const showToast = (message: string, type: ToastType = "success") => {
    setToast({ message, type });
  };

  const handleApprove = async (id: string) => {
    try {
      const teamId = localStorage.getItem('user_id');
      await fetch(`${BASE_URL}/update_client_status/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved", team_id: teamId }),
      });
      setClients((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, status: "approved" as ClientStatus, approved_at: new Date().toISOString() }
            : c
        )
      );
      showToast("Client approved successfully!", "success");
    } catch {
      showToast("Failed to approve client.", "error");
    }
  };

  const handleReject = async (id: string) => {
    try {
      const teamId = localStorage.getItem('user_id');
      await fetch(`${BASE_URL}/update_client_status/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected", team_id: teamId }),
      });
      setClients((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: "rejected" as ClientStatus } : c))
      );
      showToast("Client has been rejected.", "error");
    } catch {
      showToast("Failed to reject client.", "error");
    }
  };

  const outletContext: SuperAdminOutletContext = {
    clients,
    counts,
    handleApprove,
    handleReject,
  };

  return (
    <div className="db-root">
      <SuperAdminSidebar
        counts={counts}
        notifications={notifications}
        unreadCount={unreadCount}
        showDropdown={showDropdown}
        onToggleDropdown={handleToggleDropdown}
        onClearAll={clearAll}
        dropdownRef={dropdownRef}
      />

      {/* ── Main — no header, just the outlet ── */}
      <div className="db-main">
        <main className="db-content">
          <Outlet context={outletContext} />
        </main>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}