import { formatInTimeZone } from "date-fns-tz";

export const COLOMBIA_TIMEZONE = "America/Bogota";

export const DEFAULT_ROOM_HOTEL_MAP: Record<string, string> = {
  "201": "Natural Sevgi",
  "202": "Natural Sevgi",
  "203": "Natural Sevgi",
  "204": "Natural Sevgi",
  "301": "Natural Sevgi",
  "302": "Natural Sevgi",
  "303": "Natural Sevgi",
  "304": "Natural Sevgi",
  "401": "Natural Sevgi",
  "402": "Natural Sevgi",
  "403": "Natural Sevgi",
  "404": "Natural Sevgi",
  "221": "Oporto 83",
  "222": "Oporto 83",
  "223": "Oporto 83",
  "224": "Oporto 83",
  "225": "Oporto 83",
  "321": "Oporto 83",
  "322": "Oporto 83",
  "323": "Oporto 83",
  "324": "Oporto 83",
  "325": "Oporto 83",
  "421": "Oporto 83",
  "423": "Oporto 83",
  "424": "Oporto 83",
  "000": "Oporto 83",
};

export interface RawUserRef {
  _id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface RawPayment {
  _id?: string;
  userId?: RawUserRef | string | null;
  concept?: string;
  typePayment?: string;
  reasonOfPay?: string;
  roomId?: string;
  cash?: number;
  timeTransaction?: string;
  createdAt?: Date | string;
}

export interface RawWithdraw {
  _id?: string;
  userId?: RawUserRef | string | null;
  concept?: string;
  typeWithdraw?: string;
  reasonOfWithdraw?: string;
  cash?: number;
  timeTransaction?: string;
  createdAt?: Date | string;
}

export interface RawControlIngreso {
  id?: number;
  bloque?: string;
  concepto?: string;
  medioPago?: string;
  valor?: number;
}

export interface RawControlEgreso {
  id?: number;
  concepto?: string;
  medioPago?: string;
  valor?: number;
}

export interface RawReceptionControl {
  _id?: string;
  fecha: string;
  userId?: RawUserRef | string | null;
  valorCajaInicio7AM?: number;
  valorCajaFinalDia?: number;
  ingresos?: RawControlIngreso[];
  egresos?: RawControlEgreso[];
  totales?: Record<string, any>;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface RawRoom {
  roomNumber?: string;
  hotel?: string;
}

export interface RawTraveler {
  _id?: string;
  roomNumber?: string;
  headquarters?: string;
  name?: string;
  amountPaid?: number;
  paymentMethod?: string;
  reservationLocation?: string;
  reservedNights?: number;
  date?: Date | string;
  arrivalTime?: string;
  user?: RawUserRef | string | null;
  createdAt?: Date | string;
}

export interface NormalizedTravelerRecord {
  hotel: string;
  roomNumber: string;
  roomLabel: string;
  travelerName: string;
  amount: number;
  method: string;
  rawMethod: string;
  reservationLocation: string;
  reservedNights: number;
  userName: string;
  arrivalTime: string;
  createdAtFormatted: string;
  isPendingDebt: boolean;
}

export type TravelerRoomMatchStatus =
  | "CONCUERDA"
  | "DIFERENCIA_MONTO"
  | "DIFERENCIA_MEDIO_PAGO"
  | "SOLO_EN_VIAJEROS"
  | "SOLO_EN_CAJA";

export interface TravelerRoomComparison {
  hotel: string;
  roomNumber: string;
  roomLabel: string;
  status: TravelerRoomMatchStatus;
  travelerTotal: number;
  cajaTotal: number;
  controlTotal: number | null;
  difference: number; // cajaTotal - travelerTotal
  travelerByMethod: Record<string, number>;
  cajaByMethod: Record<string, number>;
  travelerItems: NormalizedTravelerRecord[];
  cajaItems: NormalizedCajaIncome[];
  observations: string[];
}

export interface TravelerHotelSummary {
  hotel: string;
  travelerTotal: number;
  cajaTotal: number;
  difference: number;
  matchedRooms: number;
  discrepancyRooms: number;
  pendingDebtsCount: number;
  pendingDebtsTotal: number;
}

export interface TravelerReconciliation {
  concuerda: boolean;
  hasPendingDebts: boolean;
  hasControlReference: boolean;
  summary: {
    travelersPaidTotal: number;
    cajaRoomTotal: number;
    diferenciaCajaVsViajeros: number;
    cajaExcludedNonRoomTotal: number;
    pendingDebtsCount: number;
    pendingDebtsTotal: number;
    totalHabitacionesEvaluadas: number;
    habitacionesConcuerdan: number;
    habitacionesConDiferencia: number;
  };
  hotelSummaries: TravelerHotelSummary[];
  byMethod: MethodComparison[];
  pendingDebts: NormalizedTravelerRecord[];
  discrepancyRooms: TravelerRoomComparison[];
  matchedRooms: TravelerRoomComparison[];
}

export interface NormalizedCajaIncome {
  hotel: string;
  roomNumber: string;
  roomLabel: string;
  amount: number;
  method: string;
  rawMethod: string;
  concept: string;
  reasonOfPay: string;
  userName: string;
  timeTransaction: string;
}

export interface NormalizedControlIncome {
  hotel: string;
  roomNumber: string;
  roomLabel: string;
  amount: number;
  method: string;
  rawMethod: string;
  concepto: string;
  bloque: string;
}

export interface NormalizedCajaWithdraw {
  amount: number;
  method: string;
  rawMethod: string;
  concept: string;
  reasonOfWithdraw: string;
  userName: string;
  timeTransaction: string;
}

export interface NormalizedControlWithdraw {
  amount: number;
  method: string;
  rawMethod: string;
  concepto: string;
}

export type RoomMatchStatus =
  | "CONCUERDA"
  | "DIFERENCIA_MONTO"
  | "DIFERENCIA_MEDIO_PAGO"
  | "SOLO_EN_CAJA"
  | "SOLO_EN_CONTROL";

export interface RoomComparison {
  hotel: string;
  roomNumber: string;
  roomLabel: string;
  status: RoomMatchStatus;
  cajaTotal: number;
  controlTotal: number;
  difference: number; // cajaTotal - controlTotal
  cajaByMethod: Record<string, number>;
  controlByMethod: Record<string, number>;
  cajaItems: NormalizedCajaIncome[];
  controlItems: NormalizedControlIncome[];
  observations: string[];
}

export interface HotelSummary {
  hotel: string;
  cajaTotal: number;
  controlTotal: number;
  difference: number;
  matchedRooms: number;
  discrepancyRooms: number;
}

export interface MethodComparison {
  method: string;
  cajaTotal: number;
  controlTotal: number;
  difference: number;
}

export interface WithdrawMatchPair {
  caja: NormalizedCajaWithdraw;
  control: NormalizedControlWithdraw;
  sameMethod: boolean;
}

export interface WithdrawReconciliation {
  cajaTotal: number;
  controlTotal: number;
  difference: number;
  matched: WithdrawMatchPair[];
  methodMismatches: WithdrawMatchPair[];
  onlyInCaja: NormalizedCajaWithdraw[];
  onlyInControl: NormalizedControlWithdraw[];
  byMethod: MethodComparison[];
  concuerda: boolean;
}

export interface ControlMetadata {
  controlId: string;
  index: number;
  fecha: string;
  userName: string;
  createdAtFormatted: string;
  updatedAtFormatted: string;
  valorCajaInicio7AM: number;
  valorCajaFinalDia: number;
}

export interface SingleReconciliation {
  controlMeta: ControlMetadata;
  concuerda: boolean;
  summary: {
    cajaIngresosTotal: number;
    controlIngresosTotal: number;
    diferenciaIngresos: number;
    cajaEgresosTotal: number;
    controlEgresosTotal: number;
    diferenciaEgresos: number;
    totalHabitacionesEvaluadas: number;
    habitacionesConcuerdan: number;
    habitacionesConDiferencia: number;
    totalDiferenciasEncontradas: number;
  };
  hotelSummaries: HotelSummary[];
  ingresosByMethod: MethodComparison[];
  matchedRooms: RoomComparison[];
  discrepancyRooms: RoomComparison[];
  withdrawals: WithdrawReconciliation;
}

export type ReconciliationScenario =
  | "NO_CONTROL_FOUND"
  | "SINGLE_CONTROL"
  | "TWO_CONTROLS"
  | "MULTIPLE_CONTROLS_ALERT";

export interface CajaOnlySummary {
  ingresosTotal: number;
  egresosTotal: number;
  byHotel: Array<{
    hotel: string;
    total: number;
    rooms: Array<{
      roomNumber: string;
      roomLabel: string;
      total: number;
      byMethod: Record<string, number>;
      items: NormalizedCajaIncome[];
    }>;
  }>;
  byMethod: Record<string, number>;
  egresos: NormalizedCajaWithdraw[];
}

export interface FullReconciliationReport {
  controlDate: string;
  windowStartIso: string;
  windowEndIso: string;
  windowLabel: string;
  scenario: ReconciliationScenario;
  controlsFoundCount: number;
  allControlsMeta: ControlMetadata[];
  alertMessage: string | null;
  reconciliations: SingleReconciliation[];
  travelerReconciliation: TravelerReconciliation;
  cajaOnlySummary: CajaOnlySummary;
  overallConcuerda: boolean;
}

export function formatCOP(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0));
}

