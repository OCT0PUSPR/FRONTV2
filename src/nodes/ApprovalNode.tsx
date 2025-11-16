import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Users } from "lucide-react";

const ApprovalNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#3b82f6";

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
        <Users style={{ height: "16px", width: "16px", color: "#3b82f6" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Approval</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.approvers && (
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
          {Array.isArray(data.approvers) ? data.approvers.join(", ") : data.approvers}
        </div>
      )}
      {data.mode && (
        <div style={{ fontSize: "12px", color: "#6b7280", textTransform: "capitalize" }}>{data.mode}</div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

ApprovalNode.displayName = "ApprovalNode";

export default ApprovalNode;
