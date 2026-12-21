import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

export const Tabs: typeof TabsPrimitive.Root;
export const TabsList: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> &
    React.RefAttributes<HTMLDivElement>
>;
export const TabsTrigger: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> &
    React.RefAttributes<HTMLButtonElement>
>;
export const TabsContent: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content> &
    React.RefAttributes<HTMLDivElement>
>;
