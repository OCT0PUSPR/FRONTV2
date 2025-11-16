import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Clock } from "lucide-react";

const DelayNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#f59e0b";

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
        <Clock style={{ height: "16px", width: "16px", color: "#f59e0b" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Delay</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.delayAmount && data.delayUnit && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
          Wait {data.delayAmount} {data.delayUnit}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

DelayNode.displayName = "DelayNode";

export default DelayNode;