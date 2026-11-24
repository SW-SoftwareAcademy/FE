import type { ManagedShip, Passenger, ShipCountry } from "@/features/shipManage/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import { toDateKey } from "@/shared/components/ui/DatePickerSheet";

const dayFromToday = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
};

export const COUNTRY_INFO: Record<ArrivalCountry, ShipCountry> = {
  JP: { code: "JP", feeLabel: "개당 ₩2,000 구간 · 20개부터 ₩1,500", receiver: "일본 물류센터" },
  US: { code: "US", feeLabel: "개당 ₩6,000 구간 · 10개부터 ₩4,500", receiver: "미국 물류센터" },
  PH: { code: "PH", feeLabel: "개당 ₩4,500 구간 · 10개부터 ₩3,000", receiver: "필리핀 물류센터" },
};

const NICKNAMES = [
  "달빛여우",
  "minji_k",
  "까치발",
  "Haneul",
  "보름",
  "Yuki",
  "솔",
  "Grace",
  "Mina",
  "Sakura",
  "Leo",
  "Hana",
  "Ken",
  "Joy",
  "Rin",
  "Ami",
  "단풍",
  "Kai",
  "Noa",
  "별님",
  "Sora",
  "Emi",
];

interface Group {
  country: ArrivalCountry;
  people: number;
  quantity: number;
}

const buildPassengers = (prefix: string, groups: Group[], unpaid: number[] = []) => {
  const passengers: Passenger[] = [];
  groups.forEach(({ country, people, quantity }) => {
    const base = Math.floor(quantity / people);
    let extra = quantity - base * people;
    for (let i = 0; i < people; i += 1) {
      const index = passengers.length;
      const qty = base + (extra > 0 ? 1 : 0);
      if (extra > 0) extra -= 1;
      passengers.push({
        id: `${prefix}-${index}`,
        nickname: NICKNAMES[index % NICKNAMES.length],
        country,
        quantity: qty,
        boardedAt: `11월 ${3 + Math.floor(index / 3)}일`,
        paid: !unpaid.includes(index),
      });
    }
  });
  return passengers;
};

const countries = (...codes: ArrivalCountry[]) => codes.map((code) => COUNTRY_INFO[code]);