export function formatUserName(user?: RawUserRef | string | null): string {
  if (!user || typeof user === "string") return "N/A";
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full || user.email || "N/A";
}

export function formatDateTimeColombia(date?: Date | string | null): string {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return "N/A";
  return formatInTimeZone(parsed, COLOMBIA_TIMEZONE, "yyyy-MM-dd hh:mm a");
}

/**
 * Calcula la fecha del control (por defecto hoy en America/Bogota) y la ventana de 24 horas
 * de Caja correspondiente: desde (fecha - 1 día) 06:30 a.m. Colombia hasta (fecha) 06:30 a.m. Colombia.
 */
export function resolveReconciliationWindow(fechaParam?: string | null): {
  controlDate: string;
  startDate: Date;
  endDate: Date;
  windowLabel: string;
} {
  let controlDate: string;

  if (fechaParam && /^\d{4}-\d{2}-\d{2}$/.test(fechaParam.trim())) {
    controlDate = fechaParam.trim();
  } else {
    controlDate = formatInTimeZone(new Date(), COLOMBIA_TIMEZONE, "yyyy-MM-dd");
  }

  const [yearStr, monthStr, dayStr] = controlDate.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  // 06:30 a.m. Colombia (UTC-5) = 11:30:00 UTC
  const endDate = new Date(Date.UTC(year, month - 1, day, 11, 30, 0, 0));
  const startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);

  const startLabel = formatInTimeZone(startDate, COLOMBIA_TIMEZONE, "yyyy-MM-dd hh:mm a");
  const endLabel = formatInTimeZone(endDate, COLOMBIA_TIMEZONE, "yyyy-MM-dd hh:mm a");

  return {
    controlDate,
    startDate,
    endDate,
    windowLabel: `${startLabel} hasta ${endLabel} (hora Colombia)`,
  };
}

export function normalizePaymentMethod(raw?: string | null): string {
  const cleaned = String(raw || "").trim();
  if (!cleaned) return "Sin especificar";

  const key = cleaned
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

  if (key === "efectivo" || key === "efectivocop") return "Efectivo";
  if (key === "datafono") return "Datafono";
  if (key === "transferencianequi" || key === "nequi") return "Transferencia Nequi";
  if (key === "transferenciabanco" || key === "transferencia") return "Transferencia Banco";
  if (key === "airbnb") return "AirBnb";
  if (key === "otacolect" || key === "otacollect") return "Ota Colect";
  if (key === "linkdepago") return "Link de Pago";
  if (key === "dolares") return "Dolares";
  if (key === "euros") return "Euros";

  return cleaned;
}

export function buildRoomHotelMap(rooms: RawRoom[]): Record<string, string> {
  const map: Record<string, string> = { ...DEFAULT_ROOM_HOTEL_MAP };
  for (const room of rooms) {
    const num = String(room.roomNumber || "").trim();
    const hotel = String(room.hotel || "").trim();
    if (num && hotel) {
      map[num] = hotel;
    }
  }
  return map;
}

