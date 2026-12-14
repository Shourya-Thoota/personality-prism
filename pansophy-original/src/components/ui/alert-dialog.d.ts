import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";

export const AlertDialog: typeof AlertDialogPrimitive.Root;
export const AlertDialogPortal: typeof AlertDialogPrimitive.Portal;
export const AlertDialogTrigger: typeof AlertDialogPrimitive.Trigger;
export const AlertDialogOverlay: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay> &
    React.RefAttributes<HTMLDivElement>
>;
export const AlertDialogContent: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content> &
    React.RefAttributes<HTMLDivElement>
>;
export const AlertDialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export const AlertDialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export const AlertDialogTitle: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title> &
    React.RefAttributes<HTMLHeadingElement>
>;
export const AlertDialogDescription: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description> &
    React.RefAttributes<HTMLParagraphElement>
>;
export const AlertDialogAction: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action> &
    React.RefAttributes<HTMLButtonElement>
>;
export const AlertDialogCancel: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel> &
    React.RefAttributes<HTMLButtonElement>
>;
