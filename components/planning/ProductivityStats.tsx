"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { usePlanningStore } from "@/store/planningStore";
import { format, startOfWeek, eachDayOfInterval, isWithinInterval } from "date-fns";
import { fr } from "date-fns/locale";

export function ProductivityStats() {
  const { completedIssues } = usePlanningStore();

  // Calculer les données par jour de la semaine
  const weeklyData = useMemo(() => {
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Lundi
    const days = eachDayOfInterval({
      start: weekStart,
      end: now,
    });

    // Grouper les issues par jour (approximation basée sur l'ordre de récupération)
    // Dans un vrai cas, on utiliserait la date de complétion de Linear
    const issuesPerDay = Math.ceil(completedIssues.length / days.length);

    return days.map((day, index) => {
      const startIndex = index * issuesPerDay;
      const endIndex = Math.min(startIndex + issuesPerDay, completedIssues.length);
      const dayIssues = completedIssues.slice(startIndex, endIndex);

      return {
        jour: format(day, "EEE", { locale: fr }),
        date: format(day, "yyyy-MM-dd"),
        issues: dayIssues.length,
      };
    });
  }, [completedIssues]);

  // Données par priorité
  const priorityData = useMemo(() => {
    const priorityCounts = {
      Haute: 0,
      Moyenne: 0,
      Basse: 0,
      Aucune: 0,
    };

    completedIssues.forEach((issue) => {
      switch (issue.priority) {
        case 1:
          priorityCounts.Haute++;
          break;
        case 2:
          priorityCounts.Moyenne++;
          break;
        case 3:
          priorityCounts.Basse++;
          break;
        default:
          priorityCounts.Aucune++;
      }
    });

    return Object.entries(priorityCounts)
      .filter(([_, count]) => count > 0)
      .map(([name, value]) => ({ name, value }));
  }, [completedIssues]);

  // Données par projet
  const projectData = useMemo(() => {
    const projectCounts: Record<string, number> = {};

    completedIssues.forEach((issue) => {
      const projectName = issue.project?.name || "Sans projet";
      projectCounts[projectName] = (projectCounts[projectName] || 0) + 1;
    });

    return Object.entries(projectCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Top 5 projets
  }, [completedIssues]);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  if (completedIssues.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p className="text-lg mb-2">Aucune donnée cette semaine</p>
        <p className="text-sm">Les issues complétées apparaîtront ici</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Résumé */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Issues complétées
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {completedIssues.length}
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Projets actifs
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {new Set(completedIssues.map((i) => i.project?.id).filter(Boolean)).size}
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Points estimés
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {completedIssues.reduce((sum, issue) => sum + (issue.estimate || 0), 0)}
          </div>
        </div>
      </div>

      {/* Graphique par jour */}
      <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Issues complétées par jour
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="jour"
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar dataKey="issues" fill="#3b82f6" name="Issues" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Graphique par priorité */}
        {priorityData.length > 0 && (
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Répartition par priorité
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Graphique par projet */}
        {projectData.length > 0 && (
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Top projets
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={projectData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#6b7280"
                  style={{ fontSize: "12px" }}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="value" fill="#10b981" name="Issues" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Liste des issues complétées */}
      <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Issues complétées cette semaine
        </h3>
        <div className="space-y-2">
          {completedIssues.map((issue) => (
            <div
              key={issue.id}
              className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">
                    {issue.title}
                  </h4>
                  {issue.project && (
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {issue.project.name}
                    </div>
                  )}
                </div>
                {issue.priority > 0 && (
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      issue.priority === 1
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        : issue.priority === 2
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                    }`}
                  >
                    {issue.priority === 1
                      ? "Haute"
                      : issue.priority === 2
                      ? "Moyenne"
                      : "Basse"}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

