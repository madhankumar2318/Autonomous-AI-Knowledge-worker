"use client";
import {
  Brain,
  FolderOpen,
  LogOut,
  Search,
  TrendingUp,
  Zap,
  Bell,
  Settings,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import React, { useEffect, useState, useCallback } from "react";
import ChatAssistant from "./components/ChatAssistant";
import FileUpload from "./components/FileUpload";
import LoginForm from "./components/LoginForm";
import NewsSection from "./components/NewsSection";
import SearchSection from "./components/SearchSection";
import StockSection from "./components/StockSection";
import { ToastContainer } from "./components/Toast";
import UserProfile from "./components/UserProfile";
import CmdKPalette from "./components/CmdKPalette";
import NotificationDropdown, {
  NotificationItem,
} from "./components/NotificationDropdown";
import { API_BASE_URL } from "./config";

const NewspaperIconCustom = ({
  size = 24,
  ...props
}: React.SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    width={size}
    height={size}
    {...props}
  >
    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
    <path d="M18 14h-8" />
    <path d="M15 18h-5" />
    <path d="M10 6h8v4h-8V6Z" />
  </svg>
);

const NAV_TABS = [
  {
    id: "news",
    label: "Live News",
    shortLabel: "News",
    icon: NewspaperIconCustom,
    accent: "var(--accent-primary, #22d3ee)",
    accentRgb: "16,185,129",
    description: "Real-time headlines",
    badge: "LIVE",
  },
  {
    id: "stocks",
    label: "Stock Market",
    shortLabel: "Stocks",
    icon: TrendingUp,
    accent: "#10b981",
    accentRgb: "16,185,129",
    description: "Live market data",
    badge: null,
  },
  {
    id: "files",
    label: "File Workspace",
    shortLabel: "Files",
    icon: FolderOpen,
    accent: "#f59e0b",
    accentRgb: "245,158,11",
    description: "Manage documents",
    badge: null,
  },
  {
    id: "search",
    label: "Global Search",
    shortLabel: "Search",
    icon: Search,
    accent: "#3b82f6",
    accentRgb: "59,130,246",
    description: "Search everything",
    badge: null,
  },
  {
    id: "settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: Settings,
    accent: "#94a3b8",
    accentRgb: "148,163,184",
    description: "Profile & Preferences",
    badge: null,
  },
];

export default function Home_Page() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    if (typeof window !== "undefined") {
      return !!(
        localStorage.getItem("ak_token") || localStorage.getItem("ak_session")
      );
    }
    return false;
  });
  const [loggedInUser, setLoggedInUser] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("ak_session") || "";
    }
    return "";
  });
  const [showProfile, setShowProfile] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [isCmdKOpen, setIsCmdKOpen] = useState(false);
  const [userAvatar, setUserAvatar] = useState<string>("");
  const [userDisplayName, setUserDisplayName] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("ak_display_name") || "";
    }
    return "";
  });

  useEffect(() => {
    const syncUserProfile = () => {
      const activeUser = loggedInUser || (typeof window !== "undefined" ? localStorage.getItem("ak_session") : null);
      if (!activeUser || typeof window === "undefined") return;
      const token = localStorage.getItem("ak_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const sid = localStorage.getItem("ak_session_id");
      if (sid) headers["X-Session-Id"] = sid;
      const ua = navigator.userAgent;
      const isMob = /iPhone|Android.*Mobile|Mobile/i.test(ua);
      const isTab = /iPad|tablet/i.test(ua);
      headers["X-Device-Type"] = isMob ? "Mobile" : isTab ? "Tablet" : "Desktop";

      fetch(`${API_BASE_URL}/auth/profile`, { headers, credentials: "include" })
        .then((r) => {
          if (r.status === 401) {
            localStorage.removeItem("ak_session");
            localStorage.removeItem("ak_token");
            localStorage.removeItem("ak_session_id");
            setIsLoggedIn(false);
            setLoggedInUser("");
            return null;
          }
          return r.ok ? r.json() : null;
        })
        .then((data) => {
          if (!data) return;
          if (data?.name) {
            setUserDisplayName(data.name);
            localStorage.setItem("ak_display_name", data.name);
          }
          if (data?.avatar !== undefined) {
            setUserAvatar(data.avatar);
            localStorage.setItem(`ak_avatar_${activeUser}`, data.avatar);
            localStorage.setItem(`ak_avatar_${activeUser.toLowerCase()}`, data.avatar);
          }
          if (data?.defaultStartingTab) {
            localStorage.setItem("ak_default_starting_tab", data.defaultStartingTab);
            localStorage.setItem(`ak_default_starting_tab_${activeUser}`, data.defaultStartingTab);
            localStorage.setItem(`ak_default_starting_tab_${activeUser.toLowerCase()}`, data.defaultStartingTab);
            if (!sessionStorage.getItem("ak_session_navigated")) {
              setActiveTab(data.defaultStartingTab);
              localStorage.setItem("ak_active_tab", data.defaultStartingTab);
            }
          }
          if (data?.soundEffects !== undefined) {
            localStorage.setItem("ak_sound_effects", String(data.soundEffects));
          }
        })
        .catch(() => {});
    };

    let backgroundSyncTimer: any = null;

    const handleVisibilityOrFocus = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        syncUserProfile();
      }
    };

    if (loggedInUser && typeof window !== "undefined") {
      const saved = localStorage.getItem(`ak_avatar_${loggedInUser}`);
      if (saved) setUserAvatar(saved);

      const savedName = localStorage.getItem("ak_display_name");
      if (savedName) setUserDisplayName(savedName);

      syncUserProfile();

      window.addEventListener("visibilitychange", handleVisibilityOrFocus);
      window.addEventListener("focus", handleVisibilityOrFocus);

      backgroundSyncTimer = setInterval(() => {
        if (typeof document !== "undefined" && document.visibilityState === "visible") {
          syncUserProfile();
        }
      }, 25000);
    } else {
      setUserAvatar("");
      setUserDisplayName("");
    }
    const handleAvatarUpdated = (e: any) => {
      setUserAvatar(e.detail?.avatar || "");
    };
    const handleProfileUpdated = (e: any) => {
      if (e.detail?.name) {
        setUserDisplayName(e.detail.name);
        localStorage.setItem("ak_display_name", e.detail.name);
      }
    };
    const handleAccentEvent = (e: any) => {
      const color = e.detail?.color;
      if (color) {
        document.documentElement.style.setProperty("--accent-primary", color);
      }
    };

    if (typeof window !== "undefined") {
      const savedAccent = localStorage.getItem("ak_accent") || "cyan";
      const savedCustomHex = localStorage.getItem("ak_accent_custom_hex") || "#22d3ee";
      const hexMap: Record<string, string> = {
        cyan: "#22d3ee",
        purple: "#a855f7",
        emerald: "#10b981",
        amber: "#f59e0b",
        rose: "#f43f5e",
      };
      const activeColor = savedAccent === "custom" ? savedCustomHex : (hexMap[savedAccent] || "#22d3ee");
      document.documentElement.style.setProperty("--accent-primary", activeColor);
    }

    window.addEventListener("ak-avatar-updated", handleAvatarUpdated);
    window.addEventListener("ak-profile-updated", handleProfileUpdated);
    window.addEventListener("ak-accent-changed", handleAccentEvent);
    return () => {
      window.removeEventListener("ak-avatar-updated", handleAvatarUpdated);
      window.removeEventListener("ak-profile-updated", handleProfileUpdated);
      window.removeEventListener("ak-accent-changed", handleAccentEvent);
      window.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      clearInterval(backgroundSyncTimer);
    };
  }, [loggedInUser]);



  // Live activity notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "welcome",
      type: "info",
      title: "Welcome Back!",
      message:
        "Press Ctrl+K to toggle the command palette, or select any tab to begin.",
      timestamp: new Date(),
      read: false,
    },
  ]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const addNotification = useCallback(
    (
      title: string,
      message: string,
      type: "info" | "success" | "warning" = "info",
    ) => {
      const item: NotificationItem = {
        id: String(Math.random() + Date.now()),
        type,
        title,
        message,
        timestamp: new Date(),
        read: false,
      };
      setNotifications((prev) => [item, ...prev]);
    },
    [],
  );

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Intercept system notifications
  useEffect(() => {
    const handleAddNotif = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        addNotification(
          customEvent.detail.title || "Notification",
          customEvent.detail.message || "",
          customEvent.detail.type || "info",
        );
      }
    };
    window.addEventListener("ak-add-notification", handleAddNotif);
    return () =>
      window.removeEventListener("ak-add-notification", handleAddNotif);
  }, [addNotification]);

  // Intercept themes/models changes to display notifications
  useEffect(() => {
    const handleThemeNotif = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        addNotification(
          "Theme Updated",
          `Workspace theme changed to "${customEvent.detail.toUpperCase()}".`,
          "info",
        );
      }
    };
    const handleModelNotif = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        addNotification(
          "AI Model Swapped",
          `Active chatbot reasoning model updated to "${customEvent.detail}".`,
          "info",
        );
      }
    };
    window.addEventListener("ak-theme-changed", handleThemeNotif);
    window.addEventListener("ak-model-changed", handleModelNotif);
    return () => {
      window.removeEventListener("ak-theme-changed", handleThemeNotif);
      window.removeEventListener("ak-model-changed", handleModelNotif);
    };
  }, [addNotification]);

  // Toggle Command Palette with Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCmdKOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("ak_session");
      const userDefault = savedUser ? localStorage.getItem(`ak_default_starting_tab_${savedUser}`) : null;
      const globalDefault = localStorage.getItem("ak_default_starting_tab");
      return userDefault || globalDefault || "news";
    }
    return "news";
  });
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [globalSearchTrigger, setGlobalSearchTrigger] = useState("");
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Intercept global fetch to attach Authorization header and catch 401s
    if (typeof window === "undefined" || !window.fetch) return;

    const originalFetch = window.fetch.bind(window);
    const customFetch = async (...args: Parameters<typeof fetch>) => {
      let [resource, config] = args;
      const urlStr =
        typeof resource === "string"
          ? resource
          : resource instanceof Request
            ? resource.url
            : "";

      // Auto-attach Bearer token to API requests if available
      const token =
        typeof window !== "undefined" ? localStorage.getItem("ak_token") : null;
      if (token && urlStr.startsWith(API_BASE_URL)) {
        config = config || {};
        const headers = new Headers(
          config.headers ||
            (resource instanceof Request ? resource.headers : {}),
        );
        if (!headers.has("Authorization")) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        config.headers = headers;
        config.credentials = config.credentials || "include";
      }

      let response = await originalFetch(resource, config);
      if (response.status === 401) {
        if (
          !urlStr.includes("/auth/verify") &&
          !urlStr.includes("/auth/login") &&
          !urlStr.includes("/auth/logout") &&
          !urlStr.includes("/auth/refresh")
        ) {
          try {
            // Attempt silent token refresh
            const refreshRes = await originalFetch(
              `${API_BASE_URL}/auth/refresh`,
              {
                method: "POST",
                credentials: "include",
              },
            );
            if (refreshRes.ok) {
              const refreshData = await refreshRes.json();
              const newAccess =
                refreshData?.accessToken || refreshData?.access_token;
              const newRefresh =
                refreshData?.refreshToken || refreshData?.refresh_token;
              if (newAccess) {
                localStorage.setItem("ak_token", newAccess);
              }
              if (newRefresh) {
                localStorage.setItem("ak_refresh_token", newRefresh);
              }
              // Retry original request
              response = await originalFetch(resource, config);
            } else if (refreshRes.status === 401) {
              localStorage.removeItem("ak_token");
              localStorage.removeItem("ak_refresh_token");
            }
          } catch (_err) {
            // Silent catch to prevent reload loops
          }
        }
      }
      return response;
    };

    try {
      Object.defineProperty(window, "fetch", {
        value: customFetch,
        writable: true,
        configurable: true,
      });
    } catch (_defErr) {
      try {
        window.fetch = customFetch;
      } catch (_assignErr) {
        console.warn("Could not patch window.fetch:", _assignErr);
      }
    }

    return () => {
      try {
        Object.defineProperty(window, "fetch", {
          value: originalFetch,
          writable: true,
          configurable: true,
        });
      } catch (_restoreErr) {
        try {
          window.fetch = originalFetch;
        } catch {
          // ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    const rawTheme = localStorage.getItem("ak_theme");
    const savedTheme = !rawTheme || rawTheme === "light" ? "dark" : rawTheme;
    if (rawTheme === "light") {
      localStorage.setItem("ak_theme", "dark");
    }
    const savedAccent = localStorage.getItem("ak_accent") || "cyan";
    const accentColors: Record<string, string> = {
      cyan: "#22d3ee",
      purple: "#a855f7",
      emerald: "#10b981",
      amber: "#f59e0b",
      rose: "#f43f5e",
    };
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (accentColors[savedAccent]) {
      document.documentElement.style.setProperty(
        "--accent-primary",
        accentColors[savedAccent],
      );
    }

    const token = localStorage.getItem("ak_token");
    const sessionUser = localStorage.getItem("ak_session");

    if (!token && !sessionUser) {
      setIsLoggedIn(false);
      setLoggedInUser("");
      setSessionChecked(true);
      return;
    }

    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    fetch(`${API_BASE_URL}/auth/verify`, {
      headers,
      credentials: "include",
    })
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          // Explicit unauthorized: clear and switch to login
          localStorage.removeItem("ak_session");
          localStorage.removeItem("ak_token");
          setLoggedInUser("");
          setIsLoggedIn(false);
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((data) => {
        if (!data) return;
        const user = data?.username || data?.user?.username;
        if (data?.valid && user) {
          setLoggedInUser(user);
          setIsLoggedIn(true);
          localStorage.setItem("ak_session", user);
          const srvTab = data.defaultStartingTab || data.user?.defaultStartingTab;
          if (srvTab) {
            localStorage.setItem("ak_default_starting_tab", srvTab);
            localStorage.setItem(`ak_default_starting_tab_${user}`, srvTab);
            localStorage.setItem(`ak_default_starting_tab_${user.toLowerCase()}`, srvTab);
            if (typeof window !== "undefined" && !sessionStorage.getItem("ak_session_navigated")) {
              setActiveTab(srvTab);
              localStorage.setItem("ak_active_tab", srvTab);
            }
          }
          const srvAvatar = data.avatar || data.user?.avatar;
          if (srvAvatar) {
            setUserAvatar(srvAvatar);
            localStorage.setItem(`ak_avatar_${user}`, srvAvatar);
          }
          const srvSound = data.soundEffects !== undefined ? data.soundEffects : data.user?.soundEffects;
          if (srvSound !== undefined) {
            localStorage.setItem("ak_sound_effects", String(srvSound));
          }
        } else if (data?.valid === false) {
          localStorage.removeItem("ak_session");
          localStorage.removeItem("ak_token");
          setLoggedInUser("");
          setIsLoggedIn(false);
        }
      })
      .catch((err) => {
        // Network timeout / Render spinup: KEEP the stored session so the user is not kicked out
        console.warn(
          "Backend verification temporary connection issue, retaining local session:",
          err,
        );
        if (sessionUser) {
          setLoggedInUser(sessionUser);
          setIsLoggedIn(true);
        }
      })
      .finally(() => setSessionChecked(true));
  }, []);

  useEffect(() => {
    const handleOpenDocument = () => {
      setActiveTab("files");
    };
    const handleSearchQueryChanged = (e: Event) => {
      const customEvent = e as CustomEvent<{ query: string }>;
      if (customEvent.detail && customEvent.detail.query) {
        setGlobalSearchTrigger(customEvent.detail.query);
      }
    };
    const handleNavigateTab = (e: Event) => {
      const customEvent = e as CustomEvent<{ tab: string }>;
      if (customEvent.detail && customEvent.detail.tab) {
        setActiveTab(customEvent.detail.tab);
      }
    };
    window.addEventListener("open-rag-document", handleOpenDocument);
    window.addEventListener(
      "ak-search-query-changed",
      handleSearchQueryChanged,
    );
    window.addEventListener("ak-navigate-tab", handleNavigateTab);
    return () => {
      window.removeEventListener("open-rag-document", handleOpenDocument);
      window.removeEventListener(
        "ak-search-query-changed",
        handleSearchQueryChanged,
      );
      window.removeEventListener("ak-navigate-tab", handleNavigateTab);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("ak_active_tab", activeTab);
  }, [activeTab]);

  useEffect(() => {
    const handleStartingTabChanged = (e: any) => {
      const newStartingTab = e.detail?.startingTab;
      if (newStartingTab) {
        setActiveTab(newStartingTab);
        if (typeof window !== "undefined") {
          localStorage.setItem("ak_active_tab", newStartingTab);
        }
      }
    };
    window.addEventListener("ak-starting-tab-changed", handleStartingTabChanged);
    return () => window.removeEventListener("ak-starting-tab-changed", handleStartingTabChanged);
  }, [activeTab]);

  const handleGlobalSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (globalSearchQuery.trim()) {
      setGlobalSearchTrigger(globalSearchQuery.trim());
      setActiveTab("search");
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout failed on server:", err);
    }
    if (typeof window !== "undefined") {
      const currentSavedUser = loggedInUser;
      sessionStorage.removeItem("ak_session_navigated");
      localStorage.removeItem("ak_session");
      localStorage.removeItem("ak_token");
      localStorage.removeItem("ak_active_tab");
      const defaultStartTab =
        (currentSavedUser ? localStorage.getItem(`ak_default_starting_tab_${currentSavedUser.toLowerCase()}`) : null) ||
        (currentSavedUser ? localStorage.getItem(`ak_default_starting_tab_${currentSavedUser}`) : null) ||
        localStorage.getItem("ak_default_starting_tab") ||
        "news";
      setActiveTab(defaultStartTab);
    }
    setShowProfile(false);
    setIsLoggedIn(false);
    setLoggedInUser("");
  }, [loggedInUser]);

  // Ensure chosen default starting tab is applied on fresh session/login
  useEffect(() => {
    if (isLoggedIn && typeof window !== "undefined") {
      const isNavigated = sessionStorage.getItem("ak_session_navigated");
      if (!isNavigated) {
        const defaultStartTab =
          (loggedInUser ? localStorage.getItem(`ak_default_starting_tab_${loggedInUser.toLowerCase()}`) : null) ||
          (loggedInUser ? localStorage.getItem(`ak_default_starting_tab_${loggedInUser}`) : null) ||
          localStorage.getItem("ak_default_starting_tab") ||
          "news";
        setActiveTab(defaultStartTab);
        localStorage.setItem("ak_active_tab", defaultStartTab);
      }
    }
  }, [isLoggedIn, loggedInUser]);

  const activeTabData = NAV_TABS.find((t) => t.id === activeTab) || NAV_TABS[0];

  if (!sessionChecked) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#030f1a",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "20px",
        }}
      >
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "16px",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 32px rgba(34, 211, 238, 0.25)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            <rect x="0" y="0" width="512" height="512" rx="116" fill="#0b0f19" />
            <path d="M242 136 L124 204 L124 352 L242 296 Z" fill="#22d3ee" />
            <path d="M270 136 L388 204 L388 352 L270 296 Z" fill="#f8fafc" />
            <rect x="156" y="346" width="200" height="28" rx="14" fill="#22d3ee" />
          </svg>
        </div>
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            border: "2.5px solid color-mix(in srgb, var(--accent-primary, #22d3ee) 20%, transparent)",
            borderTopColor: "var(--accent-primary, #22d3ee)",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p
          style={{
            color: "#52525b",
            fontSize: "12px",
            fontWeight: 600,
            letterSpacing: "1.5px",
            textTransform: "uppercase",
          }}
        >
          Initializing…
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div
        style={{
          height: "100dvh",
          width: "100vw",
          maxWidth: "100vw",
          background: "#030f1a",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
          overscrollBehavior: "none",
          touchAction: "none",
          boxSizing: "border-box",
        }}
      >
        {/* Background blobs — clipped inside fixed container */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            pointerEvents: "none",
            filter: "blur(120px)",
            zIndex: 0,
          }}
        >
          <div className="absolute top-[-20%] left-[-15%] w-[80vw] h-[80vw] rounded-full mix-blend-screen bg-[#7c3aed] opacity-45 animate-liquid-1" />
          <div className="absolute top-[15%] right-[-20%] w-[70vw] h-[70vw] rounded-full mix-blend-screen bg-[#ec4899] opacity-30 animate-liquid-2" />
          <div className="absolute bottom-[-30%] left-[10%] w-[75vw] h-[75vw] rounded-full mix-blend-screen bg-[#06b6d4] opacity-35 animate-liquid-3" />
        </div>
        {/* Form wrapper — centered, no scroll, fully locked */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            width: "100%",
            maxWidth: "100vw",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            boxSizing: "border-box",
            overflow: "hidden",
            touchAction: "none",
          }}
        >
          <div
            className="auth-glow-backing"
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: -1,
            }}
          />
          <LoginForm
            onLoginSuccess={(username, token, userData) => {
              setIsLoggedIn(true);
              setLoggedInUser(username);
              localStorage.setItem("ak_session", username);
              if (token) {
                localStorage.setItem("ak_token", token);
              }
              const sid = userData?.sessionId || userData?.session_id;
              if (sid) {
                localStorage.setItem("ak_session_id", sid);
              }
              if (typeof window !== "undefined") {
                sessionStorage.removeItem("ak_session_navigated");
                const srvTab = userData?.defaultStartingTab || userData?.user?.defaultStartingTab;
                const defaultStartTab =
                  srvTab ||
                  localStorage.getItem(`ak_default_starting_tab_${username.toLowerCase()}`) ||
                  localStorage.getItem(`ak_default_starting_tab_${username}`) ||
                  localStorage.getItem("ak_default_starting_tab") ||
                  "news";
                setActiveTab(defaultStartTab);
                localStorage.setItem("ak_active_tab", defaultStartTab);
                if (srvTab) {
                  localStorage.setItem("ak_default_starting_tab", srvTab);
                  localStorage.setItem(`ak_default_starting_tab_${username}`, srvTab);
                  localStorage.setItem(`ak_default_starting_tab_${username.toLowerCase()}`, srvTab);
                }
                const srvAvatar = userData?.avatar || userData?.user?.avatar;
                if (srvAvatar) {
                  setUserAvatar(srvAvatar);
                  localStorage.setItem(`ak_avatar_${username}`, srvAvatar);
                  localStorage.setItem(`ak_avatar_${username.toLowerCase()}`, srvAvatar);
                }
                const srvName = userData?.name || userData?.user?.name;
                if (srvName) {
                  setUserDisplayName(srvName);
                  localStorage.setItem("ak_display_name", srvName);
                }
                const srvSound = userData?.soundEffects !== undefined ? userData.soundEffects : userData?.user?.soundEffects;
                if (srvSound !== undefined) {
                  localStorage.setItem("ak_sound_effects", String(srvSound));
                }
              }
            }}
          />
        </div>
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ToastContainer />

      {/* ── PREMIUM TOP HEADER ── */}
      <header className="app-header">
        <div className="header-inner">
          {/* Header Left Section: Menu Toggle + Brand */}
          <div className="header-left-group">
            <button
              type="button"
              className="mobile-nav-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="header-brand" title="Autonomous AI Knowledge Worker">
              <div className="brand-logo">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                  style={{ width: "100%", height: "100%", display: "block", borderRadius: "inherit" }}
                >
                  <rect x="0" y="0" width="512" height="512" rx="116" fill="#0b0f19" />
                  <path d="M242 136 L124 204 L124 352 L242 296 Z" fill="#22d3ee" />
                  <path d="M270 136 L388 204 L388 352 L270 296 Z" fill="#f8fafc" />
                  <rect x="156" y="346" width="200" height="28" rx="14" fill="#22d3ee" />
                </svg>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="header-actions">
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setIsNotifOpen((prev) => !prev)}
                className="header-notification-btn"
                title="Notifications"
                style={{ position: "relative" }}
              >
                <Bell className="w-4 h-4" />
                {notifications.some((n) => !n.read) && (
                  <span className="notification-dot" />
                )}
              </button>

              <NotificationDropdown
                isOpen={isNotifOpen}
                onClose={() => setIsNotifOpen(false)}
                notifications={notifications}
                onMarkAllRead={markAllRead}
                onClearAll={clearAllNotifications}
                onMarkRead={markNotificationRead}
                onDelete={deleteNotification}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="header-avatar-btn"
            >
              <div className="avatar-ring">
                <div className="avatar-inner">
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={loggedInUser || "User"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    (loggedInUser || "US").slice(0, 2).toUpperCase()
                  )}
                </div>
              </div>
              <div className="avatar-info">
                <span className="avatar-name">{userDisplayName || loggedInUser || "User"}</span>
                <span className="avatar-role">Admin</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="header-logout-btn"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ── BODY: SIDEBAR + CONTENT ── */}
      <div className="app-body">
        {/* Mobile Sidebar Overlay Backdrop */}
        {isMobileMenuOpen && (
          <div
            className="mobile-sidebar-overlay"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* ── PREMIUM SIDEBAR ── */}
        <aside
          className={`app-sidebar ${sidebarExpanded ? "sidebar-expanded" : "sidebar-collapsed"} ${isMobileMenuOpen ? "mobile-menu-open" : ""}`}
        >
          <div className="sidebar-inner">
            {/* Nav Items */}
            <nav className="sidebar-nav">
              <div className="sidebar-section-label">NAVIGATION</div>
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === "settings") {
                        setShowProfile(true);
                      } else {
                        if (typeof window !== "undefined") {
                          sessionStorage.setItem("ak_session_navigated", "1");
                        }
                        setActiveTab(tab.id);
                      }
                      setIsMobileMenuOpen(false);
                    }}
                    className={`sidebar-nav-item ${isActive ? "sidebar-nav-active" : ""}`}
                    style={
                      {
                        "--tab-accent": tab.accent,
                        "--tab-accent-rgb": tab.accentRgb,
                      } as React.CSSProperties
                    }
                    title={!sidebarExpanded ? tab.label : undefined}
                  >
                    <div className="sidebar-nav-icon-wrap">
                      <Icon className="sidebar-nav-icon" size={15} />
                    </div>
                    <div className="sidebar-nav-text">
                      <span className="sidebar-nav-label">{tab.label}</span>
                      <span className="sidebar-nav-desc">
                        {tab.description}
                      </span>
                    </div>
                    {tab.badge && (
                      <span className="sidebar-badge">{tab.badge}</span>
                    )}
                    {isActive && <div className="sidebar-active-bar" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Collapse Toggle */}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            title={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            <ChevronRight
              className={`w-4 h-4 transition-transform duration-300 ${sidebarExpanded ? "rotate-180" : ""}`}
            />
          </button>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="app-main">
          {/* Content Header Bar */}
          <div className="content-topbar">
            <div className="content-topbar-left">
              <div
                className="content-tab-icon"
                style={{
                  background: `color-mix(in srgb, ${activeTabData.accent} 15%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${activeTabData.accent} 30%, transparent)`,
                }}
              >
                <activeTabData.icon
                  className="w-4 h-4"
                  style={{ color: activeTabData.accent }}
                />
              </div>
              <div>
                <h2 className="content-title">
                  {activeTab === "search"
                    ? "Search Results"
                    : activeTabData.label}
                  {activeTab === "news" && (
                    <span className="live-pill">
                      <Zap className="w-2.5 h-2.5" /> LIVE
                    </span>
                  )}
                </h2>
                <p className="content-subtitle">
                  {activeTab === "search"
                    ? `Results for "${globalSearchTrigger}"`
                    : activeTabData.description}
                </p>
              </div>
            </div>
          </div>

          {/* ── TAB CONTENT ── */}
          <div className="content-body">
            {activeTab === "news" && (
              <div className="animate-fade-in tab-content-wrapper">
                <NewsSection infiniteScroll={true} />
              </div>
            )}

            {activeTab === "stocks" && (
              <div className="animate-fade-in tab-content-wrapper">
                <StockSection compact={false} />
              </div>
            )}

            {activeTab === "files" && (
              <div className="animate-fade-in tab-content-wrapper">
                <FileUpload username={loggedInUser} />
              </div>
            )}

            {activeTab === "search" && (
              <div className="animate-fade-in tab-content-wrapper">
                <SearchSection
                  infiniteScroll={true}
                  initialQuery={globalSearchTrigger}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Floating AI Chat */}
      {!showProfile && <ChatAssistant username={loggedInUser} inline={false} />}

      {/* Command Palette */}
      <CmdKPalette isOpen={isCmdKOpen} onClose={() => setIsCmdKOpen(false)} />

      {/* User Profile Panel */}
      {showProfile && (
        <UserProfile
          username={loggedInUser}
          initialAvatar={userAvatar}
          initialDisplayName={userDisplayName}
          onClose={() => setShowProfile(false)}
          onLogout={handleLogout}
        />
      )}

      <style>{`
        /* ── APP SHELL ── */
        .app-shell {
          height: 100dvh;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: var(--bg-primary);
          color: var(--text-primary);
          overflow: hidden;
        }

        /* ── HEADER ── */
        .app-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--bg-header);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border-header);
          flex-shrink: 0;
        }
        .header-inner {
          max-width: 100%;
          padding: 0 24px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .header-left-group {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .header-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .brand-logo {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          background: linear-gradient(135deg, var(--accent-primary, #22d3ee) 0%, color-mix(in srgb, var(--accent-primary, #22d3ee) 65%, black) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 16px color-mix(in srgb, var(--accent-primary, #22d3ee) 40%, transparent);
          flex-shrink: 0;
        }
        .brand-text { display: flex; flex-direction: column; gap: 1px; }
        .brand-name { font-size: 15px; font-weight: 700; color: var(--text-primary); line-height: 1; }
        .brand-sub { font-size: 11px; color: var(--text-muted); font-weight: 500; letter-spacing: 0.3px; }

        .db-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 8px;
          background: rgba(245, 158, 11, 0.1);
          color: #fbbf24;
          border: 1px solid rgba(245, 158, 11, 0.25);
          flex-shrink: 0;
          box-shadow: 0 0 10px rgba(245, 158, 11, 0.05);
        }
        .status-dot-pulse {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: #fbbf24;
          animation: statusPulse 1.5s infinite;
        }
        @keyframes statusPulse {
          0% { transform: scale(0.9); opacity: 0.6; }
          50% { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(0.9); opacity: 0.6; }
        }
        @media (max-width: 768px) {
          .db-status-badge { display: none; }
        }

        .header-search {
          flex: 1;
          max-width: 480px;
          margin: 0 auto;
          position: relative;
          display: flex;
          align-items: center;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          width: 14px;
          height: 14px;
          color: var(--text-muted);
          pointer-events: none;
          flex-shrink: 0;
        }
        .search-input {
          width: 100%;
          background: var(--bg-secondary);
          border: 1px solid var(--border-light);
          border-radius: 12px;
          padding: 8px 60px 8px 36px;
          font-size: 15px;
          color: var(--text-primary);
          outline: none;
          transition: all 0.2s ease;
        }
        .search-input:focus {
          background: var(--bg-hover);
          border-color: color-mix(in srgb, var(--accent-primary, #22d3ee) 40%, transparent);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-primary, #22d3ee) 12%, transparent);
        }
        .search-input::placeholder { color: var(--text-muted); }
        .search-kbd {
          position: absolute;
          right: 10px;
          font-size: 12px;
          color: var(--text-muted);
          background: var(--bg-surface);
          border: 1px solid var(--border-light);
          border-radius: 5px;
          padding: 2px 6px;
          font-family: monospace;
          pointer-events: none;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .header-divider {
          width: 1px;
          height: 20px;
          background: var(--border-light);
          margin: 0 2px;
        }
        .header-notification-btn {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 12px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-light);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .header-notification-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
        .notification-dot {
          position: absolute;
          top: 7px;
          right: 7px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent-primary, #22d3ee);
          border: 1.5px solid var(--bg-primary);
        }
 
        .header-avatar-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 10px 4px 4px;
          height: 36px;
          flex-shrink: 0;
          white-space: nowrap;
          border-radius: 12px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-light);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .header-avatar-btn:hover { background: var(--bg-hover); border-color: color-mix(in srgb, var(--accent-primary, #22d3ee) 30%, transparent); }
        .avatar-ring {
          padding: 1.5px;
          border-radius: 9px;
          background: linear-gradient(135deg, var(--accent-primary, #22d3ee), color-mix(in srgb, var(--accent-primary, #22d3ee) 65%, black));
        }
        .avatar-inner {
          width: 26px;
          height: 26px;
          border-radius: 7px;
          background: #1a1a2e;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 900;
          color: #d8b4fe;
          letter-spacing: 0.5px;
          overflow: hidden;
        }
        .avatar-info { display: flex; flex-direction: column; gap: 1px; text-align: left; }
        .avatar-name { font-size: 13px; font-weight: 700; color: var(--text-primary); line-height: 1; }
        .avatar-role { font-size: 11px; color: var(--text-muted); }

        .header-logout-btn {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #f87171;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .header-logout-btn:hover { background: rgba(239,68,68,0.15); color: #fff; }

        /* ── BODY ── */
        .app-body {
          display: flex;
          flex: 1;
          overflow: hidden;
          height: auto;
          min-height: 0;
        }

        /* ── SIDEBAR ── */
        .app-sidebar {
          position: relative;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          background: var(--bg-sidebar);
          border-right: 1px solid var(--border-sidebar);
          transition: width 0.28s cubic-bezier(0.4,0,0.2,1);
          overflow: hidden;
        }
        .sidebar-expanded { width: 220px; }
        .sidebar-collapsed { width: 64px; }

        .sidebar-inner {
          display: flex;
          flex-direction: column;
          flex: 1;
          padding: 16px 0;
          overflow-y: auto;
          overflow-x: hidden;
          gap: 4px;
          min-height: 0;
        }
        .sidebar-section-label {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: var(--text-muted);
          padding: 6px 16px 4px;
          white-space: nowrap;
          overflow: hidden;
        }
        .sidebar-collapsed .sidebar-section-label { opacity: 0; }

        .sidebar-nav { display: flex; flex-direction: column; gap: 2px; padding: 0 8px; }

        .sidebar-nav-item {
          position: relative;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 12px;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.18s ease;
          white-space: nowrap;
          overflow: hidden;
          color: var(--text-secondary);
          text-align: left;
          width: 100%;
        }
        .sidebar-nav-item:hover {
          background: var(--bg-hover);
          color: var(--text-primary);
        }
        .sidebar-nav-item:hover .sidebar-nav-icon-wrap {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px color-mix(in srgb, var(--tab-accent, var(--accent-primary, #22d3ee)) 25%, transparent);
          border-color: color-mix(in srgb, var(--tab-accent, var(--accent-primary, #22d3ee)) 35%, transparent);
        }
        .sidebar-nav-item:hover .sidebar-nav-icon {
          color: var(--tab-accent, var(--accent-primary, #22d3ee));
        }
        .sidebar-nav-active {
          background: color-mix(in srgb, var(--tab-accent, var(--accent-primary, #22d3ee)) 12%, transparent) !important;
          border-color: color-mix(in srgb, var(--tab-accent, var(--accent-primary, #22d3ee)) 22%, transparent) !important;
          color: var(--text-primary) !important;
        }
        .sidebar-nav-icon-wrap {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: var(--bg-secondary);
          border: 1px solid var(--border-light);
          transition: all 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
          will-change: transform;
        }
        .sidebar-nav-active .sidebar-nav-icon-wrap {
          background: color-mix(in srgb, var(--tab-accent, var(--accent-primary, #22d3ee)) 20%, transparent);
          border-color: color-mix(in srgb, var(--tab-accent, var(--accent-primary, #22d3ee)) 40%, transparent);
        }
        .sidebar-nav-icon {
          width: 15px;
          height: 15px;
          transition: color 0.2s ease;
        }
        .sidebar-nav-active .sidebar-nav-icon {
          color: var(--tab-accent, var(--accent-primary, #22d3ee)) !important;
        }
        .sidebar-nav-text {
          display: flex;
          flex-direction: column;
          gap: 1px;
          min-width: 0;
          overflow: hidden;
          opacity: 1;
          transition: opacity 0.2s ease;
        }
        .sidebar-collapsed .sidebar-nav-text { display: none !important; }
        .sidebar-nav-label {
          font-size: 14px;
          font-weight: 600;
          line-height: 1;
          color: inherit;
        }
        .sidebar-nav-desc {
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1;
          white-space: nowrap;
        }
        .sidebar-badge {
          font-size: 10px;
          font-weight: 800;
          padding: 2px 5px;
          border-radius: 4px;
          background: color-mix(in srgb, var(--accent-primary, #22d3ee) 18%, transparent);
          color: var(--accent-primary, #22d3ee);
          border: 1px solid color-mix(in srgb, var(--accent-primary, #22d3ee) 35%, transparent);
          letter-spacing: 0.5px;
          flex-shrink: 0;
          transition: opacity 0.2s;
        }
          transition: opacity 0.2s;
        }
        .sidebar-collapsed .sidebar-badge { display: none !important; }

        .sidebar-active-bar {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 60%;
          border-radius: 0 3px 3px 0;
          background: var(--tab-accent);
          box-shadow: 0 0 8px var(--tab-accent);
        }

        .sidebar-collapse-btn {
          position: absolute;
          bottom: 16px;
          right: 8px;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-light);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--text-secondary);
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        .sidebar-collapse-btn:hover { background: var(--bg-hover); color: var(--text-primary); }

        /* ── MAIN CONTENT ── */
        .app-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-width: 0;
          min-height: 0;
        }

        .content-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 24px;
          border-bottom: 1px solid var(--border-topbar);
          background: var(--bg-topbar);
          flex-shrink: 0;
        }
        .content-topbar-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .content-tab-icon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .content-title {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 8px;
          line-height: 1.2;
        }
        .content-subtitle {
          font-size: 13px;
          color: var(--text-secondary);
          margin-top: 1px;
        }
        .live-pill {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.8px;
          padding: 2px 6px;
          border-radius: 5px;
          background: rgba(16,185,129,0.15);
          color: #34d399;
          border: 1px solid rgba(16,185,129,0.3);
          vertical-align: middle;
        }

        .content-body {
          flex: 1;
          overflow: hidden;
          padding: 24px;
          position: relative;
          min-height: 0;
          display: flex;
          flex-direction: column;
        }
        .tab-content-wrapper {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 0;
          height: 100%;
          overflow-y: auto;
          overflow-x: hidden;
          max-height: 100%;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: contain;
        }
        .tab-content-no-scroll {
          overflow: hidden !important;
          display: flex;
          flex-direction: column;
        }

        .chat-tab-wrapper {
          height: calc(100vh - 58px - 67px - 48px);
          min-height: 400px;
        }

        .search-tab-wrapper {
          height: 100%;
        }

        /* ── TAB TRANSITION ── */
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeSlide 0.22s ease-out forwards;
        }

        /* ── Sidebar collapse: hide text ── */
        .sidebar-collapsed .sidebar-nav-text,
        .sidebar-collapsed .sidebar-badge,
        .sidebar-collapsed .sidebar-section-label {
          display: none !important;
        }
        .sidebar-collapsed .sidebar-nav-item {
          justify-content: center;
          padding: 9px;
        }
        .sidebar-collapsed .sidebar-nav-icon-wrap {
          margin: 0;
        }

        .mobile-nav-toggle {
          display: none;
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: 1px solid var(--border-light);
          flex-shrink: 0;
          transition: all 0.2s ease;
        }
        .mobile-nav-toggle:hover {
          background: var(--bg-hover);
          color: var(--text-primary);
        }

        .mobile-sidebar-overlay {
          position: fixed;
          top: 58px;
          inset: 0;
          background: rgba(3, 4, 9, 0.4);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          z-index: 99;
          animation: overlayFadeIn 0.22s ease-out forwards;
        }
        @keyframes overlayFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @media (max-width: 768px) {
          .mobile-nav-toggle {
            display: flex;
          }
          .app-sidebar {
            position: fixed !important;
            top: 0 !important;
            left: 0;
            bottom: 0;
            width: 260px !important;
            padding-top: 16px !important;
            z-index: 120 !important;
            transform: translateX(-100%);
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
            background: var(--bg-sidebar) !important;
            box-shadow: 12px 0 30px rgba(0, 0, 0, 0.6) !important;
            backdrop-filter: blur(20px) !important;
            -webkit-backdrop-filter: blur(20px) !important;
            display: flex !important;
          }
          .app-sidebar.mobile-menu-open {
            transform: translateX(0) !important;
          }
          .sidebar-nav-text,
          .sidebar-badge,
          .sidebar-section-label {
            display: flex !important;
            opacity: 1 !important;
          }
          .sidebar-nav-item {
            justify-content: flex-start !important;
            padding: 9px 12px !important;
          }
          .sidebar-nav-icon-wrap {
            margin: 0 !important;
          }
          .sidebar-collapse-btn {
            display: none !important;
          }

          .header-search { display: none !important; }
          .avatar-info { display: none !important; }
          .header-brand {
            gap: 8px !important;
          }
          .brand-logo {
            width: 32px !important;
            height: 32px !important;
            border-radius: 10px !important;
          }
          .header-left-group {
            gap: 8px !important;
          }
          .app-body { height: calc(100dvh - 58px) !important; min-height: 0 !important; }
          .content-body {
            padding: 16px !important;
            padding-bottom: 80px !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            -webkit-overflow-scrolling: touch !important;
          }
          .tab-content-wrapper {
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
            min-height: 0 !important;
            flex: none !important;
          }

          .header-inner {
            justify-content: space-between !important;
            padding: 0 16px !important;
          }
          .header-actions {
            gap: 6px !important;
          }
          .header-divider {
            display: none !important;
          }
          .header-avatar-btn {
            width: auto !important;
            min-width: 36px !important;
            max-width: 36px !important;
            padding: 0 !important;
            justify-content: center !important;
            overflow: hidden !important;
          }
          .header-avatar-btn .avatar-info,
          .header-avatar-btn > svg {
            display: none !important;
          }
          
          /* Hide bottom bar since side drawer replaces it */
          .mobile-bottom-nav {
            display: none !important;
          }
          .app-main {
            padding-bottom: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
