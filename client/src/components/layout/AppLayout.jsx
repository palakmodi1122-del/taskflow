import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';
import { Avatar, RoleBadge, ThemeToggle } from '../ui';
import { CheckSquareIcon, DashboardIcon, FolderIcon, LogoMark, LogoutIcon, MenuIcon, UserIcon, UsersIcon } from '../ui/icons';

const NAV = [
  { to: '/dashboard', label: 'Overview', Icon: DashboardIcon },
  { to: '/projects', label: 'Projects', Icon: FolderIcon },
  { to: '/my-tasks', label: 'My Tasks', Icon: CheckSquareIcon },
  { to: '/team', label: 'Team', Icon: UsersIcon, managerOnly: true },
];

export default function AppLayout() {
  const { user, isManager, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setNavOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Close the account menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Personal notifications pushed over Socket.IO.
  useRealtime(['task:assigned'], (p) => toast.info(`You were assigned: ${p.title}`));

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const links = NAV.filter((n) => !n.managerOnly || isManager);

  return (
    <div className={`shell ${navOpen ? 'nav-open' : ''}`}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="masthead">
        <div className="masthead-inner">
          <button type="button" className="icon-btn menu-btn" aria-label="Toggle navigation" aria-expanded={navOpen} onClick={() => setNavOpen((o) => !o)}>
            <MenuIcon size={20} />
          </button>

          <NavLink to="/dashboard" className="wordmark">
            <LogoMark size={28} />
            <span>TaskFlow</span>
          </NavLink>

          <nav className="topnav" aria-label="Main navigation">
            {links.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `topnav-link ${isActive ? 'active' : ''}`}>
                <n.Icon size={16} />
                <span>{n.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="masthead-tools">
            <ThemeToggle />
            <div className="account" ref={menuRef}>
              <button
                type="button"
                className="account-btn"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
              >
                <Avatar user={user} size={30} />
                <span className="account-name">{user?.name?.split(' ')[0]}</span>
                <span className="caret" aria-hidden="true" />
              </button>
              {menuOpen && (
                <div className="account-menu" role="menu">
                  <div className="account-head">
                    <Avatar user={user} size={38} />
                    <div className="account-head-text">
                      <strong>{user?.name}</strong>
                      <span className="muted small">{user?.email}</span>
                      <RoleBadge role={user?.role} />
                    </div>
                  </div>
                  <NavLink to="/profile" className="account-item" role="menuitem">
                    <UserIcon size={16} /> Profile
                  </NavLink>
                  <button type="button" className="account-item account-item-danger" role="menuitem" onClick={handleLogout}>
                    <LogoutIcon size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        <nav className="drawer" aria-label="Mobile navigation">
          {[...links, { to: '/profile', label: 'Profile', Icon: UserIcon }].map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
              <n.Icon size={18} />
              <span>{n.label}</span>
            </NavLink>
          ))}
          <button type="button" className="drawer-link drawer-logout" onClick={handleLogout}>
            <LogoutIcon size={18} />
            <span>Log out</span>
          </button>
        </nav>
      </header>

      <main id="main" className="content">
        <Outlet />
      </main>
    </div>
  );
}
