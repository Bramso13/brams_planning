"use client";

import { usePlanningStore } from "@/store/planningStore";
import { motion, AnimatePresence } from "framer-motion";

export function LoadingOverlay() {
  const { isLoading, statusMessage } = usePlanningStore();

  const visible = isLoading || !!statusMessage;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="max-w-md w-full mx-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-2xl p-6"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="h-10 w-10 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Travail en cours…
                </p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  {statusMessage || "Appel à l’API Linear, patiente un instant."}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


