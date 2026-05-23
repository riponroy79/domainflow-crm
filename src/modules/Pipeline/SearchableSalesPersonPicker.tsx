import React, { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { User } from "@/types";

export function SearchableSalesPersonPicker({
  value,
  onChange,
  users,
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  users: User[];
  hasError?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between font-normal text-left px-4 py-6 h-12 rounded-xl text-base shadow-sm hover:border-slate-300 transition-all duration-300",
            !value && "text-muted-foreground",
            hasError ? "border-red-400 ring-2 ring-red-100 bg-red-50/20" : "border-slate-200",
          )}
        >
          {value
            ? users.find((user) => user.id === value)?.name || "Select Sales Person..."
            : "Select Sales Person..."}
          <ChevronsUpDown className="ml-2 h-5 w-5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[300px] p-0 shadow-2xl rounded-xl border-slate-200" align="start">
        <Command>
          <CommandInput placeholder="Search sales person..." />
          <CommandList>
            <CommandEmpty>No sales person found.</CommandEmpty>
            <CommandGroup>
              {users
                .map((user) => (
                  <CommandItem
                    key={user.id}
                    value={user.name}
                    onSelect={(currentValue) => {
                      onChange(user.id);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === user.id ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {user.name}
                  </CommandItem>
                ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
