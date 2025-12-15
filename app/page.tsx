"use client";

import { useEffect } from "react";
import { usePlanningStore } from "@/store/planningStore";
import { LinearAuth } from "@/components/linear/LinearAuth";
import { LinearSync } from "@/components/linear/LinearSync";
import { DailyPlanning } from "@/components/planning/DailyPlanning";
import { PlanningConfig } from "@/components/planning/PlanningConfig";
import { Tabs } from "@/components/planning/Tabs";
import { ReviewIssues } from "@/components/planning/ReviewIssues";
import { ProductivityStats } from "@/components/planning/ProductivityStats";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";

export default function Home() {
  const { apiKey, setApiKey, error, issues, activeTab } = usePlanningStore();

  // Charger la clé API depuis localStorage au démarrage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedKey = localStorage.getItem("linear_api_key");
      if (storedKey) {
        setApiKey(storedKey);
      }
    }
    if (process.env.NEXT_PUBLIC_API_KEY) {
      setApiKey(process.env.NEXT_PUBLIC_API_KEY);
    }
  }, [setApiKey, process.env.NEXT_PUBLIC_API_KEY]);

  if (!apiKey) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <LinearAuth />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <LoadingOverlay />
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Planning Quotidien
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Organisez votre journée avec Linear
            </p>
          </div>
          <PlanningConfig />
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200">
            {error}
          </div>
        )}

        <LinearSync />

        <Tabs />

        {activeTab === "todo" ? (
          issues.length > 0 ? (
            <DailyPlanning />
          ) : (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <p className="text-lg mb-2">Aucune tâche à faire</p>
              <p className="text-sm">
                Cliquez sur "Synchroniser" pour récupérer vos tâches depuis
                Linear
              </p>
            </div>
          )
        ) : activeTab === "review" ? (
          <ReviewIssues />
        ) : (
          <ProductivityStats />
        )}
      </div>
    </div>
  );
}
