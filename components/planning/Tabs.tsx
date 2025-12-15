"use client";

import { usePlanningStore } from "@/store/planningStore";
import { motion } from "framer-motion";

export function Tabs() {
  const { activeTab, setActiveTab, issues, reviewIssues, completedIssues } = usePlanningStore();

  return (
    <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
      <button
        onClick={() => setActiveTab("todo")}
        className={`
          px-4 py-2 font-medium text-sm transition-colors relative
          ${
            activeTab === "todo"
              ? "text-blue-600 dark:text-blue-400"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }
        `}
      >
        À faire
        {issues.length > 0 && (
          <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
            {issues.length}
          </span>
        )}
        {activeTab === "todo" && (
          <motion.div
            layoutId="activeTab"
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
            initial={false}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
      </button>
      <button
        onClick={() => setActiveTab("review")}
        className={`
          px-4 py-2 font-medium text-sm transition-colors relative
          ${
            activeTab === "review"
              ? "text-blue-600 dark:text-blue-400"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }
        `}
      >
        À revoir
        {reviewIssues.length > 0 && (
          <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
            {reviewIssues.length}
          </span>
        )}
        {activeTab === "review" && (
          <motion.div
            layoutId="activeTab"
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
            initial={false}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
      </button>
      <button
        onClick={() => setActiveTab("stats")}
        className={`
          px-4 py-2 font-medium text-sm transition-colors relative
          ${
            activeTab === "stats"
              ? "text-blue-600 dark:text-blue-400"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }
        `}
      >
        Statistiques
        {completedIssues.length > 0 && (
          <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
            {completedIssues.length}
          </span>
        )}
        {activeTab === "stats" && (
          <motion.div
            layoutId="activeTab"
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
            initial={false}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
      </button>
    </div>
  );
}

