"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { Connection, MarkdownNode, Point } from "@/app/types";
interface GraphViewProps {
  nodes: MarkdownNode[];
  connections: Connection[];
  onNodeClick: (nodeId: string) => void;
  selectedNode: string | null;
  connectingFrom: string | null;
}

export function GraphView({
  nodes,
  connections,
  onNodeClick,
  selectedNode,
  connectingFrom,
}: GraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const miniMapRef = useRef<SVGSVGElement>(null);
  const mousePosition = useRef<Point>({ x: 0, y: 0 });
  const simulationRef = useRef<d3.Simulation<any, undefined> | null>(null);

  useEffect(() => {
    if (!svgRef.current || !miniMapRef.current) return;

    const svg = d3.select(svgRef.current);
    const miniMap = d3.select(miniMapRef.current);
    svg.selectAll("*").remove();
    miniMap.selectAll("*").remove();

    const width = svg.node()?.getBoundingClientRect().width || 1000;
    const height = svg.node()?.getBoundingClientRect().height || 800;
    const miniMapWidth = 200;
    const miniMapHeight = 150;

    // Create zoom behavior
    const zoom = d3
      .zoom()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
        updateMiniMap(event.transform);
      });

    svg.call(zoom as any);

    // Create container for all elements
    const container = svg.append("g");

    // Create the simulation with gentler forces
    const simulation = d3
      .forceSimulation(nodes as any)
      .force(
        "link",
        d3
          .forceLink(connections)
          .id((d: any) => d.id)
          .distance(150) // Increased distance between connected nodes
          .strength(0.5) // Reduced link strength for looser connections
      )
      .force(
        "charge", 
        d3.forceManyBody()
          .strength((d: any) => {
            // Connected nodes have weaker repulsion
            const isConnected = connections.some(
              (c: any) => c.source === d.id || c.target === d.id
            );
            return isConnected ? -100 : -50;
          })
          .distanceMax(300) // Limit repulsion range
      )
      .force(
        "center", 
        d3.forceCenter(width / 2, height / 2)
          .strength(0.05) // Gentle centering force
      )
      .force(
        "collision", 
        d3.forceCollide()
          .radius(40)
          .strength(0.7) // Softer collisions
      )
      .force(
        "bounds",
        () => {
          nodes.forEach((node: any) => {
            node.x = Math.max(40, Math.min(width - 40, node.x || width/2));
            node.y = Math.max(40, Math.min(height - 40, node.y || height/2));
          });
        }
      )
      .alphaDecay(0.01) // Slower decay for smoother transitions
      .velocityDecay(0.3); // Lower friction for smoother movement

    simulationRef.current = simulation;

    // Create the connections
    const link = container
      .append("g")
      .selectAll("line")
      .data(connections)
      .join("line")
      .attr("stroke", "#333")
      .attr("stroke-width", 1);

    // Create the nodes
    const node = container
      .append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("cursor", "pointer")
      .call(
        d3
          .drag<any, any>()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      );

    // Add circles to nodes
    node
      .append("circle")
      .attr("r", 6)
      .attr("fill", (d: any) => {
        if (d.id === selectedNode) return "#fff";
        if (d.id === connectingFrom) return "#666";
        return "#444";
      });

    // Add labels to nodes
    node
      .append("text")
      .attr("dx", 12)
      .attr("dy", 4)
      .text((d: any) => d.label)
      .attr("fill", "#fff")
      .attr("font-size", "14px");

    // Add click handlers
    node.on("click", (event: any, d: any) => {
      event.preventDefault();
      event.stopPropagation();
      onNodeClick(d.id);
    });

    // Connecting line when creating new connection
    if (connectingFrom) {
      const sourceNode = nodes.find((n) => n.id === connectingFrom);
      if (
        sourceNode &&
        sourceNode.x !== undefined &&
        sourceNode.y !== undefined
      ) {
        container
          .append("line")
          .attr("class", "connecting-line")
          .attr("x1", sourceNode.x)
          .attr("y1", sourceNode.y)
          .attr("x2", mousePosition.current.x)
          .attr("y2", mousePosition.current.y)
          .attr("stroke", "#666")
          .attr("stroke-width", 1)
          .attr("stroke-dasharray", "4");
      }
    }

    // Update positions on simulation tick with smooth transitions
    simulation.on("tick", () => {
      link
        .transition()
        .duration(50)
        .ease(d3.easeLinear)
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .transition()
        .duration(50)
        .ease(d3.easeLinear)
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);

      if (connectingFrom) {
        const sourceNode = nodes.find((n) => n.id === connectingFrom);
        if (
          sourceNode &&
          sourceNode.x !== undefined &&
          sourceNode.y !== undefined
        ) {
          svg
            .select(".connecting-line")
            .attr("x1", sourceNode.x)
            .attr("y1", sourceNode.y)
            .attr("x2", mousePosition.current.x)
            .attr("y2", mousePosition.current.y);
        }
      }
    });

    // Mouse move handler for connecting line
    svg.on("mousemove", (event: any) => {
      const [x, y] = d3.pointer(event);
      mousePosition.current = { x, y };
      if (connectingFrom) {
        svg.select(".connecting-line").attr("x2", x).attr("y2", y);
      }
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Create mini-map
    const miniMapContainer = miniMap.append("g");
    const miniMapRect = miniMap
      .append("rect")
      .attr("width", miniMapWidth)
      .attr("height", miniMapHeight)
      .attr("fill", "none")
      .attr("stroke", "#666");

    const miniMapNodes = miniMapContainer
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 2)
      .attr("fill", "#666");

    const miniMapLinks = miniMapContainer
      .selectAll("line")
      .data(connections)
      .join("line")
      .attr("stroke", "#333")
      .attr("stroke-width", 0.5);

    const viewportRect = miniMap
      .append("rect")
      .attr("fill", "none")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1);

    function updateMiniMap(transform: d3.ZoomTransform) {
      const miniMapScale = Math.min(
        miniMapWidth / width,
        miniMapHeight / height
      );
      miniMapContainer.attr("transform", `scale(${miniMapScale})`);

      miniMapNodes.attr("cx", (d: any) => d.x).attr("cy", (d: any) => d.y);

      miniMapLinks
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      const viewportWidth = width / transform.k;
      const viewportHeight = height / transform.k;
      const viewportX = -transform.x / transform.k;
      const viewportY = -transform.y / transform.k;

      viewportRect
        .attr("x", viewportX * miniMapScale)
        .attr("y", viewportY * miniMapScale)
        .attr("width", viewportWidth * miniMapScale)
        .attr("height", viewportHeight * miniMapScale);
    }

    // Initial update of mini-map
    updateMiniMap(d3.zoomIdentity);

    return () => {
      simulation.stop();
    };
  }, [nodes, connections, selectedNode, connectingFrom, onNodeClick]);

  return (
    <div className="relative w-full h-full">
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ background: "#000" }}
      />
      <svg
        ref={miniMapRef}
        className="absolute top-4 right-4 w-[200px] h-[150px]"
        style={{ background: "rgba(0, 0, 0, 0.5)" }}
      />
    </div>
  );
}
