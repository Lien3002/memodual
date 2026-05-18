"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/authStore";
import { getUserMindMaps, createMindMap, deleteMindMap, updateMindMapStatus } from "@/services/firestore";
import {
  createGuestMindMap,
  getGuestMindMaps,
  deleteGuestMindMap,
  updateGuestMindMapStatus,
} from "@/services/localStorageService";
import { MindMapDocument } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Brain, LogOut, Calendar, Trash2, GripVertical, Sparkles, BookOpen, Trophy, Clock, User } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from "next/link";
import toast from "react-hot-toast";

// ─── Kanban Column Definitions ─────────────────────────────────────────────────

interface KanbanColumn {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  emptyText: string;
}

const KANBAN_COLUMNS: KanbanColumn[] = [
  {
    id: "nuevo",
    title: "Nuevo",
    icon: <Sparkles size={15} />,
    color: "#6366f1",
    emptyText: "Crea un mapa para empezar",
  },
  {
    id: "estudiando",
    title: "Estudiando",
    icon: <BookOpen size={15} />,
    color: "#4ECDC4",
    emptyText: "Arrastra mapas aquí",
  },
  {
    id: "repaso",
    title: "Repaso",
    icon: <Clock size={15} />,
    color: "#f59e0b",
    emptyText: "Mapas pendientes de repaso",
  },
  {
    id: "dominado",
    title: "Dominado",
    icon: <Trophy size={15} />,
    color: "#10b981",
    emptyText: "¡Tus logros aquí!",
  },
];

