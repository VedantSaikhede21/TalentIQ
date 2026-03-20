import { Link, useLocation, useNavigate } from "react-router";
import {
  BellIcon,
  SearchIcon,
  FlameIcon,
  ChevronDownIcon,
  InboxIcon,
} from "lucide-react";
import { UserButton, useUser } from "@clerk/clerk-react";
import { useState, useEffect, useRef } from "react";
import { axiosInstance } from "../lib/axios";
import { io } from "socket.io-client";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const [userRole, setUserRole] = useState("candidate");
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const intervalRef = useRef(null);
  const socketRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await axiosInstance.get("/users/profile");
        setUserRole(res.data.user?.role || "candidate");
      } catch {
        // silently fail
      }
    };
    if (user) fetchRole();
  }, [user]);

  const fetchUnread = async () => {
    try {
      const res = await axiosInstance.get("/inbox/unread-count");
      setUnreadCount(res.data.count || 0);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchUnread();
    intervalRef.current = setInterval(fetchUnread, 30000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001";
    const serverUrl = apiUrl.replace(/\/api\/?$/, "");
    const socket = io(serverUrl, { withCredentials: true });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join:inbox", user.id);
    });
    socket.on("inbox:unread", () => fetchUnread());
    socket.on("inbox:new-message", () => fetchUnread());

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?.id]);

  useEffect(() => {
    if (location.pathname === "/inbox" && user) {
      setTimeout(fetchUnread, 500);
    }
  }, [location.pathname, user]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => location.pathname === path;
  const isActiveGroup = (paths) => paths.some((p) => location.pathname.startsWith(p));

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/problems?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const navLinkClass = (path) =>
    `navbar-link ${isActive(path) ? "active" : ""}`;

  const navGroupClass = (paths) =>
    `navbar-link navbar-dropdown-trigger ${isActiveGroup(paths) ? "active" : ""}`;

  return (
    <nav className="navbar-leetcode" ref={dropdownRef}>
      <div className="navbar-inner">
        {/* LEFT: Logo + Nav Links */}
        <div className="navbar-left">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="navbar-logo-icon">
              <span>T</span>
            </div>
          </Link>

          {/* Nav Links */}
          <Link to="/dashboard" className={navLinkClass("/dashboard")}>
            Dashboard
          </Link>

          <Link to="/problems" className={navLinkClass("/problems")}>
            Problems
          </Link>

          <Link to="/company-tracks" className={navLinkClass("/company-tracks")}>
            Tracks
          </Link>

          {/* Interview Dropdown */}
          <div className="navbar-dropdown-wrapper">
            <button
              className={navGroupClass(["/ai-practice", "/schedule"])}
              onClick={() =>
                setOpenDropdown(openDropdown === "interview" ? null : "interview")
              }
            >
              Interview
              <ChevronDownIcon className="navbar-chevron" />
            </button>
            {openDropdown === "interview" && (
              <div className="navbar-dropdown-menu">
                <Link
                  to="/ai-practice"
                  className="navbar-dropdown-item"
                  onClick={() => setOpenDropdown(null)}
                >
                  AI Practice
                </Link>
                <Link
                  to="/schedule"
                  className="navbar-dropdown-item"
                  onClick={() => setOpenDropdown(null)}
                >
                  Schedule
                </Link>
                <Link
                  to="/ai-practice/history"
                  className="navbar-dropdown-item"
                  onClick={() => setOpenDropdown(null)}
                >
                  Practice History
                </Link>
              </div>
            )}
          </div>

          {/* More Dropdown (admin/recruiter) */}
          {(userRole === "recruiter" || userRole === "admin") && (
            <div className="navbar-dropdown-wrapper">
              <button
                className={navGroupClass(["/pipeline", "/admin"])}
                onClick={() =>
                  setOpenDropdown(openDropdown === "more" ? null : "more")
                }
              >
                Store
                <ChevronDownIcon className="navbar-chevron" />
              </button>
              {openDropdown === "more" && (
                <div className="navbar-dropdown-menu">
                  <Link
                    to="/pipeline"
                    className="navbar-dropdown-item"
                    onClick={() => setOpenDropdown(null)}
                  >
                    Pipeline
                  </Link>
                  {userRole === "admin" && (
                    <Link
                      to="/admin"
                      className="navbar-dropdown-item"
                      onClick={() => setOpenDropdown(null)}
                    >
                      Admin Panel
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Search + Icons + Avatar */}
        <div className="navbar-right">
          {/* Search */}
          <form onSubmit={handleSearch} className="navbar-search">
            <SearchIcon className="navbar-search-icon" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="navbar-search-input"
            />
          </form>

          {/* Notification Bell */}
          <Link to="/inbox" className="navbar-icon-btn">
            <BellIcon className="navbar-icon" />
            {unreadCount > 0 && (
              <span className="navbar-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          {/* Streak / XP */}
          <div className="navbar-icon-btn navbar-streak">
            <FlameIcon className="navbar-icon" />
            <span className="navbar-streak-count">0</span>
          </div>

          {/* Profile Avatar */}
          <div className="navbar-avatar">
            <UserButton />
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