function resolveRoomFromPayment(
  rawRoomId: string | undefined,
  roomHotelMap: Record<string, string>
): { hotel: string; roomNumber: string; roomLabel: string } {
  const trimmed = String(rawRoomId || "").trim();

  if (!trimmed) {
    return { hotel: "Otros / General", roomNumber: "SIN_HAB", roomLabel: "Sin habitación" };
  }

  if (trimmed === "000") {
    return {
      hotel: roomHotelMap["000"] || "Oporto 83",
      roomNumber: "000",
      roomLabel: "000 (General Oporto 83)",
    };
  }

  if (roomHotelMap[trimmed]) {
    return {
      hotel: roomHotelMap[trimmed],
      roomNumber: trimmed,
      roomLabel: `Hab. ${trimmed}`,
    };
  }

  const numberMatch = trimmed.match(/\b(\d{3})\b/);
  if (numberMatch && roomHotelMap[numberMatch[1]]) {
    const num = numberMatch[1];
    return {
      hotel: roomHotelMap[num],
      roomNumber: num,
      roomLabel: `Hab. ${num}`,
    };
  }

  return {
    hotel: "Otros / General",
    roomNumber: trimmed,
    roomLabel: `Hab. ${trimmed}`,
  };
}

function resolveRoomFromControlIngreso(
  item: RawControlIngreso,
  roomHotelMap: Record<string, string>
): { hotel: string; roomNumber: string; roomLabel: string } {
  const concepto = String(item.concepto || "").trim();
  const bloque = String(item.bloque || "").trim().toLowerCase();

  // Buscar coincidencia con un número de habitación de 3 dígitos (ej. "Apartaestudio 221", "201", "Hab 324")
  const allMatches = concepto.match(/\b(\d{3})\b/g) || [];
  for (const candidate of allMatches) {
    if (candidate === "000") {
      return {
        hotel: roomHotelMap["000"] || "Oporto 83",
        roomNumber: "000",
        roomLabel: "000 (General Oporto 83)",
      };
    }
    if (roomHotelMap[candidate]) {
      return {
        hotel: roomHotelMap[candidate],
        roomNumber: candidate,
        roomLabel: `Hab. ${candidate}`,
      };
    }
  }

  const lowerConcept = concepto.toLowerCase();
  if (lowerConcept.includes("oporto")) {
    return {
      hotel: "Oporto 83",
      roomNumber: "000",
      roomLabel: "000 (General Oporto 83)",
    };
  }
  if (lowerConcept.includes("sevgi") || lowerConcept.includes("natural")) {
    return {
      hotel: "Natural Sevgi",
      roomNumber: "GEN_NS",
      roomLabel: "General Natural Sevgi",
    };
  }

  if (bloque === "azul") {
    return {
      hotel: "Oporto 83",
      roomNumber: concepto || "SIN_HAB_AZUL",
      roomLabel: concepto || "Sin especificar (Bloque Azul)",
    };
  }
  if (bloque === "verde") {
    return {
      hotel: "Natural Sevgi",
      roomNumber: concepto || "SIN_HAB_VERDE",
      roomLabel: concepto || "Sin especificar (Bloque Verde)",
    };
  }

  return {
    hotel: "Otros / General",
    roomNumber: "SIN_HAB",
    roomLabel: "Otros ingresos / Bloque Amarillo",
  };
}

function normalizeCajaIncomes(
  payments: RawPayment[],
  roomHotelMap: Record<string, string>
): NormalizedCajaIncome[] {
  return payments
    .map((p) => {
      const amount = Number(p.cash) || 0;
      const { hotel, roomNumber, roomLabel } = resolveRoomFromPayment(p.roomId, roomHotelMap);
      return {
        hotel,
        roomNumber,
        roomLabel,
        amount,
        method: normalizePaymentMethod(p.typePayment),
        rawMethod: String(p.typePayment || ""),
        concept: String(p.concept || "").trim(),
        reasonOfPay: String(p.reasonOfPay || "").trim(),
        userName: formatUserName(p.userId),
        timeTransaction: String(p.timeTransaction || formatDateTimeColombia(p.createdAt)),
      };
    })
    .filter((item) => item.amount !== 0);
}

function normalizeControlIncomes(
  ingresos: RawControlIngreso[] | undefined,
  roomHotelMap: Record<string, string>
): NormalizedControlIncome[] {
  if (!Array.isArray(ingresos)) return [];
  return ingresos
    .map((item) => {
      const amount = Number(item.valor) || 0;
      const { hotel, roomNumber, roomLabel } = resolveRoomFromControlIngreso(item, roomHotelMap);
      return {
        hotel,
        roomNumber,
        roomLabel,
        amount,
        method: normalizePaymentMethod(item.medioPago),
        rawMethod: String(item.medioPago || ""),
        concepto: String(item.concepto || "").trim(),
        bloque: String(item.bloque || "").trim(),
      };
    })
    .filter((item) => item.amount !== 0);
}

function normalizeCajaWithdrawals(withdrawals: RawWithdraw[]): NormalizedCajaWithdraw[] {
  return withdrawals
    .map((w) => ({
      amount: Number(w.cash) || 0,
      method: normalizePaymentMethod(w.typeWithdraw || "Efectivo"),
      rawMethod: String(w.typeWithdraw || "Efectivo"),
      concept: String(w.concept || "").trim(),
      reasonOfWithdraw: String(w.reasonOfWithdraw || "").trim(),
      userName: formatUserName(w.userId),
      timeTransaction: String(w.timeTransaction || formatDateTimeColombia(w.createdAt)),
    }))
    .filter((item) => item.amount !== 0);
}

function normalizeControlWithdrawals(
  egresos: RawControlEgreso[] | undefined
): NormalizedControlWithdraw[] {
  if (!Array.isArray(egresos)) return [];
  return egresos
    .map((e) => ({
      amount: Number(e.valor) || 0,
      method: normalizePaymentMethod(e.medioPago),
      rawMethod: String(e.medioPago || ""),
      concepto: String(e.concepto || "").trim(),
    }))
    .filter((item) => item.amount !== 0);
}

function areMethodMapsEqual(
  a: Record<string, number>,
  b: Record<string, number>
): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of Array.from(keys)) {
    if (Math.round(a[key] || 0) !== Math.round(b[key] || 0)) {
      return false;
    }
  }
  return true;
}

function haveSameMethodKeys(
  a: Record<string, number>,
  b: Record<string, number>
): boolean {
  const keysA = Object.keys(a).sort();
  const keysB = Object.keys(b).sort();
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k, idx) => k === keysB[idx]);
}

