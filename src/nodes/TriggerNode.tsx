import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { PlayCircle } from "lucide-react";

const TriggerNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#10b981";

  return (
    <div style={{
      padding: "12px 16px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      borderRadius: "8px",
      border: `2px solid ${borderColor}`,
      backgroundColor: "#ffffff",
      minWidth: "200px"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <PlayCircle style={{ height: "16px", width: "16px", color: "#10b981" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Trigger</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.triggerType && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>{data.triggerType}</div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

TriggerNode.displayName = "TriggerNode";

export default TriggerNode;