// ─── Dashboard Page ─────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, loading, guestMode, logoutGuest } = useAuthStore();
  const router = useRouter();
  const [maps, setMaps] = useState<MindMapDocument[]>([]);
  const [creating, setCreating] = useState(false);
  const [draggedMapId, setDraggedMapId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const isAuthenticated = !!user || guestMode;

  useEffect(() => {
    if (!loading && !isAuthenticated) router.push("/");
  }, [user, loading, guestMode, isAuthenticated, router]);

  useEffect(() => {
    if (guestMode) {
      setMaps(getGuestMindMaps());
    } else if (user) {
      getUserMindMaps(user.uid).then(setMaps).catch(console.error);
    }
  }, [user, guestMode]);

  const handleCreateMap = async () => {
    setCreating(true);
    try {
      const title = `Mapa ${new Date().toLocaleDateString("es", { day: "2-digit", month: "short" })}`;

      if (guestMode) {
        const mapId = createGuestMindMap(title);
        setMaps(getGuestMindMaps());
        toast.success("¡Mapa creado!");
        router.push(`/dashboard/map/${mapId}`);
      } else if (user) {
        const mapId = await createMindMap(user.uid, title);
        toast.success("¡Mapa creado!");
        router.push(`/dashboard/map/${mapId}`);
      }
    } catch {
      toast.error("Error al crear el mapa");
    } finally {
      setCreating(false);
    }
  };

  // Get the kanban status of a map, defaulting to "nuevo"
  const getMapStatus = useCallback((map: MindMapDocument): string => {
    return (map as unknown as { kanbanStatus?: string }).kanbanStatus || "nuevo";
  }, []);

  // Get maps for a specific column
  const getColumnMaps = useCallback(
    (columnId: string) => maps.filter((m) => getMapStatus(m) === columnId),
    [maps, getMapStatus]
  );

  // ── Drag & Drop handlers ──
  const handleDragStart = (mapId: string) => {
    setDraggedMapId(mapId);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (!draggedMapId) return;

    const map = maps.find((m) => m.mapId === draggedMapId);
    if (!map || getMapStatus(map) === columnId) {
      setDraggedMapId(null);
      return;
    }

    // Optimistic update
    setMaps((prev) =>
      prev.map((m) =>
        m.mapId === draggedMapId
          ? { ...m, kanbanStatus: columnId } as unknown as MindMapDocument
          : m
      )
    );
    setDraggedMapId(null);

    // Persist
    try {
      if (guestMode) {
        updateGuestMindMapStatus(draggedMapId, columnId);
      } else {
        await updateMindMapStatus(draggedMapId, columnId);
      }
    } catch {
      toast.error("Error al mover el mapa");
      // Revert
      if (guestMode) {
        setMaps(getGuestMindMaps());
      } else if (user) {
        getUserMindMaps(user.uid).then(setMaps);
      }
    }
  };

  const handleDeleteMap = async (mapId: string) => {
    try {
      if (guestMode) {
        deleteGuestMindMap(mapId);
        setMaps(getGuestMindMaps());
      } else {
        await deleteMindMap(mapId);
        setMaps((prev) => prev.filter((m) => m.mapId !== mapId));
      }
      toast.success("Mapa eliminado");
    } catch {
      toast.error("Error al eliminar");
    }
  };

  const handleLogout = () => {
    if (guestMode) {
      logoutGuest();
      router.push("/");
    } else {
      signOut(auth).then(() => router.push("/"));
    }
  };

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh flex flex-col">
      {/* Navbar */}
      <nav className="nav-glass sticky top-0 z-40 flex-none">
        <div className="w-full max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between relative">
          {/* Left: Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5 group z-10">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all group-hover:shadow-lg group-hover:shadow-indigo-500/20"
              style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}
            >
              <Brain size={16} className="text-white" />
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">MemoDual</span>
          </Link>

          {/* Center: Nuevo Mapa Button */}
          <div className="absolute left-1/2 -translate-x-1/2 z-10">
            <motion.button
              id="btn-create-map"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleCreateMap}
              disabled={creating}
              className="btn-primary flex items-center gap-2 px-5 py-2 rounded-xl font-semibold text-white text-sm shadow-lg shadow-indigo-500/20"
            >
              {creating ? (
                <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
              ) : (
                <Plus size={15} />
              )}
              Nuevo mapa
            </motion.button>
          </div>

          {/* Right: User Profile */}
          <div className="flex items-center gap-3 z-10">
            {guestMode ? (
              <>
                <div className="w-8 h-8 rounded-full ring-2 ring-white/10 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <User size={14} className="text-white" />
                </div>
                <span className="text-white/50 text-sm hidden sm:block font-medium">
                  Demo
                </span>
                <div className="text-[10px] text-amber-400/70 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 hidden sm:block">
                  Modo invitado
                </div>
              </>
            ) : (
              <>
                {user?.photoURL && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? "User"}
                    className="w-8 h-8 rounded-full ring-2 ring-white/10"
                  />
                )}
                <span className="text-white/50 text-sm hidden sm:block font-medium">
                  {user?.displayName?.split(" ")[0]}
                </span>
              </>
            )}
            <button
              onClick={handleLogout}
              className="text-white/30 hover:text-white/80 transition-colors p-2 rounded-lg hover:bg-white/5"
              title="Cerrar sesión"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </nav>

      {/* Kanban Board */}
      <main className="flex-1 overflow-x-auto">
        <div className="flex gap-4 p-6 min-h-[calc(100vh-56px)] max-w-[1600px] mx-auto">
          {KANBAN_COLUMNS.map((column) => {
            const columnMaps = getColumnMaps(column.id);
            const isOver = dragOverColumn === column.id;

            return (
              <div
                key={column.id}
                className="flex-1 min-w-[260px] flex flex-col"
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                {/* Column header */}
                <div className="flex items-center gap-2.5 mb-4 px-1">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${column.color}20`, color: column.color }}
                  >
                    {column.icon}
                  </div>
                  <span className="font-semibold text-white text-sm">{column.title}</span>
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded-full ml-auto"
                    style={{ background: `${column.color}15`, color: `${column.color}CC` }}
                  >
                    {columnMaps.length}
                  </span>
                </div>

                {/* Column body */}
                <div
                  className={`flex-1 rounded-2xl p-2.5 transition-all duration-200 flex flex-col gap-2.5 ${isOver
                      ? "bg-white/[0.04] ring-2 ring-dashed"
                      : "bg-white/[0.015]"
                    }`}
                  style={{
                    border: isOver ? `2px dashed ${column.color}44` : "2px dashed transparent",
                  }}
                >
                  <AnimatePresence mode="popLayout">
                    {columnMaps.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex-1 flex items-center justify-center min-h-[120px]"
                      >
                        <p className="text-white/15 text-xs text-center">{column.emptyText}</p>
                      </motion.div>
                    ) : (
                      columnMaps.map((map) => (
                        <KanbanCard
                          key={map.mapId}
                          map={map}
                          columnColor={column.color}
                          isDragging={draggedMapId === map.mapId}
                          onDragStart={() => handleDragStart(map.mapId)}
                          onDelete={() => handleDeleteMap(map.mapId)}
                        />
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

// ─── Kanban Card ─────────────────────────────────────────────────────────────────

function KanbanCard({
  map,
  columnColor,
  isDragging,
  onDragStart,
  onDelete,
}: {
  map: MindMapDocument;
  columnColor: string;
  isDragging: boolean;
  onDragStart: () => void;
  onDelete: () => void;
}) {
  const nodeCount = map.canvasState?.nodes?.length ?? 0;
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }

    onDelete();
    setConfirmDelete(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.5 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      draggable
      onDragStart={onDragStart}
      className={`group rounded-xl border transition-all cursor-grab active:cursor-grabbing ${isDragging ? "border-white/20 shadow-2xl" : "border-white/[0.06] hover:border-white/10"
        }`}
      style={{ background: "rgba(255,255,255,0.025)" }}
    >
      {/* Card header with drag handle */}
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-1">
        <GripVertical size={14} className="text-white/15 group-hover:text-white/30 transition-colors flex-shrink-0" />
        <Link href={`/dashboard/map/${map.mapId}`} className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-sm truncate hover:text-indigo-300 transition-colors">
            {map.title}
          </h3>
        </Link>
        <button
          onClick={handleDelete}
          className={`p-1 rounded-md transition-all flex-shrink-0 ${confirmDelete
              ? "bg-red-500/25 text-red-400"
              : "text-white/15 hover:text-red-400 hover:bg-red-500/15 opacity-0 group-hover:opacity-100"
            }`}
          title={confirmDelete ? "Confirmar eliminar" : "Eliminar mapa"}
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Confirm label */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3.5 overflow-hidden"
          >
            <span className="text-[10px] text-red-400">Clic de nuevo para confirmar</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card body */}
      <Link href={`/dashboard/map/${map.mapId}`}>
        <div className="px-3.5 pb-3 pt-1.5">
          {/* Mini preview */}
          <div
            className="w-full h-16 rounded-lg mb-2.5 flex items-center justify-center relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${columnColor}08, ${columnColor}04)` }}
          >
            <div className="relative">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${columnColor}AA, ${columnColor}55)`,
                  boxShadow: `0 0 12px ${columnColor}30`,
                }}
              >
                <Brain size={12} className="text-white/80" />
              </div>
              {/* Mini branch lines */}
              {[50, 130, 230, 320].slice(0, Math.min(nodeCount - 1, 4)).map((deg, i) => (
                <div
                  key={i}
                  className="absolute w-0.5 h-6 rounded-full"
                  style={{
                    background: `linear-gradient(to top, ${["#FF6B6B", "#4ECDC4", "#45B7D1", "#a855f7"][i]}88, transparent)`,
                    transformOrigin: "50% 100%",
                    transform: `rotate(${deg}deg) translateY(-100%)`,
                    left: "50%",
                    top: "50%",
                    marginLeft: "-1px",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Meta info */}
          <div className="flex items-center justify-between text-[11px] text-white/30">
            <span className="flex items-center gap-1">
              <div className="w-1 h-1 rounded-full" style={{ background: `${columnColor}66` }} />
              {nodeCount} nodos
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={9} />
              {formatDate(map.updatedAt)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(date: Date | unknown): string {
  try {
    const d = typeof (date as { toDate?: () => Date })?.toDate === "function"
      ? (date as { toDate: () => Date }).toDate()
      : new Date(date as string);
    return d.toLocaleDateString("es", { day: "2-digit", month: "short" });
  } catch {
    return "";
  }
}
