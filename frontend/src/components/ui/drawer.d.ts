import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";

export const Drawer: React.FC<React.ComponentProps<typeof DrawerPrimitive.Root>>;
export const DrawerPortal: typeof DrawerPrimitive.Portal;
export const DrawerTrigger: typeof DrawerPrimitive.Trigger;
export const DrawerClose: typeof DrawerPrimitive.Close;
export const DrawerOverlay: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay> &
    React.RefAttributes<HTMLDivElement>
>;
export const DrawerContent: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> &
    React.RefAttributes<HTMLDivElement>
>;
export const DrawerHeader: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export const DrawerFooter: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export const DrawerTitle: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title> &
    React.RefAttributes<HTMLHeadingElement>
>;
export const DrawerDescription: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description> &
    React.RefAttributes<HTMLParagraphElement>
>;
