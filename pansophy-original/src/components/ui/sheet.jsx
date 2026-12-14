"use client";
import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { cva } from "class-variance-authority";
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const Sheet = SheetPrimitive.Root

const SheetTrigger = SheetPrimitive.Trigger

const SheetClose = SheetPrimitive.Close

const SheetPortal = SheetPrimitive.Portal

const SheetOverlay = React.forwardRef(({ className, ...props }, ref) => (
  <SheetPrimitive.Overlay
    className={cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
    ref={ref} />
))
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName

const sheetVariants = cva(
  "fixed z-50 gap-4 bg-background shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom:
          "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
        left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
        right:
          "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
      },
    },
    defaultVariants: {
      side: "right",
    },
  }
)

const sheetSafeAreaStyles = {
  top: {
    paddingTop: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-top, 0px))",
    paddingRight: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-right, 0px))",
    paddingBottom: "var(--sheet-padding, 1.5rem)",
    paddingLeft: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-left, 0px))",
  },
  bottom: {
    paddingTop: "var(--sheet-padding, 1.5rem)",
    paddingRight: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-right, 0px))",
    paddingBottom: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-bottom, 0px))",
    paddingLeft: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-left, 0px))",
  },
  left: {
    paddingTop: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-top, 0px))",
    paddingRight: "var(--sheet-padding, 1.5rem)",
    paddingBottom: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-bottom, 0px))",
    paddingLeft: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-left, 0px))",
  },
  right: {
    paddingTop: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-top, 0px))",
    paddingRight: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-right, 0px))",
    paddingBottom: "calc(var(--sheet-padding, 1.5rem) + env(safe-area-inset-bottom, 0px))",
    paddingLeft: "var(--sheet-padding, 1.5rem)",
  },
}

const sheetCloseSafeAreaStyles = {
  top: {
    top: "calc(1rem + env(safe-area-inset-top, 0px))",
    right: "calc(1rem + env(safe-area-inset-right, 0px))",
  },
  bottom: {
    top: "1rem",
    right: "calc(1rem + env(safe-area-inset-right, 0px))",
  },
  left: {
    top: "calc(1rem + env(safe-area-inset-top, 0px))",
    right: "1rem",
  },
  right: {
    top: "calc(1rem + env(safe-area-inset-top, 0px))",
    right: "calc(1rem + env(safe-area-inset-right, 0px))",
  },
}

const SheetContent = React.forwardRef(({ side = "right", className, children, style, ...props }, ref) => {
  const safeAreaStyle = sheetSafeAreaStyles[side] || sheetSafeAreaStyles.right;
  const closeSafeAreaStyle = sheetCloseSafeAreaStyles[side] || sheetCloseSafeAreaStyles.right;

  // Inline edge styles cannot be removed by a caller's Tailwind p-* class.
  // Callers that need a different design gutter can set --sheet-padding.
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={ref}
        className={cn(sheetVariants({ side }), className)}
        style={{ ...style, ...safeAreaStyle }}
        {...props}>
        <SheetPrimitive.Close
          className="absolute flex h-11 w-11 items-center justify-center rounded-full opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary md:h-auto md:w-auto md:rounded-sm"
          style={closeSafeAreaStyle}>
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
        {children}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
})
SheetContent.displayName = SheetPrimitive.Content.displayName

const SheetHeader = ({
  className,
  ...props
}) => (
  <div
    className={cn("flex flex-col space-y-2 text-center sm:text-left", className)}
    {...props} />
)
SheetHeader.displayName = "SheetHeader"

const SheetFooter = ({
  className,
  ...props
}) => (
  <div
    className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)}
    {...props} />
)
SheetFooter.displayName = "SheetFooter"

const SheetTitle = React.forwardRef(({ className, ...props }, ref) => (
  <SheetPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold text-foreground", className)}
    {...props} />
))
SheetTitle.displayName = SheetPrimitive.Title.displayName

const SheetDescription = React.forwardRef(({ className, ...props }, ref) => (
  <SheetPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props} />
))
SheetDescription.displayName = SheetPrimitive.Description.displayName

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
