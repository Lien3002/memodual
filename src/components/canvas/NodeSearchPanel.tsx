"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useReactFlow } from "@xyflow/react";
import { useMindMapStore } from "@/store/mindMapStore";
import { BranchNodeData } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MapPin, ChevronRight, CornerDownRight } from "lucide-react";

interface SearchResult {
  nodeId: string;
  label: string;
  color: string;
  breadcrumb: { id: string; label: string; color: string }[];
}

export function NodeSearchPanel() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const nodes = useMindMapStore((s) => s.nodes);
  const edges = useMindMapStore((s) => s.edges);
  const setSelectedNodeId = useMindMapStore((s) => s.setSelectedNodeId);
  const { setCenter } = useReactFlow();

  // Build a parent map: childId -> parentId
  const parentMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const edge of edges) {
      map.set(edge.target, edge.source);
    }
    return map;
  }, [edges]);

  // Build breadcrumb for a node by traversing up the parent chain
  const getBreadcrumb = useCallback(
    (nodeId: string): { id: string; label: string; color: string }[] => {
      const trail: { id: string; label: string; color: string }[] = [];
      let currentId: string | undefined = nodeId;
      const visited = new Set<string>();

      while (currentId && !visited.has(currentId)) {
        visited.add(currentId);
        const node = nodes.find((n) => n.id === currentId);
        if (!node) break;

        const data = node.data as Record<string, unknown>;
        trail.unshift({
          id: node.id,
          label: (data.label as string) || "Sin nombre",
          color:
            node.type === "centralNode"
              ? "#6366f1"
              : (data as unknown as BranchNodeData).color || "#6366f1",
        });

        currentId = parentMap.get(currentId);
      }

      return trail;
    },
    [nodes, parentMap]
  );

  // Search results
  const results: SearchResult[] = useMemo(() => {
    if (!query.trim()) return [];

    const q = query.toLowerCase().trim();
    const matched: SearchResult[] = [];

    for (const node of nodes) {
      const data = node.data as Record<string, unknown>;
      const label = ((data.label as string) || "").toLowerCase();

      if (label.includes(q)) {
        const breadcrumb = getBreadcrumb(node.id);
        matched.push({
          nodeId: node.id,
          label: (data.label as string) || "Sin nombre",
          color:
            node.type === "centralNode"
              ? "#6366f1"
              : (data as unknown as BranchNodeData).color || "#6366f1",
          breadcrumb,
        });
      }
    }

    return matched;
  }, [query, nodes, getBreadcrumb]);

  // Navigate to a node
  const goToNode = useCallback(
    (nodeId: string) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return;

      // Zoom to the node's position
      setCenter(node.position.x + 60, node.position.y + 20, {
        zoom: 1.5,
        duration: 600,
      });

      setSelectedNodeId(nodeId);
    },
    [nodes, setCenter, setSelectedNodeId]
  );

  // Toggle open
  const toggleOpen = useCallback(() => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => inputRef.current?.focus(), 100);
      } else {
        setQuery("");
      }
      return next;
    });
  }, []);

  // Keyboard shortcut: Ctrl+F / Cmd+F
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        toggleOpen();
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, toggleOpen]);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative z-50">
      {/* Search toggle button */}
      <motion.button
        onClick={toggleOpen}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="search-toggle-btn"
        title="Buscar nodos (Ctrl+F)"
        style={{
          background: open ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.05)",
          border: `1px solid ${open ? "rgba(99,102,241,0.35)" : "rgba(255,255,255,0.08)"}`,
          color: open ? "#818cf8" : "rgba(255,255,255,0.5)",
        }}
      >
        <Search size={15} />
      </motion.button>

      {/* Search panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="search-panel"
          >
            {/* Input row */}
            <div className="search-input-row">
              <Search size={14} className="text-indigo-400/70 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar elementos…"
                className="search-input"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0"
                >
                  <X size={13} />
                </button>
              )}
              <div className="search-kbd">
                <kbd>Ctrl</kbd>
                <span className="text-white/20">+</span>
                <kbd>F</kbd>
              </div>
            </div>

            {/* Results */}
            {query.trim() && (
              <div className="search-results">
                {results.length === 0 ? (
                  <div className="search-empty">
                    <MapPin size={18} className="text-white/15 mb-1" />
                    <span className="text-white/25 text-xs">
                      No se encontraron elementos
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="search-count">
                      <span className="text-white/30 text-[10px] font-medium uppercase tracking-wider">
                        {results.length} resultado{results.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="search-results-list">
                      {results.map((result) => (
                        <motion.button
                          key={result.nodeId}
                          onClick={() => goToNode(result.nodeId)}
                          className="search-result-item"
                          whileHover={{ x: 2 }}
                          transition={{ duration: 0.15 }}
                        >
                          {/* Color dot */}
                          <div
                            className="search-result-dot"
                            style={{
                              background: result.color,
                              boxShadow: `0 0 8px ${result.color}55`,
                            }}
                          />

                          {/* Content */}
                          <div className="flex-1 min-w-0 text-left">
                            {/* Node label */}
                            <div className="search-result-label">
                              {highlightMatch(result.label, query)}
                            </div>

                            {/* Breadcrumb path */}
                            {result.breadcrumb.length > 1 && (
                              <div className="search-result-breadcrumb">
                                <CornerDownRight size={9} className="text-white/20 flex-shrink-0 mt-[1px]" />
                                <div className="flex items-center gap-0.5 flex-wrap">
                                  {result.breadcrumb.map((crumb, i) => (
                                    <span key={crumb.id} className="flex items-center gap-0.5">
                                      {i > 0 && (
                                        <ChevronRight
                                          size={8}
                                          className="text-white/15 flex-shrink-0"
                                        />
                                      )}
                                      <span
                                        className="search-crumb-tag"
                                        style={{
                                          background: `${crumb.color}15`,
                                          borderColor: `${crumb.color}30`,
                                          color: `${crumb.color}CC`,
                                        }}
                                      >
                                        {crumb.label}
                                      </span>
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Arrow */}
                          <ChevronRight size={12} className="text-white/15 flex-shrink-0" />
                        </motion.button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Highlight matching text */
function highlightMatch(text: string, query: string) {
  if (!query.trim()) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + query.length);
  const after = text.slice(idx + query.length);
  return (
    <>
      {before}
      <span className="text-indigo-300 font-bold">{match}</span>
      {after}
    </>
  );
}
