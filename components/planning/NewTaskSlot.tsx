"use client";

import { useState } from "react";
import { formatTime } from "@/lib/utils/time";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { TimeSlot } from "@/lib/planning/types";
import { usePlanningStore } from "@/store/planningStore";
import { getLinearClient } from "@/lib/linear/client";
import { createIssue, getTeams } from "@/lib/linear/queries";

interface NewTaskSlotProps {
  slot: TimeSlot;
}

export function NewTaskSlot({ slot }: NewTaskSlotProps) {
  const { apiKey, setIssues, setError } = usePlanningStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [teams, setTeams] = useState<Array<{ id: string; name: string; key: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleOpenModal = async () => {
    if (!apiKey) return;

    setIsLoading(true);
    try {
      const client = getLinearClient(apiKey);
      const teamsList = await getTeams(client);
      setTeams(teamsList);
      if (teamsList.length > 0) {
        setSelectedTeamId(teamsList[0].id);
      }
      setIsModalOpen(true);
    } catch (error) {
      setError("Erreur lors du chargement des équipes");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateIssue = async () => {
    if (!apiKey || !title.trim() || !selectedTeamId) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    setIsLoading(true);
    try {
      const client = getLinearClient(apiKey);
      const newIssue = await createIssue(client, selectedTeamId, title, description);
      
      // Rafraîchir les issues
      const { getAssignedIssues } = await import("@/lib/linear/queries");
      const updatedIssues = await getAssignedIssues(client);
      setIssues(updatedIssues);

      setIsModalOpen(false);
      setTitle("");
      setDescription("");
    } catch (error) {
      setError("Erreur lors de la création de la tâche");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div
        className="border-2 border-dashed border-blue-400 dark:border-blue-500 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
        style={{ minHeight: "80px" }}
        onClick={handleOpenModal}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-blue-600 dark:text-blue-400 font-semibold mb-1">
              + Créer de nouvelles tâches
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Créer une nouvelle tâche"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateIssue} disabled={isLoading || !title.trim()}>
              {isLoading ? "Création..." : "Créer"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Équipe
            </label>
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Titre"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titre de la tâche"
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optionnelle)"
              rows={4}
              className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </Modal>
    </>
  );
}

