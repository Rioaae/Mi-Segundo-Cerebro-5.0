import React from 'react';
import { Sparkles, Download, Upload, Bell, Sun, Moon, LayoutGrid, ChevronLeft, LogOut } from 'lucide-react';
import { AppNotification } from '../../types';
import { getNavItemMeta } from './navConfig';

interface NavbarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onOpenQuickCapture?: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  notifications: AppNotification[];
  onOpenNotifications: () => void;
  userName: string;
  userAvatar?: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenMobileMenu?: () => void;
  onLogout?: () => void;
}

const PRIMARY_MOBILE_TABS = new Set(['mi_dia', 'personal_dashboard', 'tasks_general', 'ai_assistant', 'mobile_modules']);

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onExportBackup,
  onImportBackup,
  notifications,
  onOpenNotifications,
  userName,
  userAvatar,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onLogout,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const isModulesRoot = activeView === 'mobile_modules';
  const isSubModuleFromLauncher = !PRIMARY_MOBILE_TABS.has(activeView);
  const activeMeta = getNavItemMeta(isModulesRoot ? 'personal_dashboard' : activeView);
  const ActiveIcon = isModulesRoot ? LayoutGrid : activeMeta.icon;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
    }
  };

  return (
    <header className="sticky top-0 z-40 shrink-0 w-full backdrop-blur-2xl bg-white/85 dark:bg-[#070e0a]/90 lg:bg-white/70 lg:dark:bg-[#070e0a]/80 border-b border-slate-200/80 dark:border-white/[0.08] px-3.5 py-2 lg:px-8 lg:py-3 transition-colors duration-200 shadow-sm dark:shadow-none">
      {/* Mobile Native App Top Bar (strictly < lg) */}
      <div className="flex lg:hidden items-center justify-between gap-2 w-full h-9">
        <div className="flex items-center gap-2 min-w-0">
          {onOpenMobileMenu && isSubModuleFromLauncher && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Volver a Módulos"
              className="h-9 pl-1.5 pr-2.5 -ml-1.5 rounded-xl flex items-center gap-0.5 text-purple-600 dark:text-purple-400 font-bold text-xs hover:bg-purple-500/10 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4.5 h-4.5 stroke-[2.5]" />
              <span>Módulos</span>
            </button>
          )}
          {onOpenMobileMenu && !isSubModuleFromLauncher && !isModulesRoot && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Abrir todos los módulos"
              className="w-9 h-9 -ml-1.5 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <LayoutGrid className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </button>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center shrink-0">
              <ActiveIcon
                className={`w-4 h-4 ${
                  isModulesRoot ? 'text-purple-600 dark:text-purple-400' : activeMeta.colorClass
                }`}
              />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white block truncate leading-tight">
                {isModulesRoot ? 'Módulos' : activeMeta.shortLabel || activeMeta.label}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate leading-tight">
                Mi Segundo Cerebro 5.0
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer"
            aria-label="Alternar Modo Claro / Modo Oscuro"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer"
            aria-label="Notificaciones"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 shadow-sm" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('backup_settings')}
            className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden border border-slate-300/70 dark:border-white/15 shrink-0 cursor-pointer"
            title={`${userName} — Editar perfil y foto`}
            aria-label="Editar perfil y foto"
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                {(userName || 'U').charAt(0).toUpperCase()}
              </span>
            )}
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500 hover:bg-slate-200/60 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop Top Bar (lg: and up — 100% preserved) */}
      <div className="hidden lg:flex items-center justify-between gap-8 w-full">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigate('personal_dashboard')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 shadow-md shadow-blue-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-white dark:bg-[#080d14] rounded-[14px] flex items-center justify-center transition-colors">
                <Sparkles className="w-4 h-4 text-blue-500 dark:text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white block">
                Mi Segundo Cerebro <span className="text-blue-600 dark:text-blue-400 font-semibold">5.0</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block tracking-tight font-medium">
                Centro de Hábitos, Introspección & Metas
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Zen Apple Actions & Prominent Theme Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Prominent Apple Liquid Glass Theme Switcher (Claro / Oscuro) */}
          <button
            onClick={onToggleTheme}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl backdrop-blur-xl bg-slate-200/60 dark:bg-white/[0.08] hover:bg-slate-300/60 dark:hover:bg-white/[0.14] border border-slate-300/70 dark:border-white/[0.12] text-slate-800 dark:text-slate-100 transition-all cursor-pointer shadow-xs active:scale-95 group"
            title={theme === 'dark' ? 'Cambiar a Modo Claro (Liquid Glass)' : 'Cambiar a Modo Oscuro (Apple Dark Pro)'}
            aria-label="Alternar Modo Claro / Modo Oscuro"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform" />
                <span className="text-xs font-semibold text-amber-400 hidden sm:inline">Modo Oscuro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600 group-hover:-rotate-12 transition-transform" />
                <span className="text-xs font-semibold text-indigo-700 hidden sm:inline">Modo Claro</span>
              </>
            )}
          </button>

          <div className="h-4 w-px bg-slate-200 dark:bg-white/[0.1] hidden sm:block" />

          {/* Backups & Tools */}
          <div className="flex items-center gap-1">
            <button
              onClick={onExportBackup}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.06] rounded-xl transition-colors cursor-pointer"
              title="Exportar Respaldo JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.06] rounded-xl transition-colors cursor-pointer"
              title="Importar Respaldo JSON"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={onOpenNotifications}
              className="relative p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.06] rounded-xl transition-colors cursor-pointer"
              title="Notificaciones"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 shadow-sm" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-300 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('backup_settings')}
              title="Editar perfil y foto en Configuración"
              className="flex items-center gap-2 px-1.5 py-1 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-7 h-7 rounded-full object-cover border border-slate-300/80 dark:border-white/15 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm shrink-0">
                  {(userName || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden md:inline truncate max-w-[140px]">
                {userName}
              </span>
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-slate-200/60 dark:hover:bg-white/[0.06] rounded-xl transition-colors cursor-pointer"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
