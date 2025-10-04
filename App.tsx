import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { JsonInput } from './components/JsonInput';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { NodeDetailsPanel } from './components/NodeDetailsPanel';
import type { Workflow, WorkflowNode, Connection, Position } from './types';
import { DEFAULT_WORKFLOW_JSON } from './constants';
import { DefaultIcon } from './components/icons';

function App(): React.ReactElement {
  const [jsonInput, setJsonInput] = useState<string>(DEFAULT_WORKFLOW_JSON);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);
  const [activeNodeIds, setActiveNodeIds] = useState<string[]>([]);
  const [activeConnectionIds, setActiveConnectionIds] = useState<string[]>([]);
  
  const executionPath = useMemo(() => {
    if (!workflow) return [];
    const path: { nodes: string[], connection: string | null }[] = [];
    const startNode = workflow.nodes.find(n => n.type.includes('start'));
    if (!startNode) return [];

    let currentNode = startNode;
    const visited = new Set<string>();

    for(let i = 0; i < workflow.nodes.length * 2; i++) { // Safety break
        if(visited.has(currentNode.id)) break;
        visited.add(currentNode.id);
        path.push({ nodes: [currentNode.id], connection: null });
        
        const outgoingConnections = workflow.connections.filter(c => c.source === currentNode.id);
        if (outgoingConnections.length > 0) {
            const nextConnection = outgoingConnections[0];
            const nextNode = workflow.nodes.find(n => n.id === nextConnection.target);
            
            path.push({ nodes: [], connection: `${nextConnection.source}-${nextConnection.target}` });
            
            if (nextNode) {
                currentNode = nextNode;
            } else {
                break;
            }
        } else {
            break;
        }
    }
    return path;
  }, [workflow]);

  useEffect(() => {
    if (!isSimulating || simulationStep >= executionPath.length) {
      if (isSimulating) { // Simulation finished
        setIsSimulating(false);
        setTimeout(() => { 
           setActiveNodeIds([]);
           setActiveConnectionIds([]);
        }, 1500);
      }
      return;
    }

    const timer = setTimeout(() => {
      const currentStep = executionPath[simulationStep];
      if (currentStep.connection) {
        setActiveConnectionIds(prev => [...prev, currentStep.connection!]);
        setActiveNodeIds([]);
      } else if (currentStep.nodes.length > 0) {
        setActiveNodeIds(currentStep.nodes);
      }
      setSimulationStep(prev => prev + 1);
    }, 700);

    return () => clearTimeout(timer);
  }, [isSimulating, simulationStep, executionPath]);

  const handleRunSimulation = () => {
    if (isSimulating) { // Reset
      setIsSimulating(false);
      setSimulationStep(0);
      setActiveNodeIds([]);
      setActiveConnectionIds([]);
    } else { // Start
      setSimulationStep(0);
      setActiveNodeIds([]);
      setActiveConnectionIds([]);
      setIsSimulating(true);
    }
  };


  const handleJsonChange = useCallback((newJson: string) => {
    setJsonInput(newJson);
    setSelectedNodeId(null);
    if(isSimulating) {
        handleRunSimulation(); 
    }
  }, [isSimulating]);

  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNodeId(prevId => (prevId === nodeId ? null : nodeId));
  }, []);

  const handleNodeMove = useCallback((nodeId: string, newPosition: Position) => {
    setWorkflow(prev => {
        if (!prev) return null;
        const newNodes = prev.nodes.map(node => 
            node.id === nodeId ? { ...node, position: newPosition } : node
        );
        return { ...prev, nodes: newNodes };
    });
  }, []);

  const handleAutoLayout = useCallback(() => {
    if (!workflow) return;

    const nodes = workflow.nodes;
    const connections = workflow.connections;
    const nodesById = new Map(nodes.map(n => [n.id, n]));

    const adj: Map<string, string[]> = new Map();
    const revAdj: Map<string, string[]> = new Map();
    const inDegree: Map<string, number> = new Map();

    nodes.forEach(node => {
        adj.set(node.id, []);
        revAdj.set(node.id, []);
        inDegree.set(node.id, 0);
    });

    connections.forEach(conn => {
        if (nodesById.has(conn.source) && nodesById.has(conn.target)) {
            adj.get(conn.source)!.push(conn.target);
            revAdj.get(conn.target)!.push(conn.source);
            inDegree.set(conn.target, (inDegree.get(conn.target) || 0) + 1);
        }
    });

    const queue: string[] = [];
    nodes.forEach(node => {
        if (inDegree.get(node.id) === 0) {
            queue.push(node.id);
        }
    });

    const layers: string[][] = [];
    while (queue.length > 0) {
        const layerSize = queue.length;
        const currentLayer: string[] = [];
        for (let i = 0; i < layerSize; i++) {
            const u = queue.shift()!;
            currentLayer.push(u);

            adj.get(u)?.forEach(v => {
                inDegree.set(v, inDegree.get(v)! - 1);
                if (inDegree.get(v) === 0) {
                    queue.push(v);
                }
            });
        }
        layers.push(currentLayer);
    }
    
    // Sort nodes in each layer based on their parents' position to reduce crossings
    layers.forEach((layer, i) => {
        if (i === 0) return;
        layer.sort((a, b) => {
            const parentsA = revAdj.get(a) || [];
            const parentsB = revAdj.get(b) || [];
            const avgParentIndexA = parentsA.reduce((sum, parentId) => sum + (layers[i - 1].indexOf(parentId)), 0) / (parentsA.length || 1);
            const avgParentIndexB = parentsB.reduce((sum, parentId) => sum + (layers[i - 1].indexOf(parentId)), 0) / (parentsB.length || 1);
            return avgParentIndexA - avgParentIndexB;
        });
    });

    const LAYER_SPACING_X = 500;
    const NODE_SPACING_Y = 200;

    const newPositions: Map<string, { x: number; y: number }> = new Map();

    layers.forEach((layer, layerIndex) => {
        const layerHeight = (layer.length - 1) * NODE_SPACING_Y;
        const startY = -layerHeight / 2;

        layer.forEach((nodeId, nodeIndex) => {
            const x = layerIndex * LAYER_SPACING_X;
            const y = startY + nodeIndex * NODE_SPACING_Y;
            newPositions.set(nodeId, { x, y });
        });
    });

    const newNodes = workflow.nodes.map(node => {
        const newPos = newPositions.get(node.id);
        return newPos ? { ...node, position: newPos } : node;
    });
    
    setWorkflow(prev => prev ? { ...prev, nodes: newNodes } : null);

  }, [workflow]);


  useEffect(() => {
    if (jsonInput.trim() === '') {
      setWorkflow(null);
      setError('JSON input cannot be empty.');
      return;
    }
    try {
      const parsed = JSON.parse(jsonInput);
      if (!parsed.nodes || !Array.isArray(parsed.nodes) || !parsed.connections) {
        throw new Error("Invalid workflow structure. 'nodes' and 'connections' are required.");
      }

      const nameToIdMap = new Map<string, string>();
      parsed.nodes.forEach((node: any) => {
        if (node.name && node.id) {
            nameToIdMap.set(node.name, node.id);
        }
      });

      const transformedNodes: WorkflowNode[] = parsed.nodes.map((node: any) => ({
        id: node.id,
        label: node.name,
        type: node.type,
        position: { x: node.position[0], y: node.position[1] },
        parameters: node.parameters,
      }));

      const transformedConnections: Connection[] = [];
      for (const sourceName in parsed.connections) {
        if (!nameToIdMap.has(sourceName)) continue;
        const sourceId = nameToIdMap.get(sourceName)!;
        const sourceNode = parsed.nodes.find((n: any) => n.name === sourceName);
        
        const connectionGroups = parsed.connections[sourceName];
        for (const groupName in connectionGroups) {
            const outputs = connectionGroups[groupName];
            if (!Array.isArray(outputs)) continue;

            outputs.forEach((outputGroup, outputIndex) => {
                if (!Array.isArray(outputGroup)) return;

                outputGroup.forEach((target: any) => {
                    if (!target.node || !nameToIdMap.has(target.node)) return;
                    const targetId = nameToIdMap.get(target.node)!;
                    
                    let label = groupName;
                    if (sourceNode && sourceNode.type.includes('.if')) {
                       label = outputIndex === 0 ? 'true' : 'false';
                    } else if (groupName === 'main' && outputs.length > 1) {
                       label = `output ${outputIndex + 1}`;
                    } else if (sourceNode && sourceNode.type.includes('loopOverItems') && groupName === 'main') {
                       label = 'each';
                    }

                    transformedConnections.push({
                        source: sourceId,
                        target: targetId,
                        label: label === 'main' ? undefined : label,
                    });
                });
            });
        }
      }

      setWorkflow({
        nodes: transformedNodes,
        connections: transformedConnections,
      });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON format. Please check syntax.');
      setWorkflow(null);
    }
  }, [jsonInput]);

  const selectedNode = useMemo(() => {
    return workflow?.nodes.find(node => node.id === selectedNodeId) || null;
  }, [selectedNodeId, workflow]);

  return (
    <div className="flex h-screen bg-[#0D0D0F] text-neutral-300 font-sans antialiased overflow-hidden">
      <aside className="w-[450px] flex-shrink-0 h-screen flex flex-col bg-[#161618] border-r border-neutral-800/50 shadow-2xl z-20">
        <header className="p-4 border-b border-neutral-800/50 flex-shrink-0">
          <h1 className="text-xl font-medium text-neutral-100 tracking-tight">Workflow Visualizer</h1>
          <p className="text-sm text-neutral-400">Paste a workflow to visualize its structure.</p>
        </header>
        
        <div className="flex-grow relative">
            <div className={`transition-all duration-500 absolute inset-0 ${selectedNode ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}>
                 <JsonInput value={jsonInput} onChange={handleJsonChange} error={error} />
            </div>
             <div className={`transition-all duration-500 absolute inset-0 ${selectedNode ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                {selectedNode && <NodeDetailsPanel node={selectedNode} onClose={() => handleNodeSelect(null)} />}
            </div>
        </div>

      </aside>
      
      <main className="flex-1 relative stealth-background">
        {workflow && !error ? (
          <WorkflowCanvas 
            workflow={workflow}
            selectedNodeId={selectedNodeId}
            onNodeSelect={handleNodeSelect}
            onNodeMove={handleNodeMove}
            isSimulating={isSimulating}
            onRunSimulation={handleRunSimulation}
            onAutoLayout={handleAutoLayout}
            activeNodeIds={activeNodeIds}
            activeConnectionIds={activeConnectionIds}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-neutral-500 p-8 rounded-2xl bg-black/20 border border-neutral-800/50">
              <div className="text-neutral-600 mx-auto w-12 h-12">
                 <DefaultIcon />
              </div>
              <h3 className="mt-4 font-medium text-neutral-300">Awaiting Valid Workflow</h3>
              <p className="mt-1 text-sm">Paste your JSON in the sidebar to begin.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;