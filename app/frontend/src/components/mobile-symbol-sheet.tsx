import type { Instrument } from "@corbi/domain";
import { X } from "lucide-react";
import { SymbolSelector } from "@/components/symbol-selector";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function MobileSymbolSheet({
  open,
  onOpenChange,
  instruments,
  selectedSymbol,
  onSelect,
  searchInputRef,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  instruments: Instrument[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  function handleSelect(symbol: string) {
    onSelect(symbol);
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader className="pr-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <SheetTitle>Symbols</SheetTitle>
            <SheetDescription>Filter and pick an instrument.</SheetDescription>
          </div>
          <SheetClose type="button" aria-label="Close symbol picker">
            <X className="size-4" aria-hidden />
          </SheetClose>
        </SheetHeader>
        <SymbolSelector
          embedded={true}
          instruments={instruments}
          selectedSymbol={selectedSymbol}
          onSelect={handleSelect}
          searchInputRef={searchInputRef}
        />
      </SheetContent>
    </Sheet>
  );
}
