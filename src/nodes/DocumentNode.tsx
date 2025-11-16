import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { FileText } from "lucide-react";

const DocumentNode = memo(({ data }: { data: any }) => {
  const borderColor = data.color || "#06b6d4";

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
        <FileText style={{ height: "16px", width: "16px", color: "#06b6d4" }} />
        <div style={{ fontWeight: 600, fontSize: "14px" }}>Document</div>
      </div>
      <div style={{ fontSize: "12px", color: "#000000" }}>{data.label}</div>
      {data.documentAction && (
        <div style={{ 
          fontSize: "11px", 
          color: "#ffffff", 
          backgroundColor: "#06b6d4",
          padding: "2px 8px",
          borderRadius: "4px",
          marginTop: "4px",
          display: "inline-block",
          textTransform: "capitalize"
        }}>
          {data.documentAction}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: "#6366f1" }} />
    </div>
  );
});

DocumentNode.displayName = "DocumentNode";

export default DocumentNode;