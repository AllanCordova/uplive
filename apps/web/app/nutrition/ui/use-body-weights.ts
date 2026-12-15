import { App } from "antd";
import { useState } from "react";
import type { NutritionServices } from "../composition";
import type { AdaptiveSuggestion, BodyWeightInput, BodyWeightLog } from "../domain/body-weight";

export function useBodyWeights(
  initialLogs: BodyWeightLog[],
  initialSuggestion: AdaptiveSuggestion | null,
  services: NutritionServices,
) {
  const { message } = App.useApp();
  const [logs, setLogs] = useState<BodyWeightLog[]>(initialLogs);
  const [suggestion, setSuggestion] = useState<AdaptiveSuggestion | null>(initialSuggestion);

  async function refreshWeights(asOfDate?: string) {
    const [nextLogs, nextSuggestion] = await Promise.all([
      services.listBodyWeights({ days: 90, endDate: asOfDate }),
      services.getAdaptiveSuggestion(asOfDate),
    ]);
    setLogs(nextLogs);
    setSuggestion(nextSuggestion);
  }

  async function upsertWeight(date: string, input: BodyWeightInput, asOfDate?: string) {
    await services.upsertBodyWeight(date, input);
    await refreshWeights(asOfDate);
    message.success("Weight saved");
  }

  async function deleteWeight(date: string, asOfDate?: string) {
    await services.deleteBodyWeight(date);
    await refreshWeights(asOfDate);
    message.success("Weight deleted");
  }

  return {
    logs,
    suggestion,
    refreshWeights,
    upsertWeight,
    deleteWeight,
  };
}
