import * as React from "react";

type CardPart = React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>
>;

export const Card: CardPart;
export const CardHeader: CardPart;
export const CardFooter: CardPart;
export const CardTitle: CardPart;
export const CardDescription: CardPart;
export const CardContent: CardPart;
