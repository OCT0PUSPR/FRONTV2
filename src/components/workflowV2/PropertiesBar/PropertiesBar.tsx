import React, { useState, useEffect } from 'react';
import type { ChangeEvent } from 'react';
import { Node, Edge } from '@xyflow/react';
import { NodeType, NodeData, TriggerNodeData, ApprovalNodeData, ConditionNodeData, NotificationNodeData, EndNodeData, PersonNodeData, DocumentNodeData, EscalationNodeData, DelayNodeData } from '../../../../types';
import { X, Trash2, ArrowRight, ArrowLeft, Minus } from 'lucide-react';
import { AVAILABLE_USERS_AND_ROLES, NODE_COLORS } from '../../../../constants';
import { API_CONFIG } from '../../../config/api';
import { useAuth } from '../../../../context/auth';
import { CustomDropdown } from '../../NewCustomDropdown';
import { CustomInput } from '../../CusotmInput';
import { IOSCheckbox } from '../../IOSCheckbox';
import './PropertiesBar.css';

type PropertiesBarProps = {
  selectedNodes: Node<any>[];
  selectedEdges: Edge[];
  onUpdateNode: (nodeId: string, data: any) => void;
  onUpdateEdge?: (edgeId: string, data: any) => void;
  onDeleteNode?: (nodeId: string) => void;
  onDeleteEdge?: (edgeId: string) => void;
  onClose: () => void;
};

const EDGE_COLORS = ['#6b7280', '#f97316', '#ef4444', '#14b8a6', '#22c55e', '#3b82f6', '#6366f1', '#8b5cf6'];

