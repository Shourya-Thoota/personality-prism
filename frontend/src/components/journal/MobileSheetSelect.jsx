import React, { useState } from 'react';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Drawer, DrawerContent, DrawerTrigger, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import { Check, ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export default function MobileSheetSelect({
  value,
  onValueChange,
  options,
  placeholder = 'Select an option',
  triggerClassName = '',
  triggerId = undefined,
  title = 'Choose an option',
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.value === value);

  if (!isMobile) {
    return (
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={triggerId} className={triggerClassName}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(o => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button
          type="button"
          id={triggerId}
          className={cn(
            "flex items-center justify-between w-full px-3 py-2 text-sm border border-input bg-transparent rounded-md",
            triggerClassName
          )}
        >
          <span className={current ? '' : 'text-muted-foreground'}>
            {current ? current.label : (placeholder || 'Select...')}
          </span>
          <ChevronDown className="w-4 h-4 opacity-50 ml-2" />
        </button>
      </DrawerTrigger>
      <DrawerContent className="max-h-[70vh]">
        <DrawerHeader className="text-center">
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <div className="px-3 pb-8 overflow-y-auto">
          {options.map(o => (
            <button
              key={o.value}
              type="button"
              onClick={() => { onValueChange(o.value); setOpen(false); }}
              className="flex items-center justify-between w-full py-3.5 px-3 text-left rounded-lg hover:bg-accent transition-colors active:bg-accent"
            >
              <span className="text-sm">{o.label}</span>
              {o.value === value && <Check className="w-4 h-4 text-terracotta" />}
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
