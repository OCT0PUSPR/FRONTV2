import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { AlertTriangle } from "lucide-react";

const EscalationNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#ef4444";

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
        <AlertTriangle style={{ height: "16px", width: "16px", color: "#ef4444" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Escalation</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.escalateAfterHours && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
          After {data.escalateAfterHours}h → {data.escalateTo || "Manager"}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

EscalationNode.displayName = "EscalationNode";

export default EscalationNode;