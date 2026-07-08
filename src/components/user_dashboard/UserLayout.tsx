// UserLayout.tsx
import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import SuperAdminSidebar from '../super_admin/SuperAdminSidebar';
import AdminSidebar from '../admin/AdminSidebar';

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

// ── Types ────────────────────────────────────────────────────────────────────
interface UserNotification {
    id: number;
    message: string;
    time: string;
    read: boolean;
}

export interface UserOutletContext {
    // add shared state here if child pages need it
}

// ── Layout ────────────────────────────────────────────────────────────────────
export default function UserLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const sideWidth = collapsed ? 64 : 240;

    const location = useLocation();

    // ── Sidebar mode detection ──
    const isCampaignCreatePage = location.pathname === '/campaign_create';
    const params = new URLSearchParams(location.search);
    const adminModeFromQuery = params.get('adminMode') === 'true';
    const superadminModeFromQuery = params.get('superadminMode') === 'true';

    const sidebarMode = isCampaignCreatePage
        ? (superadminModeFromQuery ? 'superadmin'
            : adminModeFromQuery ? 'admin'
            : (sessionStorage.getItem('sidebar_mode') ?? 'user'))
        : 'user';

    const [notifications, setNotifications] = useState<UserNotification[]>(() => {
        try {
            const saved = localStorage.getItem('user_notifications');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const hasRegistered = useRef(false);

    // Persist to localStorage
    useEffect(() => {
        localStorage.setItem('user_notifications', JSON.stringify(notifications));
    }, [notifications]);

    const addNotification = (message: string) => {
        const newNotif: UserNotification = {
            id: Date.now(),
            message,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            read: false,
        };
        setNotifications((prev) => [newNotif, ...prev]);
    };

    const showDesktopNotification = (message: string) => {
        if (!('Notification' in window)) return;
        const fire = () => new Notification('🎯 Campaign Update', {
            body: message, icon: '/icons.svg', tag: `user-crm-${Date.now()}`,
        });
        if (Notification.permission === 'granted') fire();
        else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then((p) => { if (p === 'granted') fire(); });
        }
    };

    // Request permission
    useEffect(() => {
        if (!('Notification' in window)) return;
        if (Notification.permission === 'default') Notification.requestPermission();
    }, []);

    // Register SW + FCM token
    useEffect(() => {
        const registerAndSaveToken = async () => {
            if (hasRegistered.current) return;
            hasRegistered.current = true;
            try {
                if (!('serviceWorker' in navigator)) return;
                const swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
                const permission = await Notification.requestPermission();
                if (permission !== 'granted') return;
                const messaging = getMessaging(firebaseApp);
                const token = await getToken(messaging, {
                    vapidKey: VAPID_KEY,
                    serviceWorkerRegistration: swRegistration,
                });
                if (!token) return;
                const client_id = localStorage.getItem('client_id') ?? '';
                await fetch(`${BASE_URL}/save_fcm_token/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, client_id }),
                });
            } catch (err) {
                console.error('FCM setup error:', err);
            }
        };
        registerAndSaveToken();
    }, []);

    // FCM foreground listener
    useEffect(() => {
        try {
            const messaging = getMessaging(firebaseApp);
            const unsubscribe = onMessage(messaging, (payload) => {
                const message = payload.notification?.body || payload.data?.message || 'New notification';
                addNotification(message);
                showDesktopNotification(message);
            });
            return () => unsubscribe();
        } catch (err) {
            console.error('FCM onMessage error:', err);
        }
    }, []);

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const handleToggleDropdown = () => {
        setShowDropdown((prev) => !prev);
        if (!showDropdown) {
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        }
    };

    const handleClearAll = () => {
        setNotifications([]);
        localStorage.removeItem('user_notifications');
        setShowDropdown(false);
    };

    const sharedNotifProps = {
        notifications,
        unreadCount,
        showDropdown,
        onToggleDropdown: handleToggleDropdown,
        onClearAll: handleClearAll,
        dropdownRef,
    };

    return (
        <div className="db-root">
            {/* ── Sidebar (mode-aware) ── */}
            {sidebarMode === 'superadmin' ? (
                <SuperAdminSidebar
                    counts={{ total: 0, pending: 0, approved: 0, rejected: 0, campaignTotal: 0 }}
                    {...sharedNotifProps}
                />
            ) : sidebarMode === 'admin' ? (
                <AdminSidebar
                    counts={{ total: 0, campaignTotal: 0, pending: 0, approved: 0, rejected: 0 }}
                    {...sharedNotifProps}
                />
            ) : (
                <Sidebar
                    collapsed={collapsed}
                    onToggle={() => setCollapsed((c) => !c)}
                    {...sharedNotifProps}
                />
            )}

            {/* ── Main — no header, just the outlet ── */}
            <div
                className="db-main"
                style={{
                    marginLeft: sidebarMode === 'user' ? sideWidth : undefined,
                    transition: 'margin-left 0.25s cubic-bezier(.4,0,.2,1)',
                }}
            >
                <main className="db-content">
                    <Outlet context={{} as UserOutletContext} />
                </main>
            </div>
        </div>
    );
}