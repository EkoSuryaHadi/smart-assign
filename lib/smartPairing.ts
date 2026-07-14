import type { Worker } from "./types";

export function getWorkerStatus(score: number) {
  if (score >= 80) return "HIJAU" as const;
  if (score >= 50) return "KUNING" as const;
  return "MERAH" as const;
}

export function validateSmartPairing(selectedWorkers: Worker[]) {
  const hasRed = selectedWorkers.some((worker) => worker.status === "MERAH");
  const hasGreen = selectedWorkers.some((worker) => worker.status === "HIJAU");

  if (selectedWorkers.length === 0) {
    return {
      isValid: false,
      severity: "neutral" as const,
      message: "Pilih minimal satu pekerja untuk membuat Work Order."
    };
  }

  if (hasRed && !hasGreen) {
    return {
      isValid: false,
      severity: "blocked" as const,
      message: "DIBLOKIR: Pekerja Merah wajib didampingi minimal satu pekerja Hijau."
    };
  }

  if (hasRed && hasGreen) {
    return {
      isValid: true,
      severity: "warning" as const,
      message: "Valid: Pekerja Merah sudah didampingi pekerja Hijau. Pastikan briefing K3 dilakukan."
    };
  }

  return {
    isValid: true,
    severity: "safe" as const,
    message: "Valid: Komposisi tim memenuhi aturan Smart Pairing."
  };
}
