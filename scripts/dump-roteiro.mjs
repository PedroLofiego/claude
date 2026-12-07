// Exporta o roteiro em JSON para o gerador do PDF offline (scripts/roteiro-pdf.py).
import { ROUTE_DAYS, ROUTE_UPDATED } from "../src/japan/routeData.js";
import { TRAIN_PLAN, TRAIN_PAY } from "../src/japan/trainsData.js";
import { STAYS, TRIP_RULES, EMERGENCY } from "../src/japan/tripData.js";

const days = ROUTE_DAYS.map((d) => ({
  n: d.n, date: d.date, title: d.title, sleep: d.sleep, tip: d.tip,
  slots: d.slots.map((s) => ({ time: s.time, kind: s.kind, what: s.what, map: s.map })),
  rides: (TRAIN_PLAN.find((t) => t.day === d.n)?.rides || []).map((r) => ({ ...r, payLabel: TRAIN_PAY[r.pay]?.label || "" })),
}));
const stays = STAYS.map((s) => ({ name: s.name, jp: s.nameJp, address: s.address, phone: s.phone, checkIn: s.checkIn, checkOut: s.checkOut }));
process.stdout.write(JSON.stringify({
  updated: ROUTE_UPDATED, days, stays,
  emergency: EMERGENCY.map((e) => `${e.label}: ${e.value}`),
  checklist: TRIP_RULES,
}));
