// ========================================
// PersonNode.tsx - NEW NODE
// ========================================
import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { User } from "lucide-react";

const PersonNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#8b5cf6";

  return (
    <div style={{
      padding: "12px 16px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      borderRadius: "8px",
      border: `2px solid ${borderColor}`,
      backgroundColor: "#ffffff",
      minWidth: "200px"
    }}>
      <Handle type="target" position={Position.Top} style={{ background: "#6366f1" }} />
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <User style={{ height: "16px", width: "16px", color: "#8b5cf6" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Assign to Person</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.assignedTo && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
          {data.assignedTo}
        </div>
      )}
      {data.dueInHours && (
        <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "2px" }}>
          Due in {data.dueInHours} hours
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

PersonNode.displayName = "PersonNode";

export default PersonNode;