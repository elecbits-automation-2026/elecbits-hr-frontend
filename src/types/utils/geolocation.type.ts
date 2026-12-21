export interface Fix {
  lat: number;
  lng: number;
  /** Browser's own error radius in metres (95% confidence). */
  accuracyM: number;
}
