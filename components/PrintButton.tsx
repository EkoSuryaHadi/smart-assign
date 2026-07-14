"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="print:hidden flex items-center gap-2 bg-[#1e40af] text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-blue-900/20 hover:bg-blue-800 transition-colors"
    >
      <Printer className="h-4 w-4" />
      Cetak PDF
    </button>
  );
}
