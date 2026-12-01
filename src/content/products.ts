import type { Product, Look, ProcessStep, Textile } from "./types";

/**
 * CATÁLOGO REAL PUBLICABLE
 * Regla cero (boutique-content-model):
 * Sin productos comerciales confirmados por Judith, este arreglo permanece vacío.
 * Los datos ficticios para maquetación e inspección interactiva viven aislados en
 * `src/content/demo/fixtures.ts` con marca `fixture: "DEMO"`.
 */
export const products: Product[] = [];

export const looks: Look[] = [];

export const processSteps: ProcessStep[] = [];

export const textiles: Textile[] = [];
