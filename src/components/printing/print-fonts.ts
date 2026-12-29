import { Cormorant_Garamond, Jost } from "next/font/google";

/** Faces used only inside the print mockups, so no other page loads them. */
const serif = Cormorant_Garamond({ variable: "--font-print-serif", subsets: ["latin"], weight: ["600"], display: "swap" });
const fine = Jost({ variable: "--font-print-fine", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const printFontVariables = `${serif.variable} ${fine.variable}`;
