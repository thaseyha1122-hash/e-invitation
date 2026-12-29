import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { API_BASE_URL, getStoredToken } from "../../services/api";

const VISITOR_KEY = "evora_visitor_id";
const VISITED_KEY = "evora_has_visited";
const SESSION_KEY = "evora_session_id";
const SESSION_START_KEY = "evora_session_start";

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getDeviceType() {
  const w = window.innerWidth || 0;
  const ua = (navigator.userAgent || "").toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua) || (w >= 640 && w < 1024 && /android/.test(ua))) {
    return "tablet";
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/.test(ua) || w < 640) {
    return "mobile";
  }
  return "desktop";
}

function getOrCreateVisitor() {
  let visitorId = "";
  let isReturning = false;
  try {
    visitorId = localStorage.getItem(VISITOR_KEY) || "";
    if (!visitorId) {
      visitorId = generateId();
      localStorage.setItem(VISITOR_KEY, visitorId);
      isReturning = false;
    } else {
      isReturning = localStorage.getItem(VISITED_KEY) === "1";
    }
    localStorage.setItem(VISITED_KEY, "1");
  } catch {
    visitorId = generateId();
  }
  return { visitorId, isReturning };
}

function getOrCreateSession() {
  let sessionId = "";
  let sessionStart = Date.now();
  try {
    sessionId = sessionStorage.getItem(SESSION_KEY) || "";
    const storedStart = Number(sessionStorage.getItem(SESSION_START_KEY) || 0);
    if (!sessionId) {
      sessionId = generateId();
      sessionStart = Date.now();
      sessionStorage.setItem(SESSION_KEY, sessionId);
      sessionStorage.setItem(SESSION_START_KEY, String(sessionStart));
    } else if (storedStart > 0) {
      sessionStart = storedStart;
    }
  } catch {
    sessionId = generateId();
  }
  return { sessionId, sessionStart };
}

function isPublicTrackable(pathname) {
  if (!pathname || !pathname.startsWith("/")) return false;
  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return false;
  return true;
}

function loadGaScript(measurementId) {
  if (!measurementId || document.getElementById("evora-ga4-script")) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: false });

  const script = document.createElement("script");
  script.id = "evora-ga4-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

function VisitorTracker() {
  const location = useLocation();
  const gaIdRef = useRef("");
  const lastTrackedPathRef = useRef("");

  // Optional GA4 config fetch (once on mount)
  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    let active = true;
    fetch(`${API_BASE_URL}/analytics/config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const id = json?.data?.gaMeasurementId;
        if (active && id) {
          gaIdRef.current = id;
          loadGaScript(id);
        }
      })
      .catch(() => {
        // Silent fail — analytics must never block UX
      });
    return () => {
      active = false;
    };
  }, []);

  // Track page view on public route changes
  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    const path = location.pathname;
    if (!isPublicTrackable(path)) return;
    if (lastTrackedPathRef.current === path) return;
    lastTrackedPathRef.current = path;

    const { visitorId, isReturning } = getOrCreateVisitor();
    const { sessionId } = getOrCreateSession();

    const payload = {
      visitorId,
      sessionId,
      path,
      pageUrl: path + (location.search || ""),
      referrer: document.referrer || "",
      deviceType: getDeviceType(),
      isReturning,
    };

    const token = getStoredToken();
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/analytics/track`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Ignore analytics network errors
    });

    if (gaIdRef.current && typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: path + (location.search || ""),
        page_title: document.title,
      });
    }
  }, [location.pathname, location.search]);

  // Lightweight heartbeat to keep Live Visitors & Avg. Session Duration accurate
  useEffect(() => {
    if (navigator.doNotTrack === "1") return undefined;

    const sendHeartbeat = () => {
      if (!isPublicTrackable(window.location.pathname)) return;
      const { sessionId, sessionStart } = getOrCreateSession();
      const durationSec = Math.max(0, Math.round((Date.now() - sessionStart) / 1000));
      fetch(`${API_BASE_URL}/analytics/heartbeat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, durationSec }),
        keepalive: true,
      }).catch(() => {
        // Ignore network errors
      });
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") sendHeartbeat();
    }, 60 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") sendHeartbeat();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}

export default VisitorTracker;
