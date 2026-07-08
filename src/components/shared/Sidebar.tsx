import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Megaphone, Plus, Layers,
  FileText, Settings, LogOut, Radio, Bell,
} from 'lucide-react';
import { DollarOutlined } from '@ant-design/icons/es/icons/index';
import type { RefObject } from 'react';

const CAMPAIGN_NAV = [
  {
    g: 'WORKSPACE',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: '/user_dashboard' },
      { label: 'My Campaigns', icon: Megaphone, to: '/user_campaigns' },
      { label: 'Create Campaign', icon: Plus, to: '/campaign_choice' },
      { label: 'My Drafts', icon: Layers, to: '/user_drafts' },
      { label: 'Insertion Orders', icon: FileText, to: '/user_io' },
      { label: 'Invoices', icon: DollarOutlined, to: '/user_invoices' },
    ],
  },
  {
    g: 'MONITOR',
    items: [
      { label: 'Status', icon: Radio, to: '/user_status' },
    ],
  },
  {
    g: 'INSIGHTS',
    items: [
      { label: 'Reports', icon: FileText, to: '/user_reports' },
    ],
  },
];

// ── Notification type ──────────────────────────────────────────────────────
interface Notification {
  id: number;
  message: string;
  time: string;
  read: boolean;
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  notifications?: Notification[];
  unreadCount?: number;
  showDropdown?: boolean;
  onToggleDropdown?: () => void;
  onClearAll?: () => void;
  dropdownRef?: RefObject<HTMLDivElement | null>;
}

export default function Sidebar({
  collapsed,
  onToggle,
  notifications = [],
  unreadCount = 0,
  showDropdown = false,
  onToggleDropdown = () => {},
  onClearAll = () => {},
  dropdownRef,
}: SidebarProps) {
  const location = useLocation();
  const clientName = localStorage.getItem('client_name') ?? '';

  const avatarInitials = clientName ? clientName.charAt(0).toUpperCase() : 'A';
  const displayName = clientName || 'User';

  return (
    <aside style={{
      width: collapsed ? 64 : 240,
      minHeight: '100vh',
      background: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100,
      transition: 'width 0.25s cubic-bezier(.4,0,.2,1)',
      overflow: 'hidden',
    }}>

      {/* ── Header ── */}
      <div style={{
        height: 64, display: 'flex', alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: collapsed ? '0 14px' : '0 16px',
        borderBottom: '1px solid var(--border)', flexShrink: 0,
      }}>
        {!collapsed && (
          <>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: 12, fontWeight: 800, flexShrink: 0,
              }}>{avatarInitials}</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
                  {displayName}
                </div>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em' }}>
                  CAMPAIGN PLATFORM
                </div>
              </div>
            </Link>

            {/* ── Bell Icon ── */}
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <div
                className="db-icon-btn"
                title="Notifications"
                onClick={onToggleDropdown}
                style={{ width: 30, height: 30 }}
              >
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: -3, right: -3,
                    width: 14, height: 14,
                    background: 'var(--red)', borderRadius: '50%',
                    fontSize: 8, fontWeight: 700,
                    color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '2px solid var(--bg-sidebar)',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>

              {/* ── Dropdown Panel ── */}
              {showDropdown && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: -8,
                  width: 300,
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
                  zIndex: 999,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px', borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                      Notifications
                    </span>
                    {notifications.length > 0 && (
                      <span
                        onClick={onClearAll}
                        style={{ fontSize: 11, color: 'var(--blue)', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Clear all
                      </span>
                    )}
                  </div>

                  <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                        <Bell size={20} style={{ marginBottom: 8, opacity: 0.4 }} />
                        <div>No notifications yet</div>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          style={{
                            display: 'flex', alignItems: 'flex-start', gap: 10,
                            padding: '12px 16px', borderBottom: '1px solid var(--border)',
                            background: n.read ? 'var(--bg-card)' : 'var(--blue-bg)',
                          }}
                        >
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{
                              margin: 0, fontSize: 12, color: 'var(--text-primary)',
                              fontWeight: n.read ? 400 : 600, lineHeight: 1.4,
                            }}>
                              {n.message}
                            </p>
                            <p style={{ margin: '3px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>
                              {n.time}
                            </p>
                          </div>
                          {!n.read && (
                            <div style={{
                              width: 7, height: 7, borderRadius: '50%',
                              background: 'var(--blue)', flexShrink: 0, marginTop: 4,
                            }} />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {collapsed && (
          <div style={{
            width: 34, height: 34, borderRadius: 9, background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 900, color: '#fff',
          }}>{avatarInitials}</div>
        )}

        <button
          onClick={onToggle}
          style={{
            position: collapsed ? 'absolute' : 'relative',
            right: collapsed ? 8 : 'auto', top: collapsed ? 20 : 'auto',
            width: 26, height: 26, borderRadius: 6,
            border: '1px solid var(--border)',
            background: 'var(--bg-input)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, color: 'var(--text-secondary)', flexShrink: 0,
          }}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 8px' }}>
        {CAMPAIGN_NAV.map(({ g, items }) => (
          <div key={g} style={{ marginBottom: 2 }}>
            {!collapsed && (
              <div style={{
                fontSize: 9, fontWeight: 700,
                color: 'var(--text-muted)',
                letterSpacing: '0.12em',
                padding: '10px 10px 4px',
                textTransform: 'uppercase',
              }}>{g}</div>
            )}
            {items.map(({ label, icon: Icon, to }) => {
              const active = location.pathname === to;
              return (
                <Link key={to} to={to} style={{ textDecoration: 'none' }}>
                  <div style={{
                    display: 'flex', alignItems: 'center',
                    gap: collapsed ? 0 : 10,
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    padding: collapsed ? '10px' : '8px 10px',
                    borderRadius: 8, cursor: 'pointer',
                    fontSize: 13, fontWeight: active ? 600 : 400,
                    marginBottom: 1,
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    background: active ? 'var(--accent-light)' : 'transparent',
                    borderLeft: active ? '3px solid var(--text-primary)' : '3px solid transparent',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s',
                  }}>
                    <Icon size={15} style={{ flexShrink: 0, opacity: active ? 1 : 0.7 }} />
                    {!collapsed && <span>{label}</span>}
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div style={{
        borderTop: '1px solid var(--border)',
        padding: collapsed ? '10px 8px' : '10px',
        flexShrink: 0,
      }}>
        {!collapsed && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px', borderRadius: 10,
            background: 'var(--bg-input)', marginBottom: 6,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 12, fontWeight: 800, flexShrink: 0,
            }}>{avatarInitials}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{displayName}</div>
            </div>
          </div>
        )}

        <Link to="/portal_settings" style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: collapsed ? '9px' : '7px 10px', borderRadius: 8,
            color: 'var(--text-muted)', fontSize: 12, fontWeight: 500,
            cursor: 'pointer', marginBottom: 3,
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}>
            <Settings size={14} />{!collapsed && 'Settings'}
          </div>
        </Link>

        <Link to="/login" style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: collapsed ? '9px' : '7px 10px', borderRadius: 8,
            color: 'var(--red)', fontSize: 12, fontWeight: 600,
            cursor: 'pointer',
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}>
            <LogOut size={14} />{!collapsed && 'Sign Out'}
          </div>
        </Link>
      </div>
    </aside>
  );
}