"use client";

import { useState } from "react";
import { usePlanningStore } from "@/store/planningStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getLinearClient } from "@/lib/linear/client";
import { getCurrentUser } from "@/lib/linear/queries";

export function LinearAuth() {
  const { apiKey, setApiKey, setError, setLoading } = usePlanningStore();
  const [inputKey, setInputKey] = useState(apiKey || "");
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSave = async () => {
    if (!inputKey.trim()) {
      setError("Veuillez entrer une clé API");
      return;
    }

    setIsVerifying(true);
    setLoading(true);
    setError(null);

    try {
      const client = getLinearClient(inputKey);
      await getCurrentUser(client);
      setApiKey(inputKey);
      // Stocker dans localStorage pour persistance
      if (typeof window !== "undefined") {
        localStorage.setItem("linear_api_key", inputKey);
      }
    } catch (error) {
      setError("Clé API invalide. Veuillez vérifier votre clé.");
      console.error("Linear auth error:", error);
    } finally {
      setIsVerifying(false);
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputKey("");
    setApiKey(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("linear_api_key");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
        Configuration Linear
      </h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Entrez votre clé API personnelle Linear pour commencer. Vous pouvez la trouver dans{" "}
        <a
          href="https://linear.app/settings/api"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Paramètres → Compte → API
        </a>
      </p>
      <div className="space-y-4">
        <Input
          type="password"
          label="Clé API Linear"
          placeholder="lin_api_..."
          value={inputKey}
          onChange={(e) => setInputKey(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSave();
            }
          }}
        />
        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={isVerifying} className="flex-1">
            {isVerifying ? "Vérification..." : "Enregistrer"}
          </Button>
          {apiKey && (
            <Button variant="secondary" onClick={handleClear}>
              Effacer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

