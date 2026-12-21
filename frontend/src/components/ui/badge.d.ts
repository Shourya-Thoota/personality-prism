import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | null;
}

export const Badge: React.FC<BadgeProps>;
export function badgeVariants(options?: {
  variant?: BadgeProps["variant"];
  className?: string;
}): string;
