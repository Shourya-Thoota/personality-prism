import * as React from "react";

type DivPart = React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>
>;

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "destructive" | null;
}

export const ToastProvider: DivPart;
export const ToastViewport: DivPart;
export const Toast: React.ForwardRefExoticComponent<
  ToastProps & React.RefAttributes<HTMLDivElement>
>;
export const ToastTitle: DivPart;
export const ToastDescription: DivPart;
export const ToastAction: DivPart;
export const ToastClose: React.ForwardRefExoticComponent<
  React.ButtonHTMLAttributes<HTMLButtonElement> & React.RefAttributes<HTMLButtonElement>
>;
