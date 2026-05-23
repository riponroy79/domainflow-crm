import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CurrencySelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const currencies = [
    { code: "GBP", symbol: "£", label: "British Pound" },
    { code: "USD", symbol: "$", label: "US Dollar" },
    { code: "EUR", symbol: "€", label: "Euro" },
  ];

  return (
    <div className="flex gap-2">
      {currencies.map((c) => (
        <Button
          key={c.code}
          type="button"
          variant={value === c.code ? "default" : "outline"}
          className={cn(
            "flex-1 h-12 rounded-xl font-bold transition-all",
            value === c.code ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "hover:bg-indigo-50 border-slate-200"
          )}
          onClick={() => onChange(c.code)}
        >
          <span className="text-lg mr-2">{c.symbol}</span>
          {c.code}
        </Button>
      ))}
    </div>
  );
}
