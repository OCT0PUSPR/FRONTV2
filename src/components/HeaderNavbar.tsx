"use client"

import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ChevronDown, Moon, Sun, Bell } from "lucide-react"
import { useTheme } from "../../context/theme"
import { useAuth } from "../../context/auth"
import { io, Socket } from "socket.io-client"
import NotificationDropdown from "./NotificationDropdown"

export default function HeaderNavbar() {
  const { t, i18n } = useTranslation()
  const { mode, setMode } = useTheme()
  const isDarkMode = mode === "dark"
  const { name, signOut, partnerId } = useAuth()
  const [showLangMenu, setShowLangMenu] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const langRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)
  const notificationRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const navigate = useNavigate()
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

  const toggleTheme = () => setMode(isDarkMode ? "light" : "dark")

  const handleSignOut = () => {
    signOut()
    navigate("/signin", { replace: true })
  }

  const firstLetter = (name || "?").toString().charAt(0).toUpperCase()

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!partnerId) return
    try {
      const response = await fetch(`${API_BASE_URL}/workflow/notifications/${partnerId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      const data = await response.json()
      if (data.success) {
        const notificationsList = data.data || []
        setNotifications(notificationsList)
        const unread = notificationsList.filter((n: any) => !n.read_at).length
        setUnreadCount(unread)
      }
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  // Initialize socket.io connection for real-time notifications
  useEffect(() => {
    if (!partnerId) return

    // Connect to socket.io server
    const socket = io(API_BASE_URL || 'http://localhost:3007', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 20000,
      auth: {
        userId: partnerId,
        token: localStorage.getItem('token')
      }
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('[HeaderNavbar] Socket connected')
      // Join user-specific room
      socket.emit('join-user-room', { userId: partnerId })
    })

    socket.on('new-notification', (notification: any) => {
      console.log('[HeaderNavbar] New notification received:', notification)
      // Add new notification to the list
      setNotifications((prev) => [notification, ...prev])
      // Increment unread count
      setUnreadCount((prev) => prev + 1)
    })

    socket.on('notification-updated', (updatedNotification: any) => {
      console.log('[HeaderNavbar] Notification updated:', updatedNotification)
      // Update notification in the list using functional update to get latest state
      setNotifications((prev) => {
        const updated = prev.map((n) => (n.id === updatedNotification.id ? updatedNotification : n))
        // Recalculate unread count from updated list
        const unread = updated.filter((n: any) => !n.read_at).length
        setUnreadCount(unread)
        return updated
      })
    })

    socket.on('disconnect', () => {
      console.log('[HeaderNavbar] Socket disconnected')
    })

    socket.on('error', (error) => {
      console.error('[HeaderNavbar] Socket error:', error)
    })

    // Fetch initial notifications
    fetchNotifications()

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
    }
  }, [partnerId])

  // Update unread count when notifications change
  useEffect(() => {
    const unread = notifications.filter((n: any) => !n.read_at).length
    setUnreadCount(unread)
  }, [notifications])

  // Close menus on outside click and Esc key
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node
      if (showLangMenu && langRef.current && !langRef.current.contains(target)) setShowLangMenu(false)
      if (showUserMenu && userRef.current && !userRef.current.contains(target)) setShowUserMenu(false)
      if (showNotificationDropdown && notificationRef.current && !notificationRef.current.contains(target)) {
        setShowNotificationDropdown(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowLangMenu(false)
        setShowUserMenu(false)
        setShowNotificationDropdown(false)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDocClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [showLangMenu, showUserMenu, showNotificationDropdown])

  return (
    <div
      className={`sticky top-0 z-40 w-full`} // sticky keeps it fixed when scrolling
      style={{
        background: isDarkMode ? "#F2F3EC" : "#FFFFFF",
      }}
    >
      <div className="px-4 py-3 flex items-center justify-end gap-3">
        {/* Notification Bell */}
        <div ref={notificationRef} className="relative inline-block">
          <button
            onClick={() => {
              setShowLangMenu(false)
              setShowUserMenu(false)
              setShowNotificationDropdown(!showNotificationDropdown)
              if (!showNotificationDropdown && notifications.length === 0) {
                fetchNotifications()
              }
            }}
            style={{
              position: 'relative',
              width: '40px',
              height: '40px',
              borderRadius: '0.75rem',
              background: showNotificationDropdown || false ? '#F3F4F6' : '#FFFFFF',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!showNotificationDropdown) {
                e.currentTarget.style.background = '#F3F4F6'
              }
            }}
            onMouseLeave={(e) => {
              if (!showNotificationDropdown) {
                e.currentTarget.style.background = '#FFFFFF'
              }
            }}
          >
            <Bell size={20} color="#374151" />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#F97316',
                  border: '2px solid #FFFFFF',
                }}
              />
            )}
          </button>

          {showNotificationDropdown && (
            <NotificationDropdown
              isOpen={showNotificationDropdown}
              onClose={() => setShowNotificationDropdown(false)}
              userId={Number(partnerId)}
            />
          )}
        </div>

        {/* Theme toggle */}
        <div className="flex items-center gap-2">
          <Sun className={`w-4 h-4 ${isDarkMode ? "text-[#1B475D]" : "text-gray-500"}`} />
          <button
            onClick={toggleTheme}
            className={`inline-flex h-6 w-11 items-center rounded-full px-1 transition-colors ${
              isDarkMode ? "bg-[#A9E0BA] justify-end" : "bg-gray-300 justify-start"
            }`}
            aria-label="Toggle theme"
          >
            <span className="h-4 w-4 rounded-full bg-white shadow" />
          </button>
          <Moon className={`w-4 h-4 ${isDarkMode ? "text-[#1B475D]" : "text-gray-500"}`} />
        </div>

        {/* User menu */}
        <div ref={userRef} className="relative inline-block">
          <button
            onClick={() => {
              setShowLangMenu(false)
              setShowUserMenu((v) => !v)
            }}
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm border shadow-sm  ${
              isDarkMode ? "bg-[#FFF] border-white/20 text-gray-500" : "bg-white border-gray-200 text-[#242424]"
            }`}
          >
            <div className="w-6 h-6 bg-gradient-to-br from-[#A9E0BA] to-[#FBD666] rounded-full flex items-center justify-center">
              <span className="text-[12px] font-medium">{firstLetter}</span>
            </div>
            <span className="text-[12px] font-medium truncate">{name || t("Guest")}</span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {showUserMenu && (
            <div
              className={`absolute inset-x-0 mt-1 rounded-md border z-50 overflow-hidden ${
                isDarkMode
                  ? "bg-[#FFF] border-white/20 shadow-md text-grey-500"
                  : "bg-white border-gray-200 shadow-lg text-[#242424]"
              }`}
            >
              <button
                onClick={() => {
                  setShowUserMenu(false)
                  navigate("/settings")
                }}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  isDarkMode ? "hover:bg-[#FBD666]" : "hover:bg-gray-100"
                }`}
              >
                {t("Settings")}
              </button>
              <button
                onClick={handleSignOut}
                className={`w-full text-left px-3 py-2 text-sm text-red-600 transition-colors ${
                  isDarkMode ? "hover:bg-[#FBD666]" : "hover:bg-gray-100"
                }`}
              >
                {t("Sign Out")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
