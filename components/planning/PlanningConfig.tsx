"use client";

import { useState } from "react";
import { usePlanningStore } from "@/store/planningStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

export function PlanningConfig() {
  const { config, preferences, updateConfig, updatePreferences } = usePlanningStore();
  const [isOpen, setIsOpen] = useState(false);
  const [localConfig, setLocalConfig] = useState(config);
  const [localPrefs, setLocalPrefs] = useState(preferences);

  const handleSave = () => {
    updateConfig(localConfig);
    updatePreferences(localPrefs);
    setIsOpen(false);
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        ⚙️ Paramètres
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Configuration du planning"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave}>Enregistrer</Button>
          </>
        }
      >
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Horaires de travail
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Heure de début"
                type="time"
                value={localConfig.workDayStart}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, workDayStart: e.target.value })
                }
              />
              <Input
                label="Heure de fin"
                type="time"
                value={localConfig.workDayEnd}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, workDayEnd: e.target.value })
                }
              />
            </div>
            <div className="mt-4">
              <Input
                label="Pause entre les tâches (minutes)"
                type="number"
                min="0"
                value={localConfig.breakDuration}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    breakDuration: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Créneaux pour nouvelles tâches
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Seuil de tâches restantes"
                type="number"
                min="0"
                value={localConfig.newTaskSlotThreshold.remainingTasks}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    newTaskSlotThreshold: {
                      ...localConfig.newTaskSlotThreshold,
                      remainingTasks: parseInt(e.target.value) || 0,
                    },
                  })
                }
              />
              <Input
                label="Seuil d'heures restantes"
                type="number"
                min="0"
                step="0.5"
                value={localConfig.newTaskSlotThreshold.remainingHours}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    newTaskSlotThreshold: {
                      ...localConfig.newTaskSlotThreshold,
                      remainingHours: parseFloat(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Préférences de planification
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Méthode de tri
                </label>
                <select
                  value={localPrefs.prioritizeBy}
                  onChange={(e) =>
                    setLocalPrefs({
                      ...localPrefs,
                      prioritizeBy: e.target.value as "priority" | "deadline" | "mixed",
                    })
                  }
                  className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="mixed">Mixte (priorité + deadline)</option>
                  <option value="priority">Par priorité</option>
                  <option value="deadline">Par deadline</option>
                </select>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="autoSchedule"
                  checked={localPrefs.autoSchedule}
                  onChange={(e) =>
                    setLocalPrefs({ ...localPrefs, autoSchedule: e.target.checked })
                  }
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="autoSchedule"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Planification automatique
                </label>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}