function buildMethodComparisons(
  cajaMap: Record<string, number>,
  controlMap: Record<string, number>
): MethodComparison[] {
  const keys = Array.from(new Set([...Object.keys(cajaMap), ...Object.keys(controlMap)])).sort();
  return keys.map((method) => {
    const cajaTotal = cajaMap[method] || 0;
    const controlTotal = controlMap[method] || 0;
    return {
      method,
      cajaTotal,
      controlTotal,
      difference: cajaTotal - controlTotal,
    };
  });
}

function hotelSortRank(hotel: string): number {
  if (hotel === "Oporto 83") return 1;
  if (hotel === "Natural Sevgi") return 2;
  return 3;
}

function reconcileWithdrawals(
  cajaWithdrawals: NormalizedCajaWithdraw[],
  controlWithdrawals: NormalizedControlWithdraw[]
): WithdrawReconciliation {
  const cajaTotal = cajaWithdrawals.reduce((acc, w) => acc + w.amount, 0);
  const controlTotal = controlWithdrawals.reduce((acc, w) => acc + w.amount, 0);

  const cajaByMethod: Record<string, number> = {};
  const controlByMethod: Record<string, number> = {};

  cajaWithdrawals.forEach((w) => {
    cajaByMethod[w.method] = (cajaByMethod[w.method] || 0) + w.amount;
  });
  controlWithdrawals.forEach((w) => {
    controlByMethod[w.method] = (controlByMethod[w.method] || 0) + w.amount;
  });

  const usedControlIndices = new Set<number>();
  const matchedCajaIndices = new Set<number>();
  const matched: WithdrawMatchPair[] = [];
  const methodMismatches: WithdrawMatchPair[] = [];

  // Pasada 1: coincidencia exacta por monto y medio de pago
  cajaWithdrawals.forEach((cajaItem, cIdx) => {
    const matchIdx = controlWithdrawals.findIndex(
      (ctrlItem, idx) =>
        !usedControlIndices.has(idx) &&
        Math.round(ctrlItem.amount) === Math.round(cajaItem.amount) &&
        ctrlItem.method === cajaItem.method
    );
    if (matchIdx !== -1) {
      usedControlIndices.add(matchIdx);
      matchedCajaIndices.add(cIdx);
      matched.push({
        caja: cajaItem,
        control: controlWithdrawals[matchIdx],
        sameMethod: true,
      });
    }
  });

  // Pasada 2: coincidencia por monto (medio de pago distinto o sin especificar)
  cajaWithdrawals.forEach((cajaItem, cIdx) => {
    if (matchedCajaIndices.has(cIdx)) return;
    const matchIdx = controlWithdrawals.findIndex(
      (ctrlItem, idx) =>
        !usedControlIndices.has(idx) &&
        Math.round(ctrlItem.amount) === Math.round(cajaItem.amount)
    );
    if (matchIdx !== -1) {
      usedControlIndices.add(matchIdx);
      matchedCajaIndices.add(cIdx);
      methodMismatches.push({
        caja: cajaItem,
        control: controlWithdrawals[matchIdx],
        sameMethod: false,
      });
    }
  });

  const onlyInCaja = cajaWithdrawals.filter((_, idx) => !matchedCajaIndices.has(idx));
  const onlyInControl = controlWithdrawals.filter((_, idx) => !usedControlIndices.has(idx));
  const byMethod = buildMethodComparisons(cajaByMethod, controlByMethod);

  const concuerda =
    Math.round(cajaTotal - controlTotal) === 0 &&
    methodMismatches.length === 0 &&
    onlyInCaja.length === 0 &&
    onlyInControl.length === 0;

  return {
    cajaTotal,
    controlTotal,
    difference: cajaTotal - controlTotal,
    matched,
    methodMismatches,
    onlyInCaja,
    onlyInControl,
    byMethod,
    concuerda,
  };
}

function buildControlMeta(control: RawReceptionControl, index: number): ControlMetadata {
  return {
    controlId: String(control._id || `control-${index}`),
    index,
    fecha: control.fecha,
    userName: formatUserName(control.userId),
    createdAtFormatted: formatDateTimeColombia(control.createdAt),
    updatedAtFormatted: formatDateTimeColombia(control.updatedAt),
    valorCajaInicio7AM: Number(control.valorCajaInicio7AM) || 0,
    valorCajaFinalDia: Number(control.valorCajaFinalDia) || 0,
  };
}

function buildCajaOnlySummary(
  cajaIncomes: NormalizedCajaIncome[],
  cajaWithdrawals: NormalizedCajaWithdraw[]
): CajaOnlySummary {
  const ingresosTotal = cajaIncomes.reduce((acc, i) => acc + i.amount, 0);
  const egresosTotal = cajaWithdrawals.reduce((acc, w) => acc + w.amount, 0);

  const byMethod: Record<string, number> = {};
  const hotelMap = new Map<
    string,
    {
      hotel: string;
      total: number;
      roomsMap: Map<
        string,
        {
          roomNumber: string;
          roomLabel: string;
          total: number;
          byMethod: Record<string, number>;
          items: NormalizedCajaIncome[];
        }
      >;
    }
  >();

  for (const inc of cajaIncomes) {
    byMethod[inc.method] = (byMethod[inc.method] || 0) + inc.amount;

    if (!hotelMap.has(inc.hotel)) {
      hotelMap.set(inc.hotel, {
        hotel: inc.hotel,
        total: 0,
        roomsMap: new Map(),
      });
    }
    const hotelEntry = hotelMap.get(inc.hotel)!;
    hotelEntry.total += inc.amount;

    if (!hotelEntry.roomsMap.has(inc.roomNumber)) {
      hotelEntry.roomsMap.set(inc.roomNumber, {
        roomNumber: inc.roomNumber,
        roomLabel: inc.roomLabel,
        total: 0,
        byMethod: {},
        items: [],
      });
    }
    const roomEntry = hotelEntry.roomsMap.get(inc.roomNumber)!;
    roomEntry.total += inc.amount;
    roomEntry.byMethod[inc.method] = (roomEntry.byMethod[inc.method] || 0) + inc.amount;
    roomEntry.items.push(inc);
  }

  const byHotel = Array.from(hotelMap.values())
    .sort((a, b) => hotelSortRank(a.hotel) - hotelSortRank(b.hotel) || a.hotel.localeCompare(b.hotel))
    .map((h) => ({
      hotel: h.hotel,
      total: h.total,
      rooms: Array.from(h.roomsMap.values()).sort((a, b) =>
        a.roomNumber.localeCompare(b.roomNumber, "es", { numeric: true })
      ),
    }));

  return {
    ingresosTotal,
    egresosTotal,
    byHotel,
    byMethod,
    egresos: cajaWithdrawals,
  };
}

