import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Zap } from "lucide-react";

const ActionNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#a855f7";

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
        <Zap style={{ height: "16px", width: "16px", color: "#a855f7" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Action</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.action && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", fontFamily: "monospace" }}>{data.action}</div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

ActionNode.displayName = "ActionNode";

export default ActionNode;
