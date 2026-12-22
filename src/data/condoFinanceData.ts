import type { FinanceBentoData } from "@/components/ui/finance-bento";

export function buildCondoFinanceData(): FinanceBentoData {
  const history = Array.from({ length: 36 }, (_, i) => {
    const t = i / 35;
    const d = new Date(2026, 9 - (35 - i), 1);
    const noise = (Math.sin(i * 12.9898 + 156.466) * 43758.5453) % 1;
    return {
      date: d.toISOString(),
      fiat: Math.round(38000 + t * 24000 + Math.sin(i * 0.9) * 2400),
      stocks: Math.round(62000 + t * 58000 + Math.sin(i * 0.55) * 3200 + noise * 1200),
      crypto: Math.max(
        12000,
        Math.round(18000 + t * 34000 + Math.sin(i * 0.8 + 1) * 4200)
      ),
    };
  });

  return {
    history,
    payments: [
      { name: "Portaria & Segurança 24h", date: "Dia 05", amount: 18400 },
      { name: "Manutenção Elevadores", date: "Dia 10", amount: 4200 },
      { name: "Energia & Água Áreas Comuns", date: "Dia 15", amount: 6150 },
    ],
    goals: [
      { name: "Revitalização do Hall & LED", progress: 0.72, target: 45000 },
      { name: "Modernização Portaria Facial", progress: 0.88, target: 28000 },
    ],
    cashflow: {
      months: ["Jul", "Ago", "Set", "Out", "Nov", "Dez"],
      income: [
        [4.8, 5.1, 5.4, 5.8, 5.5, 6.2],
        [4.2, 4.5, 4.7, 5.0, 4.8, 5.3],
        [3.6, 3.9, 4.1, 4.4, 4.2, 4.6],
      ],
      spending: [
        [3.1, 3.4, 3.8, 4.0, 3.5, 3.9],
        [2.8, 3.0, 3.3, 3.6, 3.2, 3.4],
        [2.4, 2.6, 2.9, 3.1, 2.8, 3.0],
      ],
    },
    crypto: [
      {
        name: "Fundo de Obras",
        symbol: "OBR",
        share: 0.56,
        change: "+4.2%",
        ohlc: [
          [66.1, 67.0, 65.8, 66.8],
          [66.8, 67.6, 66.5, 67.4],
          [67.4, 67.9, 66.9, 67.1],
          [67.1, 68.2, 67.0, 68.0],
          [68.0, 68.9, 67.8, 68.7],
          [68.7, 69.1, 68.1, 68.4],
          [68.4, 69.6, 68.3, 69.4],
        ],
      },
      {
        name: "Fundo de Manutenção",
        symbol: "MNT",
        share: 0.28,
        change: "+1.9%",
        ohlc: [
          [3.52, 3.58, 3.44, 3.47],
          [3.47, 3.55, 3.4, 3.53],
          [3.53, 3.56, 3.38, 3.41],
          [3.41, 3.5, 3.36, 3.48],
          [3.48, 3.51, 3.39, 3.43],
          [3.43, 3.49, 3.37, 3.46],
          [3.46, 3.52, 3.42, 3.51],
        ],
      },
      {
        name: "Fundo 13º & Encargos",
        symbol: "ENC",
        share: 0.16,
        change: "+3.1%",
        ohlc: [
          [142, 149, 139, 147],
          [147, 151, 141, 143],
          [143, 156, 142, 154],
          [154, 158, 147, 149],
          [149, 162, 148, 160],
          [160, 166, 155, 157],
          [157, 171, 156, 168],
        ],
      },
    ],
    stocks: {
      days: ["Seg", "Ter", "Qua", "Qui", "Sex"],
      values: [2.4, 1.8, 3.6, 2.2, 4.5],
    },
  };
}
