"use client";

import { useState } from "react";
import { usePlanningStore } from "@/store/planningStore";
import { getLinearClient } from "@/lib/linear/client";
import {
  updateIssueState,
  getWorkflowStates,
  getAssignedIssues,
  getCompletedIssuesThisWeek,
} from "@/lib/linear/queries";
import { setCachedIssues } from "@/lib/cache/linearCache";
import { Button } from "@/components/ui/Button";

export function ReviewIssues() {
  const {
    reviewIssues,
    completedIssues,
    apiKey,
    setReviewIssues,
    setIssues,
    setCompletedIssues,
    setError,
    setLoading,
    setStatusMessage,
  } = usePlanningStore();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleMarkAsDone = async (issueId: string) => {
    if (!apiKey) {
      setError("Clé API non configurée");
      return;
    }

    setUpdatingId(issueId);
    setLoading(true);
    setError(null);
    setStatusMessage('Passage de la tâche en "Done" dans Linear…');

    try {
      const client = getLinearClient(apiKey);

      // Récupérer les états disponibles pour trouver "Done"
      setStatusMessage("Récupération des états Linear pour cette tâche…");
      const states = await getWorkflowStates(client);
      const doneState = states.find(
        (s) => s.type === "completed" || s.name.toLowerCase().includes("done")
      );

      if (!doneState) {
        setError("État 'done' introuvable");
        return;
      }

      // Mettre à jour l'issue
      setStatusMessage('Mise à jour de l’issue vers "Done"…');
      await updateIssueState(client, issueId, doneState.id);

      // Rafraîchir les listes (todo, review, completed)
      setStatusMessage("Rafraîchissement des listes (Todo / Review / Done)…");
      const [todoIssues, reviewIssuesList, completedIssuesList] =
        await Promise.all([
          getAssignedIssues(client, "todo"),
          getAssignedIssues(client, "review"),
          getCompletedIssuesThisWeek(client),
        ]);

      setIssues(todoIssues);
      setReviewIssues(reviewIssuesList);
      setCompletedIssues(completedIssuesList);

      // Mettre à jour le cache
      setStatusMessage("Mise à jour du cache local…");
      setCachedIssues(todoIssues, reviewIssuesList, completedIssuesList);
    } catch (error: any) {
      const message =
        typeof error?.message === "string"
          ? `Erreur Linear: ${error.message}`
          : "Erreur lors de la mise à jour de l'issue";
      setError(message);
      console.error("Linear review error:", error);
    } finally {
      setUpdatingId(null);
      setLoading(false);
      setStatusMessage(null);
    }
  };

  if (reviewIssues.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p className="text-lg mb-2">Aucune issue à revoir</p>
        <p className="text-sm">
          Les issues en cours de review apparaîtront ici
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviewIssues.map((issue) => (
        <div
          key={issue.id}
          className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {issue.title}
              </h3>
              {issue.project && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {issue.project.name}
                </div>
              )}
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleMarkAsDone(issue.id)}
              disabled={updatingId === issue.id}
            >
              {updatingId === issue.id ? "..." : "Marquer comme fait"}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
