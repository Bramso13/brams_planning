"use client";

import { useEffect, useState } from "react";
import { usePlanningStore } from "@/store/planningStore";
import { getLinearClient } from "@/lib/linear/client";
import {
  getAssignedIssues,
  getCompletedIssuesThisWeek,
} from "@/lib/linear/queries";
import {
  getCachedIssues,
  setCachedIssues,
  isCacheValid,
  canSync,
  setLastSyncTime,
  getLastSyncTime,
} from "@/lib/cache/linearCache";
import { Button } from "@/components/ui/Button";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

export function LinearSync() {
  const {
    apiKey,
    issues,
    reviewIssues,
    completedIssues,
    setIssues,
    setReviewIssues,
    setCompletedIssues,
    setLastSyncTime,
    lastSyncTime,
    setLoading,
    setError,
    setSyncCooldown,
    syncCooldown,
    isLoading,
    setStatusMessage,
  } = usePlanningStore();

  const [isForced, setIsForced] = useState(false);

  // Charger depuis le cache au démarrage
  useEffect(() => {
    if (!apiKey || typeof window === "undefined") return;

    const cached = getCachedIssues();
    if (cached && isCacheValid(cached)) {
      setIssues(cached.issues);
      setReviewIssues(cached.reviewIssues);
      setCompletedIssues(cached.completedIssues);
      setLastSyncTime(new Date(cached.lastSync));
    } else if (cached) {
      // Cache expiré mais on charge quand même les données
      setIssues(cached.issues);
      setReviewIssues(cached.reviewIssues);
      setCompletedIssues(cached.completedIssues);
      setLastSyncTime(new Date(cached.lastSync));
    }
  }, [apiKey, setIssues, setReviewIssues, setCompletedIssues, setLastSyncTime]);

  // Gérer le cooldown
  useEffect(() => {
    if (syncCooldown <= 0) return;

    const interval = setInterval(() => {
      setSyncCooldown(Math.max(0, syncCooldown - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [syncCooldown, setSyncCooldown]);

  const syncIssues = async (force = false) => {
    if (!apiKey) {
      setError("Veuillez configurer votre clé API Linear");
      return;
    }

    // Vérifier le cooldown sauf si forcé
    if (!force && !canSync()) {
      const lastSync = getLastSyncTime();
      if (lastSync) {
        const remaining = Math.ceil(
          (2 * 60 * 1000 - (Date.now() - lastSync.getTime())) / 1000
        );
        setSyncCooldown(remaining);
        setError(
          `Veuillez attendre ${Math.ceil(
            remaining / 60
          )} minute(s) avant de synchroniser à nouveau`
        );
      }
      return;
    }

    // Vérifier le cache si pas forcé
    if (!force) {
      const cached = getCachedIssues();
      if (cached && isCacheValid(cached)) {
        setError(null);
        return; // Cache valide, pas besoin de sync
      }
    }

    setIsForced(force);
    setStatusMessage(
      force
        ? "Synchronisation forcée avec Linear en cours…"
        : "Synchronisation avec Linear en cours…"
    );
    setLoading(true);
    setError(null);

    try {
      setStatusMessage("Initialisation du client Linear…");
      const client = getLinearClient(apiKey);
      // Récupérer les issues todo, review et complétées
      setStatusMessage("Récupération de tes issues (Todo / Review / Done)…");
      const [todoIssues, reviewIssuesList, completedIssuesList] =
        await Promise.all([
          getAssignedIssues(client, "todo"),
          getAssignedIssues(client, "review"),
          getCompletedIssuesThisWeek(client),
        ]);

      // Mettre à jour le store
      const syncTime = new Date();
      setIssues(todoIssues);
      setReviewIssues(reviewIssuesList);
      setCompletedIssues(completedIssuesList);
      setLastSyncTime(syncTime);

      // Mettre en cache
      setCachedIssues(todoIssues, reviewIssuesList, completedIssuesList);
      setLastSyncTime(syncTime); // Mettre à jour le timestamp dans localStorage

      // Définir le cooldown
      setSyncCooldown(120); // 2 minutes
    } catch (error: any) {
      console.error("Sync error:", error);

      // Gérer les erreurs de rate limit
      if (error?.message?.includes("rate limit") || error?.status === 429) {
        const msg =
          "Rate limit atteint sur l’API Linear. Patiente quelques minutes avant de réessayer.";
        setError(msg);
        setStatusMessage(msg);
        setSyncCooldown(300); // 5 minutes de cooldown en cas de rate limit
      } else {
        const msg = "Erreur lors de la synchronisation avec Linear.";
        setError(msg);
        setStatusMessage(msg);
      }
    } finally {
      setLoading(false);
      setIsForced(false);
      setStatusMessage(null);
    }
  };

  const formatLastSync = () => {
    if (!lastSyncTime) return "Jamais";
    return formatDistanceToNow(lastSyncTime, {
      addSuffix: true,
      locale: fr,
    });
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Synchronisation Linear
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {lastSyncTime
              ? `Dernière sync: ${formatLastSync()}`
              : "Aucune synchronisation"}
          </p>
        </div>
        <div className="flex gap-2">
          {syncCooldown > 0 && (
            <span className="text-sm text-gray-500 dark:text-gray-400 self-center">
              {Math.ceil(syncCooldown / 60)} min
            </span>
          )}
          <Button
            onClick={() => syncIssues(false)}
            disabled={isLoading || !apiKey || syncCooldown > 0}
            variant="secondary"
          >
            {isLoading ? "Synchronisation..." : "Sync"}
          </Button>
          <Button
            onClick={() => syncIssues(true)}
            disabled={isLoading || !apiKey}
            variant="primary"
          >
            {isLoading ? "..." : "Forcer"}
          </Button>
        </div>
      </div>
    </div>
  );
}
