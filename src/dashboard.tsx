"use client"

import React, { useState, useEffect } from "react"
import { Dropdown, Button, message, Card, Empty, Spin } from "antd"
import type { MenuProps } from "antd"
import { 
  MoreOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  DragOutlined 
} from "@ant-design/icons"
import { useTheme } from "../context/theme"
import { useAuth } from "../context/auth"
import { API_CONFIG } from "./config/api"
import { StatCard } from "./components/StatCard"
import ChartTypeModal from "./components/ChartTypeModal"
import { TrendingUp, Package, ShoppingCart, DollarSign, Users } from "lucide-react"
import {
  BarChart,
  LineChart,
  PieChart,
  ScatterChart,
  SparkLineChart,
} from "@mui/x-charts"


// Theme colors from database
const THEME_COLORS = {
  13: { name: "Blue Ocean", primary: "#3B82F6", secondary: "#60A5FA" },
  14: { name: "Green Forest", primary: "#10B981", secondary: "#34D399" },
  15: { name: "Purple Dream", primary: "#8B5CF6", secondary: "#A78BFA" },
  16: { name: "Orange Sunset", primary: "#F59E0B", secondary: "#FBBF24" },
  17: { name: "Red Fire", primary: "#EF4444", secondary: "#F87171" },
  18: { name: "Dark Mode", primary: "#6366F1", secondary: "#818CF8" },
}

type Widget = {
  id: number
  widget_type: string
  title: string
  width: number
  height: number
  theme_id: number
  position_row: number
  position_col: number
  data?: any[]
}

