import { Tabs as Primitive } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";
export function Tabs({ className, ...props }) {
  return (
    <Primitive.Root
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}
export function TabsList({ className, ...props }) {
  return (
    <Primitive.List
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
export function TabsTrigger({ className, ...props }) {
  return (
    <Primitive.Tab
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 py-1 text-sm font-medium data-active:bg-background data-active:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
export function TabsContent({ className, ...props }) {
  return (
    <Primitive.Panel className={cn("outline-none", className)} {...props} />
  );
}
