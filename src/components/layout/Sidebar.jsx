
import { NavLink } from 'react-router-dom';

const navigationGroups = [
  {
    title: 'WORKSPACE',
    links: [
      {
        name: 'Dashboard',
        path: '/dashboard',
        icon: '▦',
      },
      {
        name: 'My Roadmaps',
        path: '/roadmaps',
        icon: '▤',
      },
      {
        name: 'Study Planner',
        path: '/planner',
        icon: '▣',
      },
      {
        name: 'Revisions',
        path: '/revisions',
        icon: '↻',
      },
    ],
  },
  {
    title: 'ACCOUNT',
    links: [
      {
        name: 'My Profile',
        path: '/profile',
        icon: '○',
      },
      {
        name: 'Settings',
        path: '/settings',
        icon: '⚙',
      },
    ],
  },
];

export function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 flex-col overflow-hidden border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar heading */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              S
            </span>

            <span className="text-lg font-bold text-slate-900">
              StudyPlanner
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Scrollable navigation */}
        <nav className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-3 py-6">
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.links.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center text-base"
                    >
                      {link.icon}
                    </span>

                    {link.name}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Fixed sidebar footer */}
        <div className="shrink-0 border-t border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-400">StudyPlanner</p>

          <p className="mt-1 text-xs text-slate-500">
            Organize. Learn. Grow.
          </p>
        </div>
      </aside>
    </>
  );
}
