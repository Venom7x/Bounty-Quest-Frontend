import { ChevronLeft, ChevronRight, LogOut, Shield, X } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { SIDEBAR_NAV_ITEMS } from '../../constants/navigation';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

function SidebarContent({ collapsed, onNavigate, onCloseMobile }) {
  const { user, logout } = useAuthStore();
  const { toggleSidebar } = useUiStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col border-r border-white/10 bg-[#111528]/90 backdrop-blur-xl">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-purple to-brand-cyan shadow-glowPurple">
            <Shield className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <span className="truncate font-display text-lg font-bold tracking-tight text-white">
              Bounty<span className="text-brand-cyan">Quest</span>
            </span>
          )}
        </div>

        {onCloseMobile ? (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-txt-secondary hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={toggleSidebar}
            className="hidden rounded-lg p-1.5 text-txt-secondary transition hover:bg-white/10 hover:text-white lg:inline-flex"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Mini Player Badge */}
      {user && !collapsed && (
        <div className="mx-3 mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="flex items-center gap-2.5">
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="h-9 w-9 rounded-full border border-brand-purple/50 bg-[#090B16]"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-txt-primary">{user.username}</p>
              <p className="text-xs text-brand-cyan">
                LVL {user.currentLevel} · {user.rankName}
              </p>
            </div>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${user.levelProgressPercent || 0}%` }}
              className="h-full rounded-full bg-gradient-to-r from-brand-purple to-brand-cyan"
            />
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
        {SIDEBAR_NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/' || path === '/quests'}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'border border-brand-purple/40 bg-brand-purple/15 text-white shadow-glowPurple'
                  : 'text-txt-secondary hover:bg-white/[0.06] hover:text-txt-primary'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-status-danger transition hover:bg-status-danger/10 ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen } = useUiStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-300 lg:block ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent collapsed={sidebarCollapsed} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="relative z-10 h-full w-64">
            <SidebarContent
              collapsed={false}
              onNavigate={() => setMobileMenuOpen(false)}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}