function reconcileAgainstSingleControl(
  cajaIncomes: NormalizedCajaIncome[],
  cajaWithdrawals: NormalizedCajaWithdraw[],
  control: RawReceptionControl,
  controlMeta: ControlMetadata,
  roomHotelMap: Record<string, string>
): SingleReconciliation {
  const controlIncomes = normalizeControlIncomes(control.ingresos, roomHotelMap);
  const controlWithdrawals = normalizeControlWithdrawals(control.egresos);

  const cajaByRoom = new Map<string, NormalizedCajaIncome[]>();
  const controlByRoom = new Map<string, NormalizedControlIncome[]>();
  const roomMeta = new Map<string, { hotel: string; roomNumber: string; roomLabel: string }>();

  const cajaMethodTotals: Record<string, number> = {};
  const controlMethodTotals: Record<string, number> = {};

  for (const item of cajaIncomes) {
    const key = `${item.hotel}||${item.roomNumber}`;
    if (!cajaByRoom.has(key)) cajaByRoom.set(key, []);
    cajaByRoom.get(key)!.push(item);
    roomMeta.set(key, {
      hotel: item.hotel,
      roomNumber: item.roomNumber,
      roomLabel: item.roomLabel,
    });
    cajaMethodTotals[item.method] = (cajaMethodTotals[item.method] || 0) + item.amount;
  }

  for (const item of controlIncomes) {
    const key = `${item.hotel}||${item.roomNumber}`;
    if (!controlByRoom.has(key)) controlByRoom.set(key, []);
    controlByRoom.get(key)!.push(item);
    if (!roomMeta.has(key)) {
      roomMeta.set(key, {
        hotel: item.hotel,
        roomNumber: item.roomNumber,
        roomLabel: item.roomLabel,
      });
    }
    controlMethodTotals[item.method] = (controlMethodTotals[item.method] || 0) + item.amount;
  }

  const allKeys = Array.from(roomMeta.keys()).sort((ka, kb) => {
    const ma = roomMeta.get(ka)!;
    const mb = roomMeta.get(kb)!;
    const rankDiff = hotelSortRank(ma.hotel) - hotelSortRank(mb.hotel);
    if (rankDiff !== 0) return rankDiff;
    const hotelDiff = ma.hotel.localeCompare(mb.hotel);
    if (hotelDiff !== 0) return hotelDiff;
    return ma.roomNumber.localeCompare(mb.roomNumber, "es", { numeric: true });
  });

  const matchedRooms: RoomComparison[] = [];
  const discrepancyRooms: RoomComparison[] = [];

  const hotelSummaryMap = new Map<string, HotelSummary>();
  const ensureHotel = (hotel: string) => {
    if (!hotelSummaryMap.has(hotel)) {
      hotelSummaryMap.set(hotel, {
        hotel,
        cajaTotal: 0,
        controlTotal: 0,
        difference: 0,
        matchedRooms: 0,
        discrepancyRooms: 0,
      });
    }
    return hotelSummaryMap.get(hotel)!;
  };

  for (const key of allKeys) {
    const meta = roomMeta.get(key)!;
    const cajaItems = cajaByRoom.get(key) || [];
    const controlItems = controlByRoom.get(key) || [];

    const cajaTotal = cajaItems.reduce((acc, i) => acc + i.amount, 0);
    const controlTotal = controlItems.reduce((acc, i) => acc + i.amount, 0);
    const difference = cajaTotal - controlTotal;

    const cajaByMethod: Record<string, number> = {};
    cajaItems.forEach((i) => {
      cajaByMethod[i.method] = (cajaByMethod[i.method] || 0) + i.amount;
    });

    const controlByMethod: Record<string, number> = {};
    controlItems.forEach((i) => {
      controlByMethod[i.method] = (controlByMethod[i.method] || 0) + i.amount;
    });

    let status: RoomMatchStatus;
    const observations: string[] = [];

    if (cajaItems.length > 0 && controlItems.length === 0) {
      status = "SOLO_EN_CAJA";
      observations.push(
        `Registrado en Caja (${formatCOP(cajaTotal)}), pero no aparece en la Tabla de Control.`
      );
    } else if (cajaItems.length === 0 && controlItems.length > 0) {
      status = "SOLO_EN_CONTROL";
      observations.push(
        `Registrado en Tabla de Control (${formatCOP(controlTotal)}), pero no aparece en Caja.`
      );
    } else if (Math.round(difference) !== 0) {
      status = "DIFERENCIA_MONTO";
      observations.push(
        `Diferencia de monto: Caja ${formatCOP(cajaTotal)} vs Control ${formatCOP(controlTotal)} (dif: ${formatCOP(difference)}).`
      );
      if (!haveSameMethodKeys(cajaByMethod, controlByMethod)) {
        observations.push("Además existen diferencias en los medios de pago registrados.");
      }
    } else if (!areMethodMapsEqual(cajaByMethod, controlByMethod)) {
      status = "DIFERENCIA_MEDIO_PAGO";
      const cajaMethodsStr = Object.entries(cajaByMethod)
        .map(([m, v]) => `${m}: ${formatCOP(v)}`)
        .join(", ");
      const controlMethodsStr = Object.entries(controlByMethod)
        .map(([m, v]) => `${m}: ${formatCOP(v)}`)
        .join(", ");
      observations.push(
        `El monto total coincide (${formatCOP(cajaTotal)}), pero difiere el medio de pago. Caja [${cajaMethodsStr}] vs Control [${controlMethodsStr}].`
      );
    } else {
      status = "CONCUERDA";
      observations.push("Monto y medio de pago coinciden exactamente.");
    }

    const comparison: RoomComparison = {
      hotel: meta.hotel,
      roomNumber: meta.roomNumber,
      roomLabel: meta.roomLabel,
      status,
      cajaTotal,
      controlTotal,
      difference,
      cajaByMethod,
      controlByMethod,
      cajaItems,
      controlItems,
      observations,
    };

    const hotelSum = ensureHotel(meta.hotel);
    hotelSum.cajaTotal += cajaTotal;
    hotelSum.controlTotal += controlTotal;
    hotelSum.difference += difference;

    if (status === "CONCUERDA") {
      matchedRooms.push(comparison);
      hotelSum.matchedRooms += 1;
    } else {
      discrepancyRooms.push(comparison);
      hotelSum.discrepancyRooms += 1;
    }
  }

  const hotelSummaries = Array.from(hotelSummaryMap.values()).sort(
    (a, b) => hotelSortRank(a.hotel) - hotelSortRank(b.hotel) || a.hotel.localeCompare(b.hotel)
  );

  const ingresosByMethod = buildMethodComparisons(cajaMethodTotals, controlMethodTotals);
  const withdrawals = reconcileWithdrawals(cajaWithdrawals, controlWithdrawals);

  const cajaIngresosTotal = cajaIncomes.reduce((acc, i) => acc + i.amount, 0);
  const controlIngresosTotal = controlIncomes.reduce((acc, i) => acc + i.amount, 0);
  const diferenciaIngresos = cajaIngresosTotal - controlIngresosTotal;

  const withdrawDiscrepancyCount =
    withdrawals.methodMismatches.length +
    withdrawals.onlyInCaja.length +
    withdrawals.onlyInControl.length;

  const totalDiferenciasEncontradas = discrepancyRooms.length + withdrawDiscrepancyCount;

  const concuerda =
    discrepancyRooms.length === 0 &&
    Math.round(diferenciaIngresos) === 0 &&
    withdrawals.concuerda;

  return {
    controlMeta,
    concuerda,
    summary: {
      cajaIngresosTotal,
      controlIngresosTotal,
      diferenciaIngresos,
      cajaEgresosTotal: withdrawals.cajaTotal,
      controlEgresosTotal: withdrawals.controlTotal,
      diferenciaEgresos: withdrawals.difference,
      totalHabitacionesEvaluadas: matchedRooms.length + discrepancyRooms.length,
      habitacionesConcuerdan: matchedRooms.length,
      habitacionesConDiferencia: discrepancyRooms.length,
      totalDiferenciasEncontradas,
    },
    hotelSummaries,
    ingresosByMethod,
    matchedRooms,
    discrepancyRooms,
    withdrawals,
  };
}

