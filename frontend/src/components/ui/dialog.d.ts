import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

export const Dialog: typeof DialogPrimitive.Root;
export const DialogPortal: typeof DialogPrimitive.Portal;
export const DialogTrigger: typeof DialogPrimitive.Trigger;
export const DialogClose: typeof DialogPrimitive.Close;
export const DialogOverlay: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay> &
    React.RefAttributes<HTMLDivElement>
>;
export interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /**
   * Suppresses the default Radix close button rendered by `DialogContent`.
   * The runtime component (src/components/ui/dialog.jsx) already honors this
   * prop; declaring it here lets tsc, which reads this prebuilt shim and not
   * the JSDoc on the .jsx file, accept it on call sites that supply their own
   * custom close button (TestPreviewModal).
   */
  hideClose?: boolean;
}

export const DialogContent: React.ForwardRefExoticComponent<
  DialogContentProps & React.RefAttributes<HTMLDivElement>
>;
export const DialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export const DialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export const DialogTitle: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title> &
    React.RefAttributes<HTMLHeadingElement>
>;
export const DialogDescription: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description> &
    React.RefAttributes<HTMLParagraphElement>
>;