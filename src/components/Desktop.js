"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import {
  AppWindow,
  ArrowDownAZ,
  CalendarClock,
  Code,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  Eye,
  FolderGit2,
  FolderOpen,
  Maximize2,
  Minimize2,
  Minus,
  RefreshCw,
  X,
  XSquare,
} from 'lucide-react';
import BootScreenAnim from '@/components/Screens/BootScreen';
import LoginScreenAnim from '@/components/Screens/LoginScreen';
import { ShutdownScreen, RestartScreen, SleepScreen, OffScreen } from '@/components/Screens/PowerScreens';
import BottomBar from '@/components/BottomBar';
import TopBar from '@/components/TopBar';
import Browser from '@/components/TotallyRealBrowser';
import ContextMenu from '@/components/ContextMenu';
import { clearContentCache } from '@/components/MdxComponent';
import '../styles/removescroll.css';

const subscribeNever = () => () => { };

const REPO_URL = 'https://github.com/rosaguta/portfolio';
const CV_URL = '/CV Rose van Leeuwen.pdf';
const PREFS_KEY = 'roseos:desktop-prefs';
const DEFAULT_PREFS = { sort: 'default', iconSize: 'md', showIcons: true, introAnimation: true };

const ICON_SIZES = {
  sm: { tile: 'w-24', img: 'h-14 w-14', text: 'text-sm' },
  md: { tile: 'w-28', img: 'h-20 w-20', text: 'text-md' },
  lg: { tile: 'w-30', img: 'h-26 w-26', text: 'text-lg' },
};

function loadPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? DEFAULT_PREFS) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(prefs) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Storage can be unavailable (private mode); preferences then last for this visit only.
  }
}

