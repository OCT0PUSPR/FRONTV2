import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { StopCircle } from "lucide-react";

const EndNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#6b7280";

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
        <StopCircle style={{ height: "16px", width: "16px", color: "#6b7280" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>End</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.outcome && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", textTransform: "capitalize" }}>{data.outcome}</div>
      )}
    </div>
  );
});

EndNode.displayName = "EndNode";

export default EndNode;
