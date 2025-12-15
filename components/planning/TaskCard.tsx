"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import type { PlannedTask } from "@/lib/planning/types";
import { formatTime } from "@/lib/utils/time";
import { usePlanningStore } from "@/store/planningStore";
import { getLinearClient } from "@/lib/linear/client";
import {
  updateIssueState,
  getWorkflowStates,
  getAssignedIssues,
} from "@/lib/linear/queries";
import { getLastSyncTime, setCachedIssues } from "@/lib/cache/linearCache";
import { Button } from "@/components/ui/Button";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface TaskCardProps {
  task: PlannedTask;
  isDragging?: boolean;
}

export function TaskCard({ task, isDragging }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: task.id });

  const {
    apiKey,
    setIssues,
    setReviewIssues,
    setPlannedTasks,
    plannedTasks,
    setError,
    setLoading,
    setStatusMessage,
  } = usePlanningStore();
  const [isUpdating, setIsUpdating] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // On copie la logique de ReviewIssues, mais vers l'état "In Review"
  const handleMarkAsComplete = async () => {
    console.log("handleMarkAsComplete");

    setLocalError(null);
    setStatusMessage('Passage de la tâche en "In Review" dans Linear…');

    if (!apiKey) {
      setError("Clé API non configurée");
      setLocalError(
        "Clé API Linear manquante. Va dans la config et colle ta clé."
      );
      return;
    }

    setIsUpdating(true);
    setLoading(true);
    setError(null);

    try {
      const client = getLinearClient(apiKey);

      // Récupérer les états disponibles pour trouver précisément "In Review"
      setStatusMessage("Récupération des états Linear pour cette tâche…");
      const states = await getWorkflowStates(client);

      // 1. Match exact sur le nom "In Review"
      let reviewState = states.find(
        (s) => s.name.toLowerCase() === "in review"
      );

      // 2. Fallback : état de type "started" avec "review" dans le nom
      if (!reviewState) {
        reviewState = states.find((s) => {
          const name = s.name.toLowerCase();
          return s.type === "started" && name.includes("review");
        });
      }

      if (!reviewState) {
        const message = 'Impossible de trouver l’état "In Review" dans Linear';
        setError(message);
        setLocalError(message);
        console.error(
          "États Linear disponibles pour cette équipe:",
          states.map((s) => ({ name: s.name, type: s.type }))
        );
        return;
      }

      // Mettre à jour l'issue
      setStatusMessage('Mise à jour de l’issue vers "In Review"…');
      await updateIssueState(client, task.id, reviewState.id);

      // Rafraîchir les listes
      setStatusMessage("Rafraîchissement des listes Todo / Review…");
      const [todoIssues, reviewIssues] = await Promise.all([
        getAssignedIssues(client, "todo"),
        getAssignedIssues(client, "review"),
      ]);

      setIssues(todoIssues);
      setReviewIssues(reviewIssues);

      setStatusMessage("Mise à jour du cache local…");
      // Mettre à jour le cache
      const { completedIssues } = usePlanningStore.getState();
      setCachedIssues(todoIssues, reviewIssues, completedIssues);

      // Retirer la tâche du planning
      setStatusMessage("Nettoyage du planning local…");
      setPlannedTasks(plannedTasks.filter((t) => t.id !== task.id));
    } catch (error: any) {
      const message =
        typeof error?.message === "string"
          ? `Erreur Linear: ${error.message}`
          : "Erreur lors de la mise à jour de l'issue dans Linear";
      setError(message);
      setLocalError(message);
      console.error("Linear update error:", error);
    } finally {
      setIsUpdating(false);
      setLoading(false);
      setStatusMessage(null);
    }
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1:
        return "bg-red-100 border-red-300 dark:bg-red-900/30 dark:border-red-700";
      case 2:
        return "bg-yellow-100 border-yellow-300 dark:bg-yellow-900/30 dark:border-yellow-700";
      case 3:
        return "bg-blue-100 border-blue-300 dark:bg-blue-900/30 dark:border-blue-700";
      default:
        return "bg-gray-100 border-gray-300 dark:bg-gray-800 dark:border-gray-600";
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 1:
        return "Haute";
      case 2:
        return "Moyenne";
      case 3:
        return "Basse";
      default:
        return "Aucune";
    }
  };

  return (
    <>
      <motion.div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`
          p-4 rounded-lg border-2 cursor-move
          ${getPriorityColor(task.issue.priority)}
          hover:shadow-md transition-shadow
        `}
      >
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex-1">
            {task.issue.title}
          </h3>
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400 ml-2">
            {getPriorityLabel(task.issue.priority)}
          </span>
        </div>

        {task.issue.project && (
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
            {task.issue.project.name}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
          <span>
            {formatTime(task.startTime)} - {formatTime(task.endTime)}
          </span>
          <span>{Math.round(task.duration)} min</span>
        </div>

        {task.issue.dueDate && (
          <div className="mb-2 text-xs text-orange-600 dark:text-orange-400">
            Échéance: {new Date(task.issue.dueDate).toLocaleDateString("fr-FR")}
          </div>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            {(() => {
              const lastSync = getLastSyncTime();
              if (lastSync) {
                return (
                  <>
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span>
                      Sync:{" "}
                      {formatDistanceToNow(lastSync, {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </span>
                  </>
                );
              }
              return (
                <>
                  <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                  <span>Non synchronisé</span>
                </>
              );
            })()}
          </div>
        </div>
      </motion.div>

      <div className="mt-2">
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            console.log("onClick");
            handleMarkAsComplete();
          }}
          disabled={isUpdating}
          className="w-full"
        >
          {isUpdating ? "..." : "✓ Marquer comme terminé"}
        </Button>

        {localError && (
          <p className="mt-2 text-xs text-red-600 dark:text-red-400">
            {localError}
          </p>
        )}
      </div>
    </>
  );
}