export default function Desktop({ posts }) {
  const router = useRouter();
  const isClient = useSyncExternalStore(subscribeNever, () => true, () => false);
  const [screen, setScreen] = useState(() => (loadPrefs().introAnimation ? 'boot' : 'desktop')); // boot | login | desktop | off
  const [powerAction, setPowerAction] = useState(null); // sleep | restart | shutdown

  // Window state
  const [tabs, setTabs] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const windowX = useMotionValue(0);
  const windowY = useMotionValue(0);
  const boundsRef = useRef(null);

  // Desktop state
  // The desktop only renders after the boot animation, so reading storage here cannot cause a hydration mismatch.
  const [prefs, setPrefs] = useState(() => (loadPrefs()));
  const [menu, setMenu] = useState(null);
  const [toast, setToast] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const isWindowOpen = tabs.length > 0;

  // Every desktop app is a PocketBase post; its slug doubles as the tab key and deep link.
  const apps = useMemo(() => posts.map((post) => ({ ...post, key: post.slug })), [posts]);

  const sortedApps = useMemo(() => {
    const list = [...apps];
    if (prefs.sort === 'name') list.sort((a, b) => a.label.localeCompare(b.label));
    if (prefs.sort === 'date') list.sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    return list;
  }, [apps, prefs.sort]);


  const updatePrefs = (patch) =>
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrefs(next);
      return next;
    });

  const showToast = useCallback((message) => {
    setToast({ message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(timeout);
  }, [toast]);

  const closeMenu = useCallback(() => setMenu(null), []);

  // ---- Window actions -------------------------------------------------------

  const resetWindowPosition = useCallback(() => {
    animate(windowX, 0, { duration: 0.2 });
    animate(windowY, 0, { duration: 0.2 });
  }, [windowX, windowY]);

  const openApp = useCallback(
    (app) => {
      setIsMinimized(false);
      const existing = tabs.findIndex((tab) => tab.key === app.key);
      if (existing !== -1) {
        setActiveIndex(existing);
        return;
      }
      setTabs([...tabs, app]);
      setActiveIndex(tabs.length);
    },
    [tabs]
  );

  const closeTab = (index) => {
    const next = tabs.filter((_, i) => i !== index);
    setTabs(next);
    setActiveIndex((current) => {
      if (index < current) return current - 1;
      return Math.max(0, Math.min(current, next.length - 1));
    });
  };

  const closeOtherTabs = (index) => {
    setTabs([tabs[index]]);
    setActiveIndex(0);
  };

  const closeWindow = useCallback(() => {
    setTabs([]);
    setActiveIndex(0);
    setIsMinimized(false);
    windowX.set(0);
    windowY.set(0);
  }, [windowX, windowY]);

  const toggleMaximize = () => {
    if (!isMaximized) resetWindowPosition();
    setIsMaximized((value) => !value);
  };

  const toggleMinimize = () => setIsMinimized((value) => !value);

  // ---- Deep links (#slug) ---------------------------------------------------

  const activeTab = isWindowOpen ? tabs[activeIndex] : null;

  useEffect(() => {
    if (screen !== 'desktop') return;
    const url = `${window.location.pathname}${window.location.search}${activeTab ? `#${activeTab.key}` : ''}`;
    window.history.replaceState(null, '', url);
  }, [activeTab, screen]);

  const pendingDeepLink = useRef(null);
  useEffect(() => {
    pendingDeepLink.current = decodeURIComponent(window.location.hash.slice(1));
  }, []);

  useEffect(() => {
    if (screen !== 'desktop' || !pendingDeepLink.current) return;
    const app = apps.find((a) => a.key === pendingDeepLink.current);
    pendingDeepLink.current = null;
    if (app) openApp(app);
  }, [screen, apps, openApp]);

  const copyLink = async (app) => {
    const link = `${window.location.origin}${window.location.pathname}#${app.key}`;
    try {
      await navigator.clipboard.writeText(link);
      showToast('Link copied to clipboard');
    } catch {
      showToast('Could not copy the link');
    }
  };

  const openExternal = (url) => window.open(url, '_blank', 'noopener,noreferrer');

  // ---- Power options --------------------------------------------------------

  const finishPowerAction = (nextScreen) => {
    closeWindow();
    setIsMaximized(false);
    setPowerAction(null);
    setScreen(nextScreen);
  };

  // ---- Context menus --------------------------------------------------------

  const openMenu = (event, items) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu({ x: event.clientX, y: event.clientY, items });
  };

  const onDesktopContextMenu = (event) =>
    openMenu(event, [
      {
        label: 'Refresh',
        icon: RefreshCw,
        onSelect: () => {
          clearContentCache();
          setRefreshKey((key) => key + 1);
          router.refresh();
        },
      },
      { separator: true },
      { heading: 'Sort icons by' },
      { label: 'Default', icon: AppWindow, checked: prefs.sort === 'default', onSelect: () => updatePrefs({ sort: 'default' }) },
      { label: 'Name', icon: ArrowDownAZ, checked: prefs.sort === 'name', onSelect: () => updatePrefs({ sort: 'name' }) },
      { label: 'Newest first', icon: CalendarClock, checked: prefs.sort === 'date', onSelect: () => updatePrefs({ sort: 'date' }) },
      { separator: true },
      { heading: 'Icon size' },
      { label: 'Small', checked: prefs.iconSize === 'sm', onSelect: () => updatePrefs({ iconSize: 'sm' }) },
      { label: 'Medium', checked: prefs.iconSize === 'md', onSelect: () => updatePrefs({ iconSize: 'md' }) },
      { label: 'Large', checked: prefs.iconSize === 'lg', onSelect: () => updatePrefs({ iconSize: 'lg' }) },
      { label: 'Show desktop icons', icon: Eye, checked: prefs.showIcons, onSelect: () => updatePrefs({ showIcons: !prefs.showIcons }) },
      { separator: true },
      { label: 'Download CV', icon: Download, onSelect: () => openExternal(CV_URL) },
      { label: 'View source on GitHub', icon: Code, onSelect: () => openExternal(REPO_URL) },
      { separator: true },
      { label: 'Close all windows', icon: XSquare, disabled: !isWindowOpen, onSelect: closeWindow },
    ]);

  const onIconContextMenu = (event, app) =>
    openMenu(event, [
      { heading: app.title },
      { label: 'Open', icon: FolderOpen, onSelect: () => openApp(app) },
      { label: 'Copy link', icon: Copy, onSelect: () => copyLink(app) },
      ...(app.github ? [{ label: 'View on GitHub', icon: FolderGit2, onSelect: () => openExternal(app.github) }] : []),
    ]);

  const onTabContextMenu = (event, index) => {
    const tab = tabs[index];
    openMenu(event, [
      { heading: tab.title },
      { label: 'Close tab', icon: X, onSelect: () => closeTab(index) },
      { label: 'Close other tabs', icon: XSquare, disabled: tabs.length < 2, onSelect: () => closeOtherTabs(index) },
      { label: 'Copy link', icon: Copy, onSelect: () => copyLink(tab) },
      ...(tab.github ? [{ label: 'View on GitHub', icon: FolderGit2, onSelect: () => openExternal(tab.github) }] : []),
    ]);
  };

  const onTitleBarContextMenu = (event) =>
    openMenu(event, [
      { label: 'Minimize', icon: Minus, onSelect: toggleMinimize },
      isMaximized
        ? { label: 'Restore', icon: Minimize2, onSelect: toggleMaximize }
        : { label: 'Maximize', icon: Maximize2, onSelect: toggleMaximize },
      { label: 'Center window', icon: Crosshair, disabled: isMaximized, onSelect: resetWindowPosition },
      ...(activeTab ? [{ label: 'Open in new browser tab', icon: ExternalLink, onSelect: () => openExternal(`#${activeTab.key}`) }] : []),
      { separator: true },
      { label: 'Close window', icon: X, onSelect: closeWindow },
    ]);

  const iconSize = ICON_SIZES[prefs.iconSize] ?? ICON_SIZES.md;

  return (
    <div className="h-screen w-screen overflow-hidden static">
      {!isClient ? null : (
        <>
          {screen === 'boot' && <BootScreenAnim onComplete={() => setScreen('login')} />}
          {screen === 'login' && <LoginScreenAnim onComplete={() => setScreen('desktop')} />}

          {screen === 'desktop' && (
            <div className="bg-[url('/Rosey-stars.png')] bg-cover bg-center h-screen">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="relative h-screen"
              >
                {/* Desktop icons */}
                <div
                  className="absolute inset-x-0 top-10 bottom-0 md:top-0 md:bottom-14 z-10 p-4 md:p-6 flex flex-col flex-wrap content-start gap-3 select-none"
                  onContextMenu={onDesktopContextMenu}
                >
                  {prefs.showIcons &&
                    sortedApps.map((app, index) => (
                      <motion.button
                        key={`${app.key}-${refreshKey}`}
                        type="button"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03, duration: 0.2 }}
                        className={`${iconSize.tile} flex flex-col items-center text-center rounded-lg p-1.5 hover:bg-white/10 focus-visible:bg-white/15 outline-none transition-colors`}
                        onClick={() => openApp(app)}
                        onContextMenu={(event) => onIconContextMenu(event, app)}
                      >
                        <img src={app.icon} alt="" draggable={false} className={`${iconSize.img} object-contain drop-shadow-lg`} />
                        <span className={`mt-1.5 ${iconSize.text} wrap-break-words leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]`}>
                          {app.label}
                        </span>
                      </motion.button>
                    ))}
                </div>

                {/* Window layer: also the area the window can be dragged around in */}
                <AnimatePresence>
                  {isWindowOpen && !isMinimized && (
                    <motion.div
                      ref={boundsRef}
                      initial={{ opacity: 0, scale: 0.4, y: '30%' }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.4, y: '30%' }}
                      transition={{ duration: 0.2 }}
                      style={{ transformOrigin: '5% 100%' }}
                      className="absolute inset-x-0 top-10 bottom-0 md:top-0 md:bottom-14 z-20 pointer-events-none"
                      onContextMenu={(event) => {
                        if (event.target.closest('[data-titlebar]')) onTitleBarContextMenu(event);
                      }}
                    >
                      <Browser
                        tabs={tabs}
                        activeIndex={activeIndex}
                        onSelectTab={setActiveIndex}
                        onCloseTab={closeTab}
                        onTabContextMenu={onTabContextMenu}
                        handleCloseClick={closeWindow}
                        handleMinimizeClick={toggleMinimize}
                        handleSizeClick={toggleMaximize}
                        isMaximized={isMaximized}
                        position={{ x: windowX, y: windowY }}
                        boundsRef={boundsRef}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="md:hidden block">
                  <TopBar BrowserActive={isWindowOpen} handleBrowserVisibility={toggleMinimize} />
                </div>

                <div className="md:block hidden">
                  <BottomBar
                    BrowserActive={isWindowOpen}
                    BrowserMinimized={isMinimized}
                    handleBrowserVisibility={toggleMinimize}
                    onPowerAction={setPowerAction}
                    introAnimation={prefs.introAnimation}
                    onToggleIntroAnimation={() => updatePrefs({ introAnimation: !prefs.introAnimation })}
                  />
                </div>

                <AnimatePresence>
                  {menu && <ContextMenu key={`${menu.x},${menu.y}`} x={menu.x} y={menu.y} items={menu.items} onClose={closeMenu} />}
                </AnimatePresence>

                <div className="fixed inset-x-0 bottom-6 md:bottom-20 z-50 flex justify-center pointer-events-none">
                  <AnimatePresence>
                    {toast && (
                      <motion.div
                        key={toast.id}
                        role="status"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="rounded-full bg-neutral-900/90 border border-white/10 px-4 py-2 text-sm shadow-lg"
                      >
                        {toast.message}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </motion.div>
            </div>
          )}

          {powerAction === 'sleep' && <SleepScreen onWake={() => setPowerAction(null)} />}

          {powerAction === 'restart' && <RestartScreen onComplete={() => finishPowerAction('boot')} />}

          {powerAction === 'shutdown' && <ShutdownScreen onComplete={() => finishPowerAction('off')} />}

          {screen === 'off' && <OffScreen onPowerOn={() => setScreen('boot')} />}
        </>
      )}
    </div>
  );
}
