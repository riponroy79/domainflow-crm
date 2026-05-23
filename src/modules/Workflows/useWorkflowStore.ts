import { create } from 'zustand';
import { temporal } from 'zundo';
import { addEdge, applyNodeChanges, applyEdgeChanges, Connection, EdgeChange, NodeChange, Edge, Node } from '@xyflow/react';
import { WorkflowNode, WorkflowEdge, WorkflowStepConfig } from '@/types';
import dagre from 'dagre';

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  
  // Actions
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  
  addNode: (type: WorkflowStepConfig['type'], position: { x: number; y: number }) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNode['data']>) => void;
  deleteNode: (id: string) => void;
  
  layoutNodes: () => void;
  validateLoops: () => { isValid: boolean; warnings: string[] };
}

// Default empty configs to generate based on type
const getDefaultConfig = (type: WorkflowStepConfig['type']): WorkflowStepConfig => {
  switch (type) {
    case 'Email': return { type, config: { to: '', subject: '', body: '' } };
    case 'Task': return { type, config: { title: '', priority: 'Medium' } };
    case 'Wait': return { type, config: { durationMinutes: 60 } };
    case 'StatusUpdate': return { type, config: { entityType: 'Lead', newStatus: '' } };
    case 'AssignSLA': return { type, config: { slaId: '' } };
    case 'AssignTo': return { type, config: { userId: '' } };
    case 'Condition': return { type, config: { logicalOperator: 'AND', rules: [] } };
    case 'UserInteraction': return { type, config: { message: '', options: [] } };
    case 'Form': return { type, config: { formId: '' } };
    case 'RequestReview': return { type, config: { routedTo: '', instructions: '' } };
    default: return { type: 'Wait', config: { durationMinutes: 0 } };
  }
};

export const useWorkflowStore = create<WorkflowState>()(
  temporal(
    (set, get) => ({
      nodes: [],
      edges: [],

      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),

      onNodesChange: (changes: NodeChange[]) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes as unknown as Node[]) as unknown as WorkflowNode[]
        });
      },

      onEdgesChange: (changes: EdgeChange[]) => {
        set({
          edges: applyEdgeChanges(changes, get().edges as unknown as Edge[]) as unknown as WorkflowEdge[]
        });
      },

      onConnect: (connection: Connection) => {
        set({
          edges: addEdge({ ...connection, type: 'smoothstep' }, get().edges as unknown as Edge[]) as unknown as WorkflowEdge[]
        });
      },

      addNode: (type, position) => {
        const newNode: WorkflowNode = {
          id: Math.random().toString(36).substr(2, 9),
          type,
          position,
          data: {
            label: `New ${type}`,
            stepConfig: getDefaultConfig(type),
            executionLimits: { maxLoopCount: 5 } // Default circuit breaker limit
          }
        };
        set({ nodes: [...get().nodes, newNode] });
      },

      updateNodeData: (id, data) => {
        set({
          nodes: get().nodes.map(node => {
            if (node.id === id) {
              return { ...node, data: { ...node.data, ...data } };
            }
            return node;
          })
        });
      },

      deleteNode: (id) => {
        set({
          nodes: get().nodes.filter(n => n.id !== id),
          edges: get().edges.filter(e => e.source !== id && e.target !== id)
        });
      },

      layoutNodes: () => {
        const { nodes, edges } = get();
        const dagreGraph = new dagre.graphlib.Graph();
        dagreGraph.setDefaultEdgeLabel(() => ({}));
        dagreGraph.setGraph({ rankdir: 'TB', ranksep: 100, nodesep: 150 });

        nodes.forEach((node) => {
          dagreGraph.setNode(node.id, { width: 250, height: 100 });
        });

        edges.forEach((edge) => {
          dagreGraph.setEdge(edge.source, edge.target);
        });

        dagre.layout(dagreGraph);

        const layoutedNodes = nodes.map((node) => {
          const nodeWithPosition = dagreGraph.node(node.id);
          return {
            ...node,
            position: {
              x: nodeWithPosition.x - 250 / 2,
              y: nodeWithPosition.y - 100 / 2,
            },
          };
        });

        set({ nodes: layoutedNodes });
      },

      validateLoops: () => {
        const { nodes, edges } = get();
        const warnings: string[] = [];
        
        // Build adjacency list
        const adj = new Map<string, string[]>();
        nodes.forEach(n => adj.set(n.id, []));
        edges.forEach(e => {
          if (adj.has(e.source)) {
            adj.get(e.source)!.push(e.target);
          }
        });

        // Detect strongly connected components (cycles) using simple DFS
        const visited = new Set<string>();
        const recStack = new Set<string>();

        const detectCycle = (nodeId: string) => {
          if (!visited.has(nodeId)) {
            visited.add(nodeId);
            recStack.add(nodeId);

            const neighbors = adj.get(nodeId) || [];
            for (const neighbor of neighbors) {
              if (!visited.has(neighbor) && detectCycle(neighbor)) {
                return true;
              } else if (recStack.has(neighbor)) {
                // Cycle detected
                const srcNode = nodes.find(n => n.id === nodeId);
                const tgtNode = nodes.find(n => n.id === neighbor);
                warnings.push(`Cycle detected between: "${srcNode?.data.label}" and "${tgtNode?.data.label}". Ensure limits are set.`);
                return true;
              }
            }
          }
          recStack.delete(nodeId);
          return false;
        };

        let hasCycles = false;
        for (const node of nodes) {
          if (!visited.has(node.id)) {
            if (detectCycle(node.id)) {
              hasCycles = true;
            }
          }
        }

        return { isValid: warnings.length === 0, warnings };
      }
    }),
    { limit: 50 } // undo/redo history limit
  )
);
