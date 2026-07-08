import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Settings, LogOut,
  Image, Video,
} from 'lucide-react';

const CREATIVE_NAV = [
  {
    g: 'WORKSPACE',
    items: [
      { label: 'Dashboard',              icon: LayoutDashboard, to: '/creative_dashboard'      },
      { label: 'Image Creatives',        icon: Image,           to: '/image_creatives'         },
      { label: 'Video Creatives',        icon: Video,           to: '/video_creatives'         },
      { label: 'Third-Party Creatives',  icon: FileText,        to: '/third_party_creatives'   },
    ],
  },
  {
    g: 'ACCOUNT',
    items: [
      { label: 'Reports', icon: FileText, to: '/creative_reports' },
    ],
  },
];

interface CreativeSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function CreativeSidebar({ collapsed, onToggle }: CreativeSidebarProps) {
  const location  = useLocation();
  const clientName = localStorage.getItem('client_name') ?? '';

  const avatarInitials = clientName ? clientName.charAt(0).toUpperCase() : 'C';
  const displayName    = clientName || 'Creative Team';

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
                CREATIVE PLATFORM
              </div>
            </div>
          </Link>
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
        {CREATIVE_NAV.map(({ g, items }) => (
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
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>CREATIVE TEAM</div>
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