export const PropertiesBar = ({
  selectedNodes,
  selectedEdges,
  onUpdateNode,
  onUpdateEdge,
  onDeleteNode,
  onDeleteEdge,
  onClose,
}: PropertiesBarProps) => {
  const selectedNode = selectedNodes.length === 1 ? selectedNodes[0] : null;
  const selectedEdge = selectedEdges.length === 1 ? selectedEdges[0] : null;
  const [nodeData, setNodeData] = useState<NodeData | null>(null);
  const [edgeData, setEdgeData] = useState<Edge | null>(null);
  const [people, setPeople] = useState<{ id: number; name: string }[]>([]);
  const { sessionId } = useAuth();

  // Use node data directly
  useEffect(() => {
    if (selectedNode) {
      setNodeData(selectedNode.data);
    } else {
      setNodeData(null);
    }
  }, [selectedNode]);

  // Sync edge data with selected edge
  useEffect(() => {
    if (selectedEdge) {
      setEdgeData(selectedEdge);
    } else {
      setEdgeData(null);
    }
  }, [selectedEdge]);

  useEffect(() => {
    const loadPeople = async () => {
      try {
        const res = await fetch(`${API_CONFIG.BACKEND_BASE_URL}/workflow/users`);
        if (!res.ok) throw new Error('Failed to load users');
        const json = await res.json();
        const list = Array.isArray(json?.users) ? json.users : [];
        const mapped = list
          .map((u: any) => ({ id: Number(u.id), name: String(u.name || '') }))
          .filter((u: any) => u.id && u.name);
        setPeople(mapped);
      } catch {
        setPeople(AVAILABLE_USERS_AND_ROLES.map((n, idx) => ({ id: idx + 1, name: n })));
      }
    };
    loadPeople();
  }, [sessionId]);

  if (!selectedNode && !selectedEdge) {
    return null;
  }

  // Get NodeType from node type
  const getNodeType = (): NodeType | null => {
    if (!selectedNode) return null;
    return selectedNode.type as NodeType;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!selectedNode || !nodeData) return;
    const { name, value } = e.target;
    const updatedData = { ...nodeData, [name]: value };
    setNodeData(updatedData);
    // Update in workflowV2 format
    onUpdateNode(selectedNode.id, { [name]: value });
  };

  const handleColorChange = (color: string) => {
    if (!selectedNode || !nodeData) return;
    const newColor = NODE_COLORS.find(c => c === color) || color;
    const updatedData = { ...nodeData, color: newColor } as NodeData;
    setNodeData(updatedData);
    onUpdateNode(selectedNode.id, { color: newColor });
  };

  const handleDeleteNode = () => {
    if (!selectedNode) return;
    if (onDeleteNode) {
      onDeleteNode(selectedNode.id);
    }
    onClose();
  };

  const renderSettings = () => {
    const nodeType = getNodeType();
    if (!nodeType || !nodeData) return null;

    switch (nodeType) {
      case NodeType.TRIGGER: {
        const triggerData = nodeData as Partial<TriggerNodeData>;
        // Get config from node data (stored in config field)
        const config = (triggerData as any).config || {};
        const triggerType = config.triggerType || triggerData.triggerType || 'update';
        const sourceEntity = config.sourceEntity || triggerData.sourceEntity || '';
        
        // Models list from models.js - format for display (spaces, capitalized) but save as-is
        const models = [
          "purchase.requisition", "purchase.order", "stock.quant", "stock.picking", "stock.move",
          "stock.lot", "stock.landed.cost", "stock.rule", "stock.route", "stock.warehouse",
          "stock.location", "product.template", "product.product", "stock.picking.batch",
          "mail.notification", "res.partner.title", "uom.category", "account.tax", "product.tag",
          "website", "pos.category", "product.category", "account.journal", "account.account",
          "account.move", "stock.putaway.rule", "stock.storage.category", "stock.package.type",
          "product.removal", "product.attribute.value", "product.attribute", "stock.picking.type",
          "product.supplierinfo", "mrp.production", "mrp.workorder", "mrp.workcenter",
          "project.project", "stock.move.line", "stock.scrap", "ir.actions.report",
          "delivery.carrier", "product.packaging", "delivery.price.rule", "res.country.state",
          "delivery.zip.prefix", "repair.order", "res.users", "repair.tags",
          "sale.order.line", "sale.order", "purchase.order.line", "res.device",
          "ir.model", "ir.module.category", "product.template.attribute.line"
        ];
        
        // Format model name for display: replace dots with spaces and capitalize first letter of each word
        const formatModelName = (model: string) => {
          return model
            .split('.')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        };
        
        // Get display value for entity dropdown
        const entityDisplayValue = sourceEntity ? `${sourceEntity}::${formatModelName(sourceEntity)}` : undefined;
        
        return (
          <>
            <CustomDropdown
              label="Trigger Type"
              values={['Create', 'Update', 'Delete']}
              type="single"
              defaultValue={triggerType}
              onChange={(val) => {
                const newTriggerType = String(val).toLowerCase();
                const updatedConfig = { ...config, triggerType: newTriggerType, sourceEntity };
                const updated = { ...triggerData, config: updatedConfig, triggerType: newTriggerType } as any;
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { config: updatedConfig, triggerType: newTriggerType });
              }}
              placeholder="Select trigger type..."
            />
            
            <CustomDropdown
              label="Entity Type"
              values={models.map(m => `${m}::${formatModelName(m)}`)}
              type="single"
              defaultValue={entityDisplayValue}
              onChange={(val) => {
                const str = String(val || '');
                const [modelName] = str.split('::');
                const updatedConfig = { ...config, triggerType, sourceEntity: modelName };
                const updated = { ...triggerData, config: updatedConfig, sourceEntity: modelName } as any;
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { config: updatedConfig, sourceEntity: modelName });
              }}
              placeholder="Select entity type..."
            />

            {(triggerData.triggerType === 'Product Updated' || triggerData.triggerType === 'Product Created') && (
              <div className="property-info-box">
                <h4>Trigger Conditions (Optional)</h4>
                <CustomInput
                  label="Field to Check"
                  type="text"
                  value={(triggerData as any).conditionField ?? ''}
                  onChange={(val) => {
                    const updated = { ...triggerData, conditionField: val } as any;
                    setNodeData(updated as NodeData);
                    onUpdateNode(selectedNode!.id, { conditionField: val });
                  }}
                  placeholder="e.g., lst_price, standard_price"
                />
                <label className="property-label">Operator</label>
                <select
                  name="conditionOperator"
                  value={(triggerData as any).conditionOperator ?? 'greater_than'}
                  onChange={handleInputChange}
                  className="property-select"
                >
                  <option value="equals">Equals (=)</option>
                  <option value="not_equals">Not Equals (≠)</option>
                  <option value="greater_than">Greater Than (&gt;)</option>
                  <option value="less_than">Less Than (&lt;)</option>
                  <option value="greater_than_or_equal">Greater Than or Equal (≥)</option>
                  <option value="less_than_or_equal">Less Than or Equal (≤)</option>
                </select>
                <CustomInput
                  label="Value"
                  type="text"
                  value={(triggerData as any).conditionValue ?? ''}
                  onChange={(val) => {
                    const updated = { ...triggerData, conditionValue: val } as any;
                    setNodeData(updated as NodeData);
                    onUpdateNode(selectedNode!.id, { conditionValue: val });
                  }}
                  placeholder="e.g., 1000"
                />
              </div>
            )}

            {triggerData.triggerType === 'Scheduled' && (
              <>
                <label className="property-label">Schedule Time</label>
                <input
                  type="time"
                  name="scheduleTime"
                  value={(triggerData as any).scheduleTime ?? '09:00'}
                  onChange={handleInputChange}
                  className="property-input"
                />
                <label className="property-label">Schedule Days</label>
                <div className="checkbox-container">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <IOSCheckbox
                      key={day}
                      checked={((triggerData as any).scheduleDays || []).includes(day)}
                      onChange={(checked) => {
                        const currentDays = (triggerData as any).scheduleDays || [];
                        const newDays = checked
                          ? [...currentDays, day]
                          : currentDays.filter((d: string) => d !== day);
                        const updated = { ...triggerData, scheduleDays: newDays };
                        setNodeData(updated as NodeData);
                        onUpdateNode(selectedNode!.id, { scheduleDays: newDays });
                      }}
                      label={day}
                      name={`scheduleDay-${day}`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        );
      }

      case NodeType.PERSON: {
        const personData = nodeData as Partial<PersonNodeData>;
        return (
          <>
            <CustomDropdown
              label="Assign To"
              values={people.map(p => `${p.id}::${p.name}`)}
              type="single"
              defaultValue={personData.assignedToId ? `${personData.assignedToId}::${personData.assignedTo || people.find(p=>p.id===personData.assignedToId)?.name || ''}` : undefined}
              onChange={(val) => {
                const str = String(val || '');
                const [idStr, name] = str.split('::');
                const id = Number(idStr);
                const finalName = name || people.find(p => p.id === id)?.name || '';
                const updated = { ...personData, assignedToId: id, assignedTo: finalName } as PersonNodeData;
                setNodeData(updated as unknown as NodeData);
                onUpdateNode(selectedNode!.id, { assignedToId: id, assignedTo: finalName } as any);
              }}
              placeholder="Select person..."
            />
            <CustomDropdown
              label="Task Priority"
              values={["Low","Medium","High","Urgent"]}
              type="single"
              defaultValue={personData.priority ?? 'Medium'}
              onChange={(val) => {
                const updated = { ...personData, priority: String(val) } as PersonNodeData;
                setNodeData(updated as unknown as NodeData);
                onUpdateNode(selectedNode!.id, { priority: String(val) } as any);
              }}
            />
            <CustomInput
              label="Due In (Hours)"
              type="number"
              value={String(personData.dueInHours ?? 24)}
              onChange={(val) => {
                const num = parseInt(val) || 24;
                const updated = { ...personData, dueInHours: num };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { dueInHours: num });
              }}
              placeholder="24"
            />
            <label className="property-label">Instructions</label>
            <textarea name="instructions" value={personData.instructions ?? ''} onChange={handleInputChange} className="property-textarea" placeholder="Task instructions..."/>
          </>
        );
      }

      case NodeType.APPROVAL: {
        const approvalData = nodeData as Partial<ApprovalNodeData>;
        return (
          <>
            <CustomDropdown
              label="Approval Type"
              values={['Sequential (One by One)', 'Parallel (All at Once)', 'Any (First to Respond)']}
              type="single"
              defaultValue={approvalData.approvalType === 'Sequential' ? 'Sequential (One by One)' : 
                          approvalData.approvalType === 'Parallel' ? 'Parallel (All at Once)' : 
                          approvalData.approvalType === 'Any' ? 'Any (First to Respond)' : 'Sequential (One by One)'}
              onChange={(val) => {
                const selected = String(val);
                let approvalType: 'Sequential' | 'Parallel' | 'Any' = 'Sequential';
                if (selected.includes('Parallel')) approvalType = 'Parallel';
                else if (selected.includes('Any')) approvalType = 'Any';
                const updated = { ...approvalData, approvalType };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { approvalType });
              }}
              placeholder="Select approval type..."
            />
            <CustomDropdown
              label="Approvers"
              values={people.map(p => `${p.id}::${p.name}`)}
              type="multi"
              defaultValue={(approvalData.approverIds ?? []).map(id => `${id}::${people.find(p=>p.id===id)?.name || ''}`)}
              onChange={(vals) => {
                const arr = Array.isArray(vals) ? vals : [];
                const ids = arr.map(v => Number(String(v).split('::')[0])).filter(Boolean);
                const names = people.filter(p => ids.includes(p.id)).map(p => p.name);
                const updatedData = { ...(approvalData as ApprovalNodeData), approverIds: ids, approvers: names } as NodeData;
                setNodeData(updatedData as NodeData);
                onUpdateNode(selectedNode!.id, { approverIds: ids, approvers: names } as any);
              }}
              placeholder="Select approvers..."
            />
            <CustomInput
              label="Required Approvals"
              type="number"
              value={String(approvalData.requiredApprovals ?? 1)}
              onChange={(val) => {
                const num = parseInt(val) || 1;
                const updated = { ...approvalData, requiredApprovals: num };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { requiredApprovals: num });
              }}
              placeholder="1"
            />
            <div style={{ marginTop: '12px' }}>
              <IOSCheckbox
                checked={approvalData.requireComments ?? false}
                onChange={(checked) => {
                  const updatedData = { ...approvalData, requireComments: checked };
                  setNodeData(updatedData as NodeData);
                  onUpdateNode(selectedNode!.id, { requireComments: checked });
                }}
                label="Require Comments"
                name="requireComments"
              />
            </div>
          </>
        );
      }

      case NodeType.CONDITION: {
        const conditionData = nodeData as Partial<ConditionNodeData>;
        return (
          <>
            <label className="property-label">Condition Type</label>
            <select
              name="conditionType"
              value={conditionData.conditionType ?? 'Field Value'}
              onChange={handleInputChange}
              className="property-select"
            >
              <option value="Field Value">Field Value</option>
              <option value="Approval Result">Approval Result</option>
              <option value="Amount">Amount</option>
              <option value="Custom Expression">Custom Expression</option>
            </select>
            <label className="property-label">Condition Expression</label>
            <textarea
              name="expression"
              value={conditionData.expression ?? ''}
              onChange={handleInputChange}
              className="property-textarea"
              placeholder="e.g., amount > 1000"
            />
          </>
        );
      }

      case NodeType.NOTIFICATION: {
        const notificationData = nodeData as Partial<NotificationNodeData>;
        return (
          <>
            <label className="property-label">Notification Type</label>
            <select name="notificationType" value={notificationData.notificationType ?? 'Email'} onChange={handleInputChange} className="property-select">
              <option value="Email">Email</option>
              <option value="In-App">In-App</option>
              <option value="SMS">SMS</option>
              <option value="All">All Channels</option>
            </select>
            <CustomInput
              label="Recipients"
              type="text"
              value={(notificationData.recipients ?? []).join(',')}
              onChange={(val) => {
                const values = val ? val.split(',').map(v => v.trim()) : [];
                const updatedData = { ...(notificationData as NotificationNodeData), recipients: values } as NodeData;
                setNodeData(updatedData as NodeData);
                onUpdateNode(selectedNode!.id, { recipients: values });
              }}
              placeholder="Comma-separated names"
            />
            <CustomInput
              label="Subject"
              type="text"
              value={notificationData.subject ?? ''}
              onChange={(val) => {
                const updated = { ...notificationData, subject: val };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { subject: val });
              }}
              placeholder="Notification subject"
            />
            <label className="property-label">Message</label>
            <textarea name="message" value={notificationData.message ?? ''} onChange={handleInputChange} className="property-textarea" placeholder="Notification message..."/>
          </>
        );
      }

      case NodeType.DOCUMENT: {
        const documentData = nodeData as Partial<DocumentNodeData>;
        return (
          <>
            <label className="property-label">Document Action</label>
            <select name="documentAction" value={documentData.documentAction ?? 'Review'} onChange={handleInputChange} className="property-select">
              <option value="Review">Review</option>
              <option value="Generate">Generate</option>
              <option value="Upload">Upload</option>
              <option value="Archive">Archive</option>
              <option value="Sign">Sign</option>
            </select>
            <label className="property-label">Template (if generating)</label>
            <CustomInput
              label="Template ID"
              type="text"
              value={documentData.templateId ?? ''}
              onChange={(val) => {
                const updated = { ...documentData, templateId: val };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { templateId: val });
              }}
              placeholder="Template ID"
            />
            <label className="property-label">Required Fields</label>
            <textarea name="requiredFields" value={(documentData.requiredFields ?? []).join(', ')} onChange={(e) => {
              const values = e.target.value ? e.target.value.split(',').map(v => v.trim()) : [];
              const updatedData = { ...documentData, requiredFields: values };
              setNodeData(updatedData as NodeData);
              onUpdateNode(selectedNode!.id, { requiredFields: values });
            }} className="property-textarea" placeholder="field1, field2, field3"/>
          </>
        );
      }

      case NodeType.ESCALATION: {
        const escalationData = nodeData as Partial<EscalationNodeData>;
        return (
          <>
            <CustomInput
              label="Escalate After (Hours)"
              type="number"
              value={String(escalationData.escalateAfterHours ?? 24)}
              onChange={(val) => {
                const num = parseInt(val) || 24;
                const updated = { ...escalationData, escalateAfterHours: num };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { escalateAfterHours: num });
              }}
              placeholder="24"
            />
            <label className="property-label">Escalate To</label>
            <select name="escalateTo" value={escalationData.escalateTo ?? ''} onChange={handleInputChange} className="property-select">
              <option value="">Select person...</option>
              {AVAILABLE_USERS_AND_ROLES.map(user => (
                <option key={user} value={user}>{user}</option>
              ))}
            </select>
            <label className="property-label">Escalation Action</label>
            <select name="escalationAction" value={escalationData.escalationAction ?? 'Notify'} onChange={handleInputChange} className="property-select">
              <option value="Notify">Notify Only</option>
              <option value="Reassign">Reassign Task</option>
              <option value="Skip">Skip Task</option>
              <option value="Cancel">Cancel Workflow</option>
            </select>
          </>
        );
      }

      case NodeType.DELAY: {
        const delayData = nodeData as Partial<DelayNodeData>;
        return (
          <>
            <CustomInput
              label="Delay Amount"
              type="number"
              value={String(delayData.delayAmount ?? 1)}
              onChange={(val) => {
                const num = parseInt(val) || 1;
                const updated = { ...delayData, delayAmount: num };
                setNodeData(updated as NodeData);
                onUpdateNode(selectedNode!.id, { delayAmount: num });
              }}
              placeholder="1"
            />
            <label className="property-label">Delay Unit</label>
            <select name="delayUnit" value={delayData.delayUnit ?? 'hours'} onChange={handleInputChange} className="property-select">
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
            </select>
            <label className="property-label">Description</label>
            <textarea name="delayDescription" value={delayData.delayDescription ?? ''} onChange={handleInputChange} className="property-textarea" placeholder="Why this delay is needed..."/>
          </>
        );
      }

      case NodeType.END: {
        const endData = nodeData as Partial<EndNodeData>;
        return (
          <>
            <label className="property-label">Outcome</label>
            <select name="outcome" value={endData.outcome ?? 'Completed'} onChange={handleInputChange} className="property-select">
              <option value="Completed">Completed</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Failed">Failed</option>
            </select>
            <label className="property-label">Final Message</label>
            <textarea name="finalMessage" value={endData.finalMessage ?? ''} onChange={handleInputChange} className="property-textarea" placeholder="Workflow completion message..."/>
          </>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="properties-bar">
      <div className="properties-bar-header">
        <h3>Properties</h3>
        <button onClick={onClose} className="properties-bar-close">
          <X size={18} />
        </button>
      </div>

      <div className="properties-bar-content">
        {selectedNode && nodeData && (
          <>
            <div className="properties-section">
              <div className="properties-section-title">Basic Information</div>
              
              <div className="property-field">
                <label className="property-label">Label</label>
                <input
                  type="text"
                  className="property-input"
                  name="label"
                  value={nodeData?.label ?? ''}
                  onChange={handleInputChange}
                  placeholder="Enter label"
                />
              </div>

              <div className="property-field">
                <label className="property-label">Description</label>
                <textarea
                  className="property-textarea"
                  name="description"
                  value={(nodeData as any)?.description ?? ''}
                  onChange={handleInputChange}
                  placeholder="Enter description"
                  rows={3}
                />
              </div>

              <div className="property-field">
                <label className="property-label">Node Type</label>
                <input
                  type="text"
                  className="property-input"
                  value={selectedNode.type || ''}
                  disabled
                />
              </div>
            </div>

            <div className="properties-section">
              <div className="properties-section-title">Node Settings</div>
              {renderSettings()}
            </div>

            <div className="properties-section">
              <div className="properties-section-title">Appearance</div>
              <div className="property-field">
                <label className="property-label">Border Color</label>
                <div className="property-color-picker">
                  {NODE_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => handleColorChange(color)}
                      className={`property-color-button ${(nodeData as any)?.color === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="properties-section">
              <button onClick={handleDeleteNode} className="property-delete-button">
                <Trash2 size={16} />
                Delete Node
              </button>
            </div>
          </>
        )}

        {selectedEdge && edgeData && (
          <div className="properties-section">
            <div className="properties-section-title">Connection Settings</div>
            
            {/* Label */}
            <CustomInput
              label="Label"
                type="text"
              value={(edgeData.label as string) || ''}
              onChange={(val) => {
                const newLabel = val;
                const updatedEdge = { ...edgeData, label: newLabel };
                setEdgeData(updatedEdge);
                if (onUpdateEdge) {
                  onUpdateEdge(selectedEdge.id, { label: newLabel });
                }
              }}
              placeholder="Enter label"
            />

            {/* Animation */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Animation</label>
              <button
                onClick={() => {
                  const newAnimated = !edgeData.animated;
                  const updatedEdge = { ...edgeData, animated: newAnimated };
                  setEdgeData(updatedEdge);
                  if (onUpdateEdge) {
                    onUpdateEdge(selectedEdge.id, { animated: newAnimated });
                  }
                }}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  height: '24px',
                  width: '44px',
                  alignItems: 'center',
                  borderRadius: '9999px',
                  transition: 'background-color 0.2s',
                  backgroundColor: edgeData.animated ? '#3b82f6' : '#d1d5db',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    height: '16px',
                    width: '16px',
                    transform: edgeData.animated ? 'translateX(20px)' : 'translateX(4px)',
                    borderRadius: '9999px',
                    backgroundColor: 'white',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    transition: 'transform 0.2s',
                  }}
                />
              </button>
            </div>

            {/* Direction */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Direction</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => {
                    const newEdge = {
                      ...edgeData,
                      source: edgeData.target,
                      target: edgeData.source,
                      sourceHandle: edgeData.targetHandle,
                      targetHandle: edgeData.sourceHandle,
                    };
                    setEdgeData(newEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, {
                        source: newEdge.source,
                        target: newEdge.target,
                        sourceHandle: newEdge.sourceHandle,
                        targetHandle: newEdge.targetHandle,
                      });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Reverse direction"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  onClick={() => {
                    const newEdge = {
                      ...edgeData,
                      source: edgeData.source,
                      target: edgeData.target,
                      sourceHandle: edgeData.sourceHandle,
                      targetHandle: edgeData.targetHandle,
                    };
                    setEdgeData(newEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, {
                        source: newEdge.source,
                        target: newEdge.target,
                        sourceHandle: newEdge.sourceHandle,
                        targetHandle: newEdge.targetHandle,
                      });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Forward direction"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Start Marker */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Start Marker</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => {
                    const updatedEdge = { ...edgeData, markerStart: undefined };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { markerStart: undefined });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: `1px solid ${!edgeData.markerStart ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: !edgeData.markerStart ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="No arrow"
                >
                  <Minus size={16} />
                </button>
                <button
                  onClick={() => {
                    const markerStart = { type: 'arrow' as const, color: (edgeData.style as any)?.stroke || '#6b7280' };
                    const updatedEdge = { ...edgeData, markerStart };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { markerStart });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: `1px solid ${edgeData.markerStart ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: edgeData.markerStart ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Arrow start"
                >
                  <ArrowLeft size={16} />
                </button>
              </div>
            </div>

            {/* End Marker */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>End Marker</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => {
                    const updatedEdge = { ...edgeData, markerEnd: undefined };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { markerEnd: undefined });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: `1px solid ${!edgeData.markerEnd ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: !edgeData.markerEnd ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="No arrow"
                >
                  <Minus size={16} />
                </button>
                <button
                  onClick={() => {
                    const markerEnd = { type: 'arrowclosed' as const, color: (edgeData.style as any)?.stroke || '#6b7280' };
                    const updatedEdge = { ...edgeData, markerEnd };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { markerEnd });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: `1px solid ${edgeData.markerEnd ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: edgeData.markerEnd ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Arrow end"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Line Style */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Line Style</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <button
                  onClick={() => {
                    const updatedEdge = { ...edgeData, type: 'default' };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { type: 'default' });
                    }
                  }}
                  style={{
                    padding: '0.5rem',
                    border: `1px solid ${(edgeData.type === 'default' || !edgeData.type) ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: (edgeData.type === 'default' || !edgeData.type) ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                  }}
                  title="Bezier curve"
                >
                  <svg style={{ width: '100%', height: '20px' }} viewBox="0 0 60 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M 2 12 Q 15 2, 30 12 T 58 12" />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    const updatedEdge = { ...edgeData, type: 'step' };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { type: 'step' });
                    }
                  }}
                  style={{
                    padding: '0.5rem',
                    border: `1px solid ${edgeData.type === 'step' ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: edgeData.type === 'step' ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                  }}
                  title="Step line"
                >
                  <svg style={{ width: '100%', height: '20px' }} viewBox="0 0 60 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M 2 12 L 20 12 L 20 6 L 40 6 L 40 12 L 58 12" />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    const updatedEdge = { ...edgeData, type: 'straight' };
                    setEdgeData(updatedEdge);
                    if (onUpdateEdge) {
                      onUpdateEdge(selectedEdge.id, { type: 'straight' });
                    }
                  }}
                  style={{
                    padding: '0.5rem',
                    border: `1px solid ${edgeData.type === 'straight' ? '#9ca3af' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    backgroundColor: edgeData.type === 'straight' ? '#f3f4f6' : 'white',
                    cursor: 'pointer',
                  }}
                  title="Straight line"
                >
                  <svg style={{ width: '100%', height: '20px' }} viewBox="0 0 60 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="2" y1="12" x2="58" y2="12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Stroke Width */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Stroke Width</label>
              <input
                type="range"
                min="1"
                max="10"
                value={(edgeData.style as any)?.strokeWidth || 2}
                onChange={(e) => {
                  const strokeWidth = parseInt(e.target.value);
                  const newStyle = { ...(edgeData.style || {}), strokeWidth };
                  const updatedEdge = { ...edgeData, style: newStyle };
                  setEdgeData(updatedEdge);
                  if (onUpdateEdge) {
                    onUpdateEdge(selectedEdge.id, { style: newStyle });
                  }
                }}
                style={{ width: '100%', height: '8px', borderRadius: '0.5rem', cursor: 'pointer' }}
              />
              <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', marginTop: '0.25rem' }}>
                {(edgeData.style as any)?.strokeWidth || 2}px
              </div>
            </div>

            {/* Color */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="property-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Color</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {EDGE_COLORS.map((color) => {
                  const currentColor = (edgeData.style as any)?.stroke || '#6b7280';
                  return (
                    <button
                      key={color}
                      onClick={() => {
                        const newStyle = { ...(edgeData.style || {}), stroke: color };
                        const updatedEdge = { ...edgeData, style: newStyle };
                        setEdgeData(updatedEdge);
                        if (onUpdateEdge) {
                          onUpdateEdge(selectedEdge.id, { style: newStyle });
                        }
                      }}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '0.375rem',
                        border: `2px solid ${currentColor === color ? '#1f2937' : '#d1d5db'}`,
                        backgroundColor: color,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      title={color}
                    />
                  );
                })}
              </div>
            </div>

            {/* Delete Button */}
            {onDeleteEdge && (
              <button
                onClick={() => {
                  if (onDeleteEdge) {
                    onDeleteEdge(selectedEdge.id);
                  }
                }}
                style={{
                  width: '100%',
                  marginTop: '1rem',
                  padding: '0.75rem 1rem',
                  backgroundColor: '#fef2f2',
                  color: '#dc2626',
                  borderRadius: '0.5rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  fontWeight: '500',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#fee2e2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fef2f2';
                }}
              >
                <Trash2 size={16} />
                Delete Connection
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