export default function DashboardPage() {
  const { colors } = useTheme()
  const { uid } = useAuth()

  const [dashboards, setDashboards] = useState<any[]>([])
  const [selectedDashboard, setSelectedDashboard] = useState<any>(null)
  const [widgets, setWidgets] = useState<Widget[]>([])
  const [loading, setLoading] = useState(false)
  const [showChartTypeModal, setShowChartTypeModal] = useState(false)
  const [editingWidget, setEditingWidget] = useState<Widget | null>(null)
  const [draggedItem, setDraggedItem] = useState<number | null>(null)

  // Load dashboards on mount
  useEffect(() => {
    if (uid) {
      loadDashboards()
    }
  }, [uid])

  // Load widgets when dashboard is selected
  useEffect(() => {
    if (selectedDashboard) {
      loadWidgets()
    }
  }, [selectedDashboard])

  const loadDashboards = async () => {
    try {
      const response = await fetch(
        `${API_CONFIG.BACKEND_BASE_URL}/dashboard?userId=${uid}`
      )
      const data = await response.json()
      if (data.success) {
        setDashboards(data.data)
        if (data.data.length > 0) {
          setSelectedDashboard(data.data[0])
        } else {
          createDefaultDashboard()
        }
      }
    } catch (error) {
      console.error("Error loading dashboards:", error)
    }
  }

  const createDefaultDashboard = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_BASE_URL}/dashboard`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: uid,
          name: "My Dashboard",
          is_default: true,
        }),
      })
      const data = await response.json()
      if (data.success) {
        setSelectedDashboard(data.data)
        setDashboards([data.data])
      }
    } catch (error) {
      console.error("Error creating dashboard:", error)
    }
  }

  const loadWidgets = async () => {
    if (!selectedDashboard) return
    setLoading(true)
    try {
      const response = await fetch(
        `${API_CONFIG.BACKEND_BASE_URL}/dashboard/${selectedDashboard.id}/widgets`
      )
      const data = await response.json()
      if (data.success) {
        const widgetsWithData = await Promise.all(
          data.data.map(async (widget: Widget) => {
            try {
              const dataResponse = await fetch(
                `${API_CONFIG.BACKEND_BASE_URL}/dashboard/${selectedDashboard.id}/widgets/${widget.id}/data`
              )
              const widgetData = await dataResponse.json()
              return {
                ...widget,
                data: widgetData.success ? widgetData.data : [],
              }
            } catch {
              return { ...widget, data: [] }
            }
          })
        )
        setWidgets(widgetsWithData)
      }
    } catch (error) {
      console.error("Error loading widgets:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteWidget = async (widgetId: number) => {
    if (!selectedDashboard) return
    try {
      const response = await fetch(
        `${API_CONFIG.BACKEND_BASE_URL}/dashboard/${selectedDashboard.id}/widgets/${widgetId}`,
        { method: "DELETE" }
      )
      const data = await response.json()
      if (data.success) {
        message.success("Widget deleted successfully")
        await loadWidgets()
      }
    } catch (error) {
      console.error("Error deleting widget:", error)
      message.error("Failed to delete widget")
    }
  }

  const handleEditWidget = (widget: Widget) => {
    setEditingWidget(widget)
    setShowChartTypeModal(true)
  }

  const handleDragStart = (index: number) => {
    setDraggedItem(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
  }

  const handleDrop = (index: number) => {
    if (draggedItem === null || draggedItem === index) return
    
    const newWidgets = [...widgets]
    const draggedWidget = newWidgets[draggedItem]
    newWidgets.splice(draggedItem, 1)
    newWidgets.splice(index, 0, draggedWidget)
    
    setWidgets(newWidgets)
    setDraggedItem(null)
  }

  const getDropdownMenu = (widget: Widget, isStatCard: boolean = false): MenuProps => ({
    items: [
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlined />,
        onClick: () => handleEditWidget(widget),
      },
      ...(!isStatCard ? [{
        key: "delete",
        label: "Delete",
        icon: <DeleteOutlined />,
        danger: true,
        onClick: () => handleDeleteWidget(widget.id),
      }] : []),
    ],
  })

  const renderWidget = (widget: Widget) => {
    const theme = THEME_COLORS[widget.theme_id as keyof typeof THEME_COLORS] ?? { name: "Default", primary: "#3B82F6", secondary: "#60A5FA" }
    const data = widget.data || []
    const chartData = data.slice(0, 20)

    // Generic helpers to extract labels/values from arbitrary records
    const pickLabelKey = (rows: any[]) => {
      const preferred = ['label', 'name', 'title', 'category', 'display_name']
      if (rows.length === 0) return null
      // First check for preferred keys
      for (const k of preferred) if (k in rows[0]) return k
      // Then check for any field ending in _name (from FK joins)
      const nameKey = Object.keys(rows[0]).find(k => k.endsWith('_name') && typeof rows[0][k] === 'string')
      if (nameKey) return nameKey
      // fallback: first string key
      const strKey = Object.keys(rows[0]).find(k => typeof rows[0][k] === 'string')
      return strKey || null
    }
    const pickValueKey = (rows: any[]) => {
      if (rows.length === 0) return null
      // prefer common numeric names
      const preferred = ['value', 'amount', 'total', 'count', 'qty', 'quantity']
      for (const k of preferred) if (k in rows[0] && typeof rows[0][k] === 'number') return k
      const numKey = Object.keys(rows[0]).find(k => typeof rows[0][k] === 'number')
      return numKey || null
    }
    const buildSeries = (rows: any[]) => {
      if (rows.length === 0) return { labels: [], values: [], labelKey: null as string | null, valueKey: null as string | null }
      const lKey = pickLabelKey(rows)
      const vKey = pickValueKey(rows)
      if (!lKey && !vKey) {
        // fallback to index/count
        return { labels: rows.map((_, i) => String(i + 1)), values: rows.map(() => 1), labelKey: null, valueKey: 'count' }
      }
      const labels = rows.map((r, i) => (lKey ? String(r[lKey]) : String(i + 1)))
      const values = rows.map((r) => (vKey ? Number(r[vKey]) : 1))
      return { labels, values, labelKey: lKey, valueKey: vKey }
    }

    const { labels, values, labelKey, valueKey } = buildSeries(chartData)
    const widthPx = Math.max(320, (widget.width ?? 6) * 80)
    const heightPx = Math.max(220, (widget.height ?? 4) * 80)
    const xLabel = labelKey ? labelKey.replace(/_/g, ' ') : 'Category'
    const yLabel = valueKey ? valueKey.replace(/_/g, ' ') : 'Value'

    // This is where you would render your actual charts
    // Replace these with your actual chart components
    switch (widget.widget_type) {
      case "bar":
        return (
          <BarChart
            xAxis={[{ scaleType: 'band', data: labels, label: xLabel }]}
            yAxis={[{ label: yLabel }]}
            series={[{ data: values, color: theme.primary }]}
            width={widthPx}
            height={heightPx}
          />
        )

      case "line":
      case "area":
        return (
          <LineChart
            xAxis={[{ data: labels, label: xLabel }]}
            yAxis={[{ label: yLabel }]}
            series={[{ data: values, color: theme.primary, area: widget.widget_type === 'area' }]}
            width={widthPx}
            height={heightPx}
          />
        )

      case "pie":
      case "donut":
        return (
          <PieChart
            series={[{
              data: labels.map((l, i) => ({ id: i, value: values[i] ?? 0, label: l })),
              innerRadius: widget.widget_type === 'donut' ? Math.min(widthPx, heightPx) * 0.25 : 0,
              paddingAngle: 2,
            }]}
            width={widthPx}
            height={heightPx}
          />
        )

      case "scatter":
        return (
          <ScatterChart
            xAxis={[{ label: xLabel }]}
            yAxis={[{ label: yLabel }]}
            series={[{ data: values.map((v, i) => ({ x: i + 1, y: v })), color: theme.primary }]}
            width={widthPx}
            height={heightPx}
          />
        )

      case "sparkline":
        return (
          <div style={{ padding: '8px 0' }}>
            <SparkLineChart data={values} height={Math.max(60, Math.floor(heightPx * 0.35))} color={theme.primary} />
          </div>
        )

      case "stat_card":
        const total = data.reduce((sum, d) => sum + (d.value || 0), 0)
        return (
          <StatCard
            label={widget.title || "Total Count"}
            value={total.toLocaleString()}
            icon={TrendingUp}
            gradient={theme.primary}
          />
        )

      case "list":
        return (
          <div 
            style={{
              maxHeight: widget.height * 80,
              overflow: "auto",
              padding: 0,
              background: colors.mutedBg,
              borderRadius: 4,
            }}
          >
            {data.length > 0 ? (
              data.slice(0, 20).map((item, i) => {
                const recordName = item.name || item.display_name || item.title || `Record ${item.id || i + 1}`
                const hasImage = item.image_1920 || item.image_128 || item.image
                const imageData = item.image_1920 || item.image_128 || item.image
                const quantity = item.qty_available || item.quantity || item.qty || null
                
                return (
                  <div
                    key={item.id || i}
                    style={{
                      padding: "12px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      borderBottom: i < Math.min(data.length, 20) - 1 ? `1px solid ${colors.border}` : "none",
                    }}
                  >
                    {hasImage && (
                      <img
                        src={`data:image/png;base64,${imageData}`}
                        alt={recordName}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 4,
                          objectFit: "cover",
                          border: `1px solid ${colors.border}`,
                          flexShrink: 0,
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none"
                        }}
                      />
                    )}
                    <div style={{ flexGrow: 1, minWidth: 0 }}>
                      <div style={{ 
                        fontWeight: 500, 
                        color: colors.textPrimary,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}>
                        {recordName}
                      </div>
                      {(item.default_code || item.barcode) && (
                        <div style={{ 
                          fontSize: "0.85em", 
                          color: colors.textSecondary,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}>
                          {item.default_code || item.barcode}
                        </div>
                      )}
                    </div>
                    {quantity !== null && (
                      <div style={{
                        background: theme.primary,
                        color: "#fff",
                        padding: "4px 12px",
                        borderRadius: 12,
                        fontSize: "0.85em",
                        fontWeight: 600,
                        minWidth: 70,
                        textAlign: "center",
                        flexShrink: 0,
                      }}>
                        Qty: {quantity}
                      </div>
                    )}
                  </div>
                )
              })
            ) : (
              <div style={{
                padding: 24,
                textAlign: "center",
                color: colors.textSecondary,
              }}>
                No data available
              </div>
            )}
          </div>
        )

      default:
        return <div>Unsupported chart type</div>
    }
  }

  // Mock stat cards data
  const statCards = [
    { id: 1, label: "Total Revenue", value: "0", icon: DollarSign, gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", widget_type: "stat_card", title: "Total Revenue", width: 3, height: 2, theme_id: 15, position_row: 0, position_col: 0 },
    { id: 2, label: "Total Orders", value: "0", icon: ShoppingCart, gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", widget_type: "stat_card", title: "Total Orders", width: 3, height: 2, theme_id: 17, position_row: 0, position_col: 3 },
    { id: 3, label: "Products", value: "0", icon: Package, gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", widget_type: "stat_card", title: "Products", width: 3, height: 2, theme_id: 13, position_row: 0, position_col: 6 },
    { id: 4, label: "Customers", value: "0", icon: Users, gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)", widget_type: "stat_card", title: "Customers", width: 3, height: 2, theme_id: 14, position_row: 0, position_col: 9 },
  ]

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.background,
        color: colors.textPrimary,
        padding: "2rem",
      }}
    >
      <style>
        {`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .animate-fade-in-up {
            animation: fadeInUp 0.6s ease-out forwards;
            opacity: 0;
          }
          
          .stat-card-hover {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          .stat-card-hover:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
          }
          
          .chart-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            cursor: move;
          }
          
          .chart-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12) !important;
          }
          
          .chart-card.dragging {
            opacity: 0.5;
          }
          
          .add-widget-btn {
            transition: all 0.3s ease;
          }
          
          .add-widget-btn:hover {
            transform: scale(1.05);
          }
          
          .drag-handle {
            cursor: grab;
            opacity: 0;
            transition: opacity 0.2s;
          }
          
          .chart-card:hover .drag-handle {
            opacity: 1;
          }
          
          .drag-handle:active {
            cursor: grabbing;
          }
        `}
      </style>

      <div style={{ maxWidth: 1600, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "2rem",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "2.5rem",
                fontWeight: 800,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                marginBottom: "0.5rem",
                lineHeight: 1.2,
              }}
            >
              {selectedDashboard?.name || "Dashboard"}
            </h1>
            <p style={{ color: colors.textSecondary, fontSize: "0.95rem", margin: 0 }}>
              Monitor your key metrics and insights
            </p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => {
              setEditingWidget(null)
              setShowChartTypeModal(true)
            }}
            className="add-widget-btn"
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              border: "none",
              fontWeight: 600,
              height: 48,
              padding: "0 24px",
              borderRadius: 8,
              boxShadow: "0 4px 12px rgba(102, 126, 234, 0.4)",
            }}
          >
            Add Widget
          </Button>
        </div>

        {/* Stat Cards Grid - Non-deletable */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          {statCards.map((card, index) => (
            <div
              key={card.id}
              style={{
                position: "relative",
                animationDelay: `${index * 0.1}s`,
              }}
              className="animate-fade-in-up"
            >
              <div style={{ position: "relative" }}>
                <StatCard
                  label={card.label}
                  value={card.value}
                  icon={card.icon}
                  gradient={card.gradient}
                />
                <div
                  style={{
                    position: "absolute",
                    top: "0.75rem",
                    right: "0.75rem",
                    zIndex: 10,
                  }}
                >
                  <Dropdown menu={getDropdownMenu(card as Widget, true)} trigger={["click"]}>
                    <Button
                      type="text"
                      icon={<MoreOutlined />}
                      size="small"
                      style={{
                        color: colors.textSecondary,
                        background: "rgba(255, 255, 255, 0.1)",
                        backdropFilter: "blur(10px)",
                        border: "none",
                      }}
                    />
                  </Dropdown>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Grid - Deletable with 3 columns */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <Spin size="large" />
            <p style={{ marginTop: "1rem", color: colors.textSecondary }}>
              Loading widgets...
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
              gap: "1.5rem",
              justifyContent: "flex-start",
            }}
          >
            {widgets.map((widget, index) => (
              <Card
                key={widget.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={() => handleDrop(index)}
                className={`chart-card ${draggedItem === index ? "dragging" : ""}`}
                style={{
                  background: colors.card,
                  borderRadius: "1rem",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
                  border: `1px solid ${colors.border}`,
                  overflow: "hidden",
                }}
                styles={{
                  body: { padding: "1.5rem" }
                }}
              >
                {/* Header with title and dropdown */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1rem",
                    paddingBottom: "1rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <DragOutlined 
                      className="drag-handle"
                      style={{ color: colors.textSecondary, fontSize: "16px" }} 
                    />
                    <h3
                      style={{
                        color: colors.textPrimary,
                        fontSize: "1.1rem",
                        fontWeight: 700,
                        margin: 0,
                      }}
                    >
                      {widget.title}
                    </h3>
                  </div>
                  <Dropdown menu={getDropdownMenu(widget)} trigger={["click"]}>
                    <Button
                      type="text"
                      icon={<MoreOutlined style={{ fontSize: "18px" }} />}
                      size="small"
                      style={{
                        color: colors.textSecondary,
                        border: "none",
                      }}
                    />
                  </Dropdown>
                </div>

                {/* Chart content */}
                <div style={{ marginTop: "1rem" }}>
                  {renderWidget(widget)}
                </div>

                {/* Theme indicator */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "1rem",
                    right: "1rem",
                  }}
                >
                  <span
                    style={{
                      background: THEME_COLORS[widget.theme_id as keyof typeof THEME_COLORS]?.primary || "#3B82F6",
                      color: "white",
                      padding: "4px 12px",
                      borderRadius: 12,
                      fontSize: "0.7rem",
                      fontWeight: 600,
                    }}
                  >
                    {THEME_COLORS[widget.theme_id as keyof typeof THEME_COLORS]?.name || "Default"}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty state */}
        {widgets.length === 0 && !loading && (
          <Card
            style={{
              textAlign: "center",
              padding: "4rem 2rem",
              border: `2px dashed ${colors.border}`,
              borderRadius: 12,
              background: colors.mutedBg,
            }}
          >
            <Empty
              description={
                <div>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: colors.textSecondary }}>
                    No widgets yet
                  </h3>
                  <p style={{ color: colors.textSecondary, marginTop: "0.5rem" }}>
                    Click "Add Widget" to create your first chart
                  </p>
                </div>
              }
            >
              <Button
                type="default"
                icon={<PlusOutlined />}
                size="large"
                onClick={() => {
                  setEditingWidget(null)
                  setShowChartTypeModal(true)
                }}
                style={{
                  marginTop: "1rem",
                  borderColor: colors.border,
                  color: colors.textPrimary,
                }}
              >
                Add Your First Widget
              </Button>
            </Empty>
          </Card>
        )}
      </div>

      {/* Chart Type Modal */}
      <ChartTypeModal
        open={showChartTypeModal}
        onClose={() => {
          setShowChartTypeModal(false)
          setEditingWidget(null)
        }}
        onSubmit={async (config: any) => {
          if (!selectedDashboard) return
          try {
            await fetch(`${API_CONFIG.BACKEND_BASE_URL}/dashboard/widgets`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ dashboardId: selectedDashboard.id, config }),
            })
            await loadWidgets()
            message.success("Widget created successfully")
          } catch (e) {
            console.error("Error creating widget:", e)
            message.error("Failed to create widget")
          }
        }}
        apiBaseUrl={`${API_CONFIG.BACKEND_BASE_URL}/dashboard`}
        editingWidget={editingWidget}
      />
    </div>
  )
}