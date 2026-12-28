import * as React from "react";
import { Combobox as Primitive } from "@base-ui/react";
import { Check } from "lucide-react";
import { cn } from "cn";

const Combobox = Primitive.Root;

const ComboboxInput = React.forwardRef(function ComboboxInput(
  { className, ...props },
  ref,
) {
  return (
    <Primitive.Input
      ref={ref}
      className={cn(
        "h-9 w-full rounded-md border border-input bg-background px-3 text-base md:text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
});

function ComboboxContent({ className, children, ...props }) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner className="z-50">
        <Primitive.Popup
          className={cn(
            "max-h-72 min-w-(--anchor-width) overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
            className,
          )}
          {...props}
        >
          {children}
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}

const ComboboxList = Primitive.List;
const ComboboxEmpty = Primitive.Empty;

const ComboboxItem = React.forwardRef(function ComboboxItem(
  { className, children, ...props },
  ref,
) {
  return (
    <Primitive.Item
      ref={ref}
      className={cn(
        "flex cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <Primitive.ItemIndicator>
        <Check className="size-4" />
      </Primitive.ItemIndicator>
    </Primitive.Item>
  );
});

export {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
};