export const MANAGED_SHIPS: Record<string, ManagedShip> = {
  "ship-moon-rabbit": {
    id: "ship-moon-rabbit",
    status: "paying",
    price: 12000,
    maxPerPerson: 5,
    targetAmount: 240000,
    tiers: [],
    countries: countries("JP", "US"),
    passengers: buildPassengers(
      "moon",
      [
        { country: "JP", people: 14, quantity: 21 },
        { country: "US", people: 6, quantity: 9 },
      ],
      [0, 3, 6, 10, 12, 18],
    ),
    deadline: "2026-11-22",
    paymentDueLabel: "1일 14시간",
  },
  "ship-gat-postcard": {
    id: "ship-gat-postcard",
    status: "paying",
    price: 7000,
    maxPerPerson: 3,
    targetAmount: 140000,
    tiers: [],
    countries: countries("JP", "US"),
    passengers: buildPassengers(
      "gat",
      [
        { country: "JP", people: 15, quantity: 25 },
        { country: "US", people: 7, quantity: 10 },
      ],
      [2, 8, 16, 20],
    ),
    deadline: "2026-11-18",
    paymentDueLabel: "마감됨",
    paymentExpired: true,
  },
  "ship-hojakdo-sticker": {
    id: "ship-hojakdo-sticker",
    status: "made",
    price: 8000,
    maxPerPerson: 5,
    targetAmount: 240000,
    tiers: [],
    countries: countries("JP", "US"),
    passengers: buildPassengers("hojakdo", [
      { country: "JP", people: 13, quantity: 20 },
      { country: "US", people: 7, quantity: 10 },
    ]),
    deadline: "2026-11-08",
    launchDate: "11월 10일",
    expectedShipDate: "12월 2일",
    productionStartedAt: "11월 12일",
  },
  "ship-magpie-postcard": {
    id: "ship-magpie-postcard",
    status: "recruiting",
    price: 9000,
    maxPerPerson: 5,
    targetAmount: 270000,
    tiers: [
      { minQuantity: 10, price: 9000 },
      { minQuantity: 30, price: 8000 },
      { minQuantity: 50, price: 7000 },
    ],
    countries: countries("JP", "US"),
    passengers: buildPassengers("magpie", [
      { country: "JP", people: 8, quantity: 12 },
      { country: "US", people: 4, quantity: 6 },
    ]),
    deadline: dayFromToday(5),
  },
  "ship-dancheong-bookmark": {
    id: "ship-dancheong-bookmark",
    status: "recruiting",
    price: 3500,
    maxPerPerson: 10,
    targetAmount: 140000,
    tiers: [],
    countries: countries("JP", "PH"),
    passengers: buildPassengers("bookmark", [
      { country: "JP", people: 10, quantity: 14 },
      { country: "PH", people: 3, quantity: 4 },
    ]),
    deadline: dayFromToday(12),
  },
  "ship-dancheong-tiger": {
    id: "ship-dancheong-tiger",
    status: "paid",
    price: 10000,
    maxPerPerson: 5,
    targetAmount: 300000,
    tiers: [],
    countries: countries("JP", "US"),
    passengers: buildPassengers("tiger", [
      { country: "JP", people: 16, quantity: 22 },
      { country: "US", people: 6, quantity: 9 },
    ]),
    deadline: "2026-11-15",
    launchDate: "11월 20일",
    expectedShipDate: "12월 20일",
  },
  "ship-talchum-postcard": {
    id: "ship-talchum-postcard",
    status: "failed",
    price: 6000,
    maxPerPerson: 5,
    targetAmount: 200000,
    tiers: [],
    countries: countries("JP", "US"),
    passengers: buildPassengers("talchum", [
      { country: "JP", people: 7, quantity: 10 },
      { country: "US", people: 3, quantity: 4 },
    ]),
    deadline: "2026-11-22",
  },
  "ship-namsan-stand": {
    id: "ship-namsan-stand",
    status: "making",
    price: 15000,
    maxPerPerson: 3,
    targetAmount: 270000,
    tiers: [],
    countries: countries("JP", "US"),
    passengers: buildPassengers("namsan", [
      { country: "JP", people: 9, quantity: 12 },
      { country: "US", people: 4, quantity: 6 },
    ]),
    deadline: "2026-10-30",
    launchDate: "11월 1일",
    expectedShipDate: "12월 10일",
    productionStartedAt: "11월 5일",
  },
  "ship-palace-night": {
    id: "ship-palace-night",
    status: "shipped",
    price: 6000,
    maxPerPerson: 5,
    targetAmount: 180000,
    tiers: [],
    countries: countries("JP", "US", "PH"),
    passengers: buildPassengers("palace", [
      { country: "JP", people: 12, quantity: 18 },
      { country: "US", people: 5, quantity: 8 },
      { country: "PH", people: 2, quantity: 4 },
    ]),
    deadline: "2026-10-10",
    launchDate: "10월 12일",
    expectedShipDate: "11월 2일",
    productionStartedAt: "10월 14일",
  },
  "ship-norigae-keyring": {
    id: "ship-norigae-keyring",
    status: "shipped",
    price: 8000,
    maxPerPerson: 3,
    targetAmount: 96000,
    tiers: [],
    countries: countries("JP"),
    passengers: buildPassengers("norigae", [{ country: "JP", people: 8, quantity: 12 }]),
    deadline: "2026-09-28",
    launchDate: "9월 30일",
    expectedShipDate: "10월 20일",
    productionStartedAt: "10월 1일",
  },
};