function normalizeTravelerMethod(
  rawMethod?: string | null,
  reservationLocation?: string | null
): { method: string; isPendingDebt: boolean } {
  const cleaned = String(rawMethod || "").trim();
  const key = cleaned
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

  if (key === "debe") {
    return { method: "Debe", isPendingDebt: true };
  }

  const normalized = normalizePaymentMethod(cleaned);
  const locationKey = String(reservationLocation || "")
    .trim()
    .toLowerCase();

  // En el formulario de viajeros no existe "AirBnb" como método de pago (usan "Ota Colect" + ubicación "Airbnb"),
  // mientras que en Caja y Control sí se selecciona "AirBnb".
  if (normalized === "Ota Colect" && locationKey.includes("airbnb")) {
    return { method: "AirBnb", isPendingDebt: false };
  }

  return { method: normalized, isPendingDebt: false };
}

function isRoomReason(reasonOfPay?: string | null): boolean {
  const key = String(reasonOfPay || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return key === "habitacion" || key === "pago habitacion";
}

function normalizeTravelers(
  travelers: RawTraveler[],
  roomHotelMap: Record<string, string>
): NormalizedTravelerRecord[] {
  return travelers.map((t) => {
    const rawRoom = String(t.roomNumber || "").trim();
    const resolved = resolveRoomFromPayment(rawRoom, roomHotelMap);
    const hotel =
      resolved.hotel !== "Otros / General"
        ? resolved.hotel
        : String(t.headquarters || "").trim() || "Otros / General";
    const { method, isPendingDebt } = normalizeTravelerMethod(
      t.paymentMethod,
      t.reservationLocation
    );

    return {
      hotel,
      roomNumber: resolved.roomNumber,
      roomLabel: resolved.roomLabel,
      travelerName: String(t.name || "").trim() || "Sin nombre",
      amount: Number(t.amountPaid) || 0,
      method,
      rawMethod: String(t.paymentMethod || "").trim(),
      reservationLocation: String(t.reservationLocation || "").trim() || "N/A",
      reservedNights: Number(t.reservedNights) || 0,
      userName: formatUserName(t.user),
      arrivalTime: String(t.arrivalTime || "").trim() || "N/A",
      createdAtFormatted: formatDateTimeColombia(t.createdAt),
      isPendingDebt,
    };
  });
}

function reconcileTravelersAgainstCaja(
  cajaIncomes: NormalizedCajaIncome[],
  travelers: RawTraveler[],
  roomHotelMap: Record<string, string>,
  referenceControl?: RawReceptionControl | null
): TravelerReconciliation {
  const normalizedTravelers = normalizeTravelers(travelers, roomHotelMap);

  const pendingDebts = normalizedTravelers
    .filter((t) => t.isPendingDebt)
    .sort((a, b) => {
      const rankDiff = hotelSortRank(a.hotel) - hotelSortRank(b.hotel);
      if (rankDiff !== 0) return rankDiff;
      return a.roomNumber.localeCompare(b.roomNumber, "es", { numeric: true });
    });

  const paidTravelers = normalizedTravelers.filter(
    (t) => !t.isPendingDebt && t.amount !== 0
  );

  const cajaRoomIncomes = cajaIncomes.filter((i) => isRoomReason(i.reasonOfPay));
  const cajaExcludedNonRoomTotal = cajaIncomes
    .filter((i) => !isRoomReason(i.reasonOfPay))
    .reduce((acc, i) => acc + i.amount, 0);

  // Mapa opcional con los totales por habitación del control de recepción de referencia (para ver los 3 valores)
  const controlRoomTotals = new Map<string, number>();
  const hasControlReference = Boolean(referenceControl);
  if (referenceControl) {
    const controlIncomes = normalizeControlIncomes(
      referenceControl.ingresos,
      roomHotelMap
    );
    for (const item of controlIncomes) {
      const key = `${item.hotel}||${item.roomNumber}`;
      controlRoomTotals.set(key, (controlRoomTotals.get(key) || 0) + item.amount);
    }
  }

  const travelersByRoom = new Map<string, NormalizedTravelerRecord[]>();
  const cajaByRoom = new Map<string, NormalizedCajaIncome[]>();
  const roomMeta = new Map<
    string,
    { hotel: string; roomNumber: string; roomLabel: string }
  >();

  const travelerMethodTotals: Record<string, number> = {};
  const cajaMethodTotals: Record<string, number> = {};

  for (const t of paidTravelers) {
    const key = `${t.hotel}||${t.roomNumber}`;
    if (!travelersByRoom.has(key)) travelersByRoom.set(key, []);
    travelersByRoom.get(key)!.push(t);
    roomMeta.set(key, {
      hotel: t.hotel,
      roomNumber: t.roomNumber,
      roomLabel: t.roomLabel,
    });
    travelerMethodTotals[t.method] =
      (travelerMethodTotals[t.method] || 0) + t.amount;
  }

  for (const c of cajaRoomIncomes) {
    const key = `${c.hotel}||${c.roomNumber}`;
    if (!cajaByRoom.has(key)) cajaByRoom.set(key, []);
    cajaByRoom.get(key)!.push(c);
    if (!roomMeta.has(key)) {
      roomMeta.set(key, {
        hotel: c.hotel,
        roomNumber: c.roomNumber,
        roomLabel: c.roomLabel,
      });
    }
    cajaMethodTotals[c.method] = (cajaMethodTotals[c.method] || 0) + c.amount;
  }

  const allKeys = Array.from(roomMeta.keys()).sort((ka, kb) => {
    const ma = roomMeta.get(ka)!;
    const mb = roomMeta.get(kb)!;
    const rankDiff = hotelSortRank(ma.hotel) - hotelSortRank(mb.hotel);
    if (rankDiff !== 0) return rankDiff;
    const hotelDiff = ma.hotel.localeCompare(mb.hotel);
    if (hotelDiff !== 0) return hotelDiff;
    return ma.roomNumber.localeCompare(mb.roomNumber, "es", { numeric: true });
  });

  const matchedRooms: TravelerRoomComparison[] = [];
  const discrepancyRooms: TravelerRoomComparison[] = [];

  const hotelSummaryMap = new Map<string, TravelerHotelSummary>();
  const ensureHotel = (hotel: string) => {
    if (!hotelSummaryMap.has(hotel)) {
      hotelSummaryMap.set(hotel, {
        hotel,
        travelerTotal: 0,
        cajaTotal: 0,
        difference: 0,
        matchedRooms: 0,
        discrepancyRooms: 0,
        pendingDebtsCount: 0,
        pendingDebtsTotal: 0,
      });
    }
    return hotelSummaryMap.get(hotel)!;
  };

  for (const debt of pendingDebts) {
    const h = ensureHotel(debt.hotel);
    h.pendingDebtsCount += 1;
    h.pendingDebtsTotal += debt.amount;
  }

  for (const key of allKeys) {
    const meta = roomMeta.get(key)!;
    const travelerItems = travelersByRoom.get(key) || [];
    const cajaItems = cajaByRoom.get(key) || [];

    const travelerTotal = travelerItems.reduce((acc, i) => acc + i.amount, 0);
    const cajaTotal = cajaItems.reduce((acc, i) => acc + i.amount, 0);
    const difference = cajaTotal - travelerTotal;
    const controlTotal = hasControlReference
      ? controlRoomTotals.get(key) || 0
      : null;

    const travelerByMethod: Record<string, number> = {};
    travelerItems.forEach((i) => {
      travelerByMethod[i.method] = (travelerByMethod[i.method] || 0) + i.amount;
    });

    const cajaByMethod: Record<string, number> = {};
    cajaItems.forEach((i) => {
      cajaByMethod[i.method] = (cajaByMethod[i.method] || 0) + i.amount;
    });

    let status: TravelerRoomMatchStatus;
    const observations: string[] = [];

    if (travelerItems.length > 0 && cajaItems.length === 0) {
      status = "SOLO_EN_VIAJEROS";
      observations.push(
        `Viajero registrado con pago (${formatCOP(
          travelerTotal
        )}), pero NO aparece pago de habitación en Caja.`
      );
    } else if (travelerItems.length === 0 && cajaItems.length > 0) {
      status = "SOLO_EN_CAJA";
      observations.push(
        `Pago de habitación registrado en Caja (${formatCOP(
          cajaTotal
        )}), sin registro nuevo de viajero en este turno (puede ser noche adicional/renovación o huésped sin registrar).`
      );
    } else if (Math.round(difference) !== 0) {
      status = "DIFERENCIA_MONTO";
      observations.push(
        `Diferencia de monto: Caja Hab. ${formatCOP(
          cajaTotal
        )} vs Registro Viajeros ${formatCOP(travelerTotal)} (dif: ${formatCOP(
          difference
        )}).`
      );
      if (travelerItems.length > 1) {
        observations.push(
          `Atención: existen ${travelerItems.length} registros de viajero en esta habitación (verificar si hay duplicado).`
        );
      }
      if (!haveSameMethodKeys(cajaByMethod, travelerByMethod)) {
        observations.push("Además difieren los medios de pago registrados.");
      }
    } else if (!areMethodMapsEqual(cajaByMethod, travelerByMethod)) {
      status = "DIFERENCIA_MEDIO_PAGO";
      const cajaStr = Object.entries(cajaByMethod)
        .map(([m, v]) => `${m}: ${formatCOP(v)}`)
        .join(", ");
      const travStr = Object.entries(travelerByMethod)
        .map(([m, v]) => `${m}: ${formatCOP(v)}`)
        .join(", ");
      observations.push(
        `El monto coincide (${formatCOP(
          cajaTotal
        )}), pero difiere el medio de pago. Caja [${cajaStr}] vs Viajeros [${travStr}].`
      );
    } else {
      status = "CONCUERDA";
      observations.push("Monto y medio de pago coinciden entre Viajeros y Caja.");
    }

    const comparison: TravelerRoomComparison = {
      hotel: meta.hotel,
      roomNumber: meta.roomNumber,
      roomLabel: meta.roomLabel,
      status,
      travelerTotal,
      cajaTotal,
      controlTotal,
      difference,
      travelerByMethod,
      cajaByMethod,
      travelerItems,
      cajaItems,
      observations,
    };

    const hotelSum = ensureHotel(meta.hotel);
    hotelSum.travelerTotal += travelerTotal;
    hotelSum.cajaTotal += cajaTotal;
    hotelSum.difference += difference;

    if (status === "CONCUERDA") {
      matchedRooms.push(comparison);
      hotelSum.matchedRooms += 1;
    } else {
      discrepancyRooms.push(comparison);
      hotelSum.discrepancyRooms += 1;
    }
  }

  const hotelSummaries = Array.from(hotelSummaryMap.values()).sort(
    (a, b) => hotelSortRank(a.hotel) - hotelSortRank(b.hotel) || a.hotel.localeCompare(b.hotel)
  );

  // Nota: buildMethodComparisons toma (cajaMap, otherMap) => cajaTotal - otherTotal
  const byMethod = buildMethodComparisons(cajaMethodTotals, travelerMethodTotals);

  const travelersPaidTotal = paidTravelers.reduce((acc, t) => acc + t.amount, 0);
  const cajaRoomTotal = cajaRoomIncomes.reduce((acc, i) => acc + i.amount, 0);
  const diferenciaCajaVsViajeros = cajaRoomTotal - travelersPaidTotal;
  const pendingDebtsTotal = pendingDebts.reduce((acc, d) => acc + d.amount, 0);

  const concuerda =
    discrepancyRooms.length === 0 && Math.round(diferenciaCajaVsViajeros) === 0;

  return {
    concuerda,
    hasPendingDebts: pendingDebts.length > 0,
    hasControlReference,
    summary: {
      travelersPaidTotal,
      cajaRoomTotal,
      diferenciaCajaVsViajeros,
      cajaExcludedNonRoomTotal,
      pendingDebtsCount: pendingDebts.length,
      pendingDebtsTotal,
      totalHabitacionesEvaluadas: matchedRooms.length + discrepancyRooms.length,
      habitacionesConcuerdan: matchedRooms.length,
      habitacionesConDiferencia: discrepancyRooms.length,
    },
    hotelSummaries,
    byMethod,
    pendingDebts,
    discrepancyRooms,
    matchedRooms,
  };
}

export function buildFullReconciliationReport(params: {
  controlDate: string;
  startDate: Date;
  endDate: Date;
  windowLabel: string;
  payments: RawPayment[];
  withdrawals: RawWithdraw[];
  controls: RawReceptionControl[];
  rooms: RawRoom[];
  travelers?: RawTraveler[];
}): FullReconciliationReport {
  const {
    controlDate,
    startDate,
    endDate,
    windowLabel,
    payments,
    withdrawals,
    controls,
    rooms,
    travelers = [],
  } = params;

  const roomHotelMap = buildRoomHotelMap(rooms);
  const cajaIncomes = normalizeCajaIncomes(payments, roomHotelMap);
  const cajaWithdrawals = normalizeCajaWithdrawals(withdrawals);
  const cajaOnlySummary = buildCajaOnlySummary(cajaIncomes, cajaWithdrawals);

  // Ordenar controles cronológicamente (del primero al último actualizado/creado)
  const sortedControls = [...controls].sort((a, b) => {
    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return timeA - timeB;
  });

  const referenceControl =
    sortedControls.length > 0
      ? sortedControls[sortedControls.length - 1]
      : null;

  const travelerReconciliation = reconcileTravelersAgainstCaja(
    cajaIncomes,
    travelers,
    roomHotelMap,
    referenceControl
  );

  const allControlsMeta = sortedControls.map((ctrl, idx) => buildControlMeta(ctrl, idx + 1));

  if (sortedControls.length === 0) {
    return {
      controlDate,
      windowStartIso: startDate.toISOString(),
      windowEndIso: endDate.toISOString(),
      windowLabel,
      scenario: "NO_CONTROL_FOUND",
      controlsFoundCount: 0,
      allControlsMeta: [],
      alertMessage: `ALERTA: No se presentó ningún control de caja en recepción para la fecha ${controlDate}.`,
      reconciliations: [],
      travelerReconciliation,
      cajaOnlySummary,
      overallConcuerda: false,
    };
  }

  if (sortedControls.length === 1) {
    const single = reconcileAgainstSingleControl(
      cajaIncomes,
      cajaWithdrawals,
      sortedControls[0],
      allControlsMeta[0],
      roomHotelMap
    );

    return {
      controlDate,
      windowStartIso: startDate.toISOString(),
      windowEndIso: endDate.toISOString(),
      windowLabel,
      scenario: "SINGLE_CONTROL",
      controlsFoundCount: 1,
      allControlsMeta,
      alertMessage: null,
      reconciliations: [single],
      travelerReconciliation,
      cajaOnlySummary,
      overallConcuerda: single.concuerda && travelerReconciliation.concuerda,
    };
  }

  if (sortedControls.length === 2) {
    const first = reconcileAgainstSingleControl(
      cajaIncomes,
      cajaWithdrawals,
      sortedControls[0],
      allControlsMeta[0],
      roomHotelMap
    );
    const second = reconcileAgainstSingleControl(
      cajaIncomes,
      cajaWithdrawals,
      sortedControls[1],
      allControlsMeta[1],
      roomHotelMap
    );

    return {
      controlDate,
      windowStartIso: startDate.toISOString(),
      windowEndIso: endDate.toISOString(),
      windowLabel,
      scenario: "TWO_CONTROLS",
      controlsFoundCount: 2,
      allControlsMeta,
      alertMessage: `AVISO: Se registraron 2 controles de caja para la fecha ${controlDate}. Se presenta un informe de cruce individual por cada uno.`,
      reconciliations: [first, second],
      travelerReconciliation,
      cajaOnlySummary,
      overallConcuerda:
        first.concuerda && second.concuerda && travelerReconciliation.concuerda,
    };
  }

  // Más de 2 controles: cruzar contra el último y enviar alerta
  const lastIndex = sortedControls.length - 1;
  const lastReconciliation = reconcileAgainstSingleControl(
    cajaIncomes,
    cajaWithdrawals,
    sortedControls[lastIndex],
    allControlsMeta[lastIndex],
    roomHotelMap
  );

  return {
    controlDate,
    windowStartIso: startDate.toISOString(),
    windowEndIso: endDate.toISOString(),
    windowLabel,
    scenario: "MULTIPLE_CONTROLS_ALERT",
    controlsFoundCount: sortedControls.length,
    allControlsMeta,
    alertMessage: `ALERTA: Se registraron ${sortedControls.length} controles de caja para la fecha ${controlDate} (más de dos). El cruce se realizó únicamente con el último registro guardado (#${sortedControls.length}, por ${allControlsMeta[lastIndex].userName} el ${allControlsMeta[lastIndex].updatedAtFormatted}).`,
    reconciliations: [lastReconciliation],
    travelerReconciliation,
    cajaOnlySummary,
    overallConcuerda:
      lastReconciliation.concuerda && travelerReconciliation.concuerda,
  };
}
