import { PaletteItem, Option } from '../../types/workflow';

// Shared properties for all nodes
export const sharedProperties = {
  label: {
    type: 'string',
    placeholder: 'Enter label',
  },
  description: {
    type: 'string',
    placeholder: 'Enter description',
  },
};

export const statusOptions: Option[] = [
  { label: 'Active', value: 'active' },
  { label: 'Draft', value: 'draft' },
  { label: 'Disabled', value: 'disabled' },
  { label: 'Archived', value: 'archived' },
];

// Trigger Node
export const triggerTypeOptions = {
  time: { label: 'Time-based Trigger', value: 'timeBasedTrigger', icon: 'Clock' },
  event: { label: 'Event-based Trigger', value: 'eventBasedTrigger', icon: 'Calendar' },
  conditional: { label: 'Conditional Trigger', value: 'conditionalTrigger', icon: 'ListChecks' },
  system: { label: 'System Trigger', value: 'systemTrigger', icon: 'Bell' },
} as const;

export const triggerNode: PaletteItem = {
  label: 'Trigger',
  description: 'Start the workflow',
  type: 'trigger',
  icon: 'Zap',
  defaultPropertiesData: {
    label: 'Trigger',
    description: 'Workflow trigger',
    type: 'timeBasedTrigger',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      type: {
        type: 'string',
        options: Object.values(triggerTypeOptions),
        placeholder: 'Select Trigger Type...',
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Action Node
export const actionTypeOptions = {
  email: { label: 'Send Email', value: 'sendEmail', icon: 'Mail' },
  updateRecord: { label: 'Update Record', value: 'updateRecord', icon: 'Upload' },
  api: { label: 'Make API Call', value: 'makeApiCall', icon: 'Webhook' },
  createRecord: { label: 'Create Record', value: 'createRecord', icon: 'Plus' },
  script: { label: 'Execute Script', value: 'executeScript', icon: 'Code' },
  document: { label: 'Create New Document', value: 'createNewDocument', icon: 'FileText' },
} as const;

export const actionNode: PaletteItem = {
  type: 'action',
  icon: 'PlayCircle',
  label: 'Action',
  description: 'Perform an action',
  defaultPropertiesData: {
    label: 'Action',
    description: 'Execute action',
    type: 'sendEmail',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      type: {
        type: 'string',
        options: Object.values(actionTypeOptions),
        placeholder: 'Select Action Type',
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Conditional Node
export const conditionalNode: PaletteItem = {
  type: 'conditional',
  icon: 'GitBranch',
  label: 'Conditional',
  description: 'Branch based on conditions',
  defaultPropertiesData: {
    label: 'Conditional',
    description: 'Conditional branch',
    condition: '',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      condition: {
        type: 'string',
        placeholder: 'Enter condition',
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Delay Node
export const delayTypeOptions = {
  fixed: { label: 'Fixed Delay', value: 'fixedDelay', icon: 'Clock' },
  until: { label: 'Wait Until', value: 'waitUntil', icon: 'Calendar' },
} as const;

export const delayNode: PaletteItem = {
  type: 'delay',
  icon: 'Timer',
  label: 'Delay',
  description: 'Wait before continuing',
  defaultPropertiesData: {
    label: 'Delay',
    description: 'Delay execution',
    type: 'fixedDelay',
    duration: 5,
    unit: 'minutes',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      type: {
        type: 'string',
        options: Object.values(delayTypeOptions),
      },
      duration: {
        type: 'number',
      },
      unit: {
        type: 'string',
        options: [
          { label: 'Seconds', value: 'seconds' },
          { label: 'Minutes', value: 'minutes' },
          { label: 'Hours', value: 'hours' },
          { label: 'Days', value: 'days' },
        ],
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Decision Node
export const decisionNode: PaletteItem = {
  type: 'decision',
  icon: 'Route',
  label: 'Decision',
  description: 'Multiple choice decision',
  templateType: 'decision-node' as any,
  defaultPropertiesData: {
    label: 'Decision',
    description: 'Decision point',
    branches: [],
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      branches: {
        type: 'array',
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Notification Node
export const notificationNode: PaletteItem = {
  type: 'notification',
  icon: 'Bell',
  label: 'Notification',
  description: 'Send a notification',
  defaultPropertiesData: {
    label: 'Notification',
    description: 'Send notification',
    channel: 'email',
    message: '',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      channel: {
        type: 'string',
        options: [
          { label: 'Email', value: 'email' },
          { label: 'SMS', value: 'sms' },
          { label: 'Push', value: 'push' },
        ],
      },
      message: {
        type: 'string',
        placeholder: 'Enter message',
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Approval Node
export const approvalNode: PaletteItem = {
  type: 'approval',
  icon: 'Users',
  label: 'Approval',
  description: 'Require approval',
  defaultPropertiesData: {
    label: 'Approval',
    description: 'Require approval',
    approvers: [],
    approvalType: 'Sequential',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      approvalType: {
        type: 'string',
        options: [
          { label: 'Sequential', value: 'Sequential' },
          { label: 'Parallel', value: 'Parallel' },
          { label: 'Any', value: 'Any' },
        ],
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Person Node
export const personNode: PaletteItem = {
  type: 'person',
  icon: 'User',
  label: 'Person',
  description: 'Assign to person',
  defaultPropertiesData: {
    label: 'Person',
    description: 'Assign task to person',
    assignedTo: '',
    priority: 'Medium',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      priority: {
        type: 'string',
        options: [
          { label: 'Low', value: 'Low' },
          { label: 'Medium', value: 'Medium' },
          { label: 'High', value: 'High' },
          { label: 'Urgent', value: 'Urgent' },
        ],
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Document Node
export const documentNode: PaletteItem = {
  type: 'document',
  icon: 'File',
  label: 'Document',
  description: 'Document action',
  defaultPropertiesData: {
    label: 'Document',
    description: 'Document action',
    documentAction: 'Review',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      documentAction: {
        type: 'string',
        options: [
          { label: 'Review', value: 'Review' },
          { label: 'Generate', value: 'Generate' },
          { label: 'Upload', value: 'Upload' },
          { label: 'Archive', value: 'Archive' },
          { label: 'Sign', value: 'Sign' },
        ],
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// Escalation Node
export const escalationNode: PaletteItem = {
  type: 'escalation',
  icon: 'UsersRound',
  label: 'Escalation',
  description: 'Escalate task',
  defaultPropertiesData: {
    label: 'Escalation',
    description: 'Escalate task',
    escalateAfterHours: 24,
    escalateTo: '',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      escalateAfterHours: {
        type: 'number',
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

// End Node
export const endNode: PaletteItem = {
  type: 'end',
  icon: 'CircleCheck',
  label: 'End',
  description: 'End workflow',
  defaultPropertiesData: {
    label: 'End',
    description: 'End workflow',
    outcome: 'Completed',
    status: 'active',
  },
  schema: {
    properties: {
      ...sharedProperties,
      outcome: {
        type: 'string',
        options: [
          { label: 'Completed', value: 'Completed' },
          { label: 'Approved', value: 'Approved' },
          { label: 'Rejected', value: 'Rejected' },
          { label: 'Cancelled', value: 'Cancelled' },
          { label: 'Failed', value: 'Failed' },
        ],
      },
      status: {
        type: 'string',
        options: statusOptions,
      },
    },
  },
};

export const paletteData: PaletteItem[] = [
  triggerNode,
  approvalNode,
  conditionalNode,
  notificationNode,
  actionNode,
  documentNode,
  escalationNode,
  delayNode,
  endNode,
];

