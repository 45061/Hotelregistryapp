import PDFDocument from "pdfkit";
import {
  FullReconciliationReport,
  RoomComparison,
  RoomMatchStatus,
  SingleReconciliation,
  formatCOP,
} from "./reconciliation";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function statusLabel(status: RoomMatchStatus): string {
  switch (status) {
    case "CONCUERDA":
      return "Concuerda";
    case "DIFERENCIA_MONTO":
      return "Diferencia de monto";
    case "DIFERENCIA_MEDIO_PAGO":
      return "Diferencia de medio de pago";
    case "SOLO_EN_CAJA":
      return "Solo en Caja";
    case "SOLO_EN_CONTROL":
      return "Solo en Control";
  }
}

function formatMethodMap(map: Record<string, number>): string {
  const entries = Object.entries(map);
  if (entries.length === 0) return "-";
  return entries.map(([m, v]) => `${m}: ${formatCOP(v)}`).join(" | ");
}

export function buildReconciliationEmailSubject(
  report: FullReconciliationReport
): string {
  if (report.scenario === "NO_CONTROL_FOUND") {
    return `[ALERTA - SIN CONTROL DE CAJA] Cruce Diario - ${report.controlDate}`;
  }

  const resultTag = report.overallConcuerda ? "CONCUERDA" : "CON DIFERENCIAS";

  if (report.scenario === "MULTIPLE_CONTROLS_ALERT") {
    return `[ALERTA - ${report.controlsFoundCount} CONTROLES | ${resultTag}] Cruce de Caja - ${report.controlDate}`;
  }

  if (report.scenario === "TWO_CONTROLS") {
    return `[2 CONTROLES | ${resultTag}] Cruce de Caja - ${report.controlDate}`;
  }

  return `[${resultTag}] Cruce de Caja vs Control Recepción - ${report.controlDate}`;
}

function renderRoomRowHtml(room: RoomComparison, isDiscrepancy: boolean): string {
  const badgeColor = isDiscrepancy
    ? room.status === "DIFERENCIA_MEDIO_PAGO"
      ? "background:#FEF3C7;color:#92400E;"
      : "background:#FEE2E2;color:#991B1B;"
    : "background:#DCFCE7;color:#166534;";

  const cajaDetail =
    room.cajaItems.length > 0
      ? room.cajaItems
          .map(
            (i) =>
              `${escapeHtml(i.method)} ${escapeHtml(formatCOP(i.amount))} (${escapeHtml(
                i.concept || i.reasonOfPay || "Sin concepto"
              )} - ${escapeHtml(i.userName)})`
          )
          .join("<br/>")
      : "<span style='color:#6B7280;'>Sin registro</span>";

  const controlDetail =
    room.controlItems.length > 0
      ? room.controlItems
          .map(
            (i) =>
              `${escapeHtml(i.method)} ${escapeHtml(formatCOP(i.amount))} (${escapeHtml(
                i.concepto || i.bloque || "Sin concepto"
              )})`
          )
          .join("<br/>")
      : "<span style='color:#6B7280;'>Sin registro</span>";

  return `
    <tr>
      <td style="padding:8px;border:1px solid #E5E7EB;font-weight:600;">${escapeHtml(room.hotel)}</td>
      <td style="padding:8px;border:1px solid #E5E7EB;">${escapeHtml(room.roomLabel)}</td>
      <td style="padding:8px;border:1px solid #E5E7EB;">
        <span style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:700;${badgeColor}">
          ${escapeHtml(statusLabel(room.status))}
        </span>
      </td>
      <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
        formatCOP(room.cajaTotal)
      )}</td>
      <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
        formatCOP(room.controlTotal)
      )}</td>
      <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;font-weight:700;color:${
        room.difference === 0 ? "#166534" : "#991B1B"
      };">${escapeHtml(formatCOP(room.difference))}</td>
      <td style="padding:8px;border:1px solid #E5E7EB;font-size:12px;">
        <strong>Caja:</strong> ${cajaDetail}<br/>
        <strong>Control:</strong> ${controlDetail}
        ${
          isDiscrepancy && room.observations.length > 0
            ? `<div style="margin-top:4px;color:#991B1B;"><em>${escapeHtml(
                room.observations.join(" ")
              )}</em></div>`
            : ""
        }
      </td>
    </tr>
  `;
}

function renderSingleReconciliationHtml(
  rec: SingleReconciliation,
  titlePrefix: string
): string {
  const statusBadge = rec.concuerda
    ? `<span style="background:#DCFCE7;color:#166534;padding:4px 10px;border-radius:14px;font-weight:700;font-size:12px;">CONCUERDA 100%</span>`
    : `<span style="background:#FEE2E2;color:#991B1B;padding:4px 10px;border-radius:14px;font-weight:700;font-size:12px;">CON DIFERENCIAS (${rec.summary.totalDiferenciasEncontradas})</span>`;

  const hotelRows = rec.hotelSummaries
    .map(
      (h) => `
      <tr>
        <td style="padding:8px;border:1px solid #E5E7EB;font-weight:600;">${escapeHtml(h.hotel)}</td>
        <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(h.cajaTotal)
        )}</td>
        <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(h.controlTotal)
        )}</td>
        <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;font-weight:700;color:${
          h.difference === 0 ? "#166534" : "#991B1B"
        };">${escapeHtml(formatCOP(h.difference))}</td>
        <td style="padding:8px;border:1px solid #E5E7EB;text-align:center;color:#166534;font-weight:600;">${
          h.matchedRooms
        }</td>
        <td style="padding:8px;border:1px solid #E5E7EB;text-align:center;color:${
          h.discrepancyRooms > 0 ? "#991B1B" : "#166534"
        };font-weight:600;">${h.discrepancyRooms}</td>
      </tr>
    `
    )
    .join("");

  const methodRows = rec.ingresosByMethod
    .map(
      (m) => `
      <tr>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(m.method)}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(m.cajaTotal)
        )}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(m.controlTotal)
        )}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;font-weight:700;color:${
          m.difference === 0 ? "#166534" : "#991B1B"
        };">${escapeHtml(formatCOP(m.difference))}</td>
      </tr>
    `
    )
    .join("");

  const discrepancyRowsHtml =
    rec.discrepancyRooms.length > 0
      ? rec.discrepancyRooms.map((r) => renderRoomRowHtml(r, true)).join("")
      : `<tr><td colspan="7" style="padding:12px;border:1px solid #E5E7EB;text-align:center;color:#166534;font-weight:600;">No se encontraron diferencias en ingresos por habitación.</td></tr>`;

  const matchedRowsHtml =
    rec.matchedRooms.length > 0
      ? rec.matchedRooms.map((r) => renderRoomRowHtml(r, false)).join("")
      : `<tr><td colspan="7" style="padding:12px;border:1px solid #E5E7EB;text-align:center;color:#6B7280;">No hay habitaciones con coincidencia en este turno.</td></tr>`;

  const withdrawMatchedHtml =
    rec.withdrawals.matched.length > 0
      ? rec.withdrawals.matched
          .map(
            (pair) => `
          <tr>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;"><span style="background:#DCFCE7;color:#166534;padding:2px 6px;border-radius:10px;font-size:11px;font-weight:700;">Concuerda</span></td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
              formatCOP(pair.caja.amount)
            )}</td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(pair.caja.method)}</td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
              pair.caja.concept || pair.caja.reasonOfWithdraw
            )} (${escapeHtml(pair.caja.userName)})</td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
              pair.control.concepto || "Sin concepto"
            )}</td>
          </tr>
        `
          )
          .join("")
      : "";

  const withdrawMethodMismatchHtml = rec.withdrawals.methodMismatches
    .map(
      (pair) => `
      <tr>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;"><span style="background:#FEF3C7;color:#92400E;padding:2px 6px;border-radius:10px;font-size:11px;font-weight:700;">Dif. Medio Pago</span></td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(pair.caja.amount)
        )}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">Caja: ${escapeHtml(
          pair.caja.method
        )} / Control: ${escapeHtml(pair.control.method)}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
          pair.caja.concept || pair.caja.reasonOfWithdraw
        )} (${escapeHtml(pair.caja.userName)})</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
          pair.control.concepto || "Sin concepto"
        )}</td>
      </tr>
    `
    )
    .join("");

  const withdrawOnlyCajaHtml = rec.withdrawals.onlyInCaja
    .map(
      (w) => `
      <tr>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;"><span style="background:#FEE2E2;color:#991B1B;padding:2px 6px;border-radius:10px;font-size:11px;font-weight:700;">Solo en Caja</span></td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(w.amount)
        )}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(w.method)}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
          w.concept || w.reasonOfWithdraw
        )} (${escapeHtml(w.userName)})</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;color:#6B7280;">No registrado en Control</td>
      </tr>
    `
    )
    .join("");

  const withdrawOnlyControlHtml = rec.withdrawals.onlyInControl
    .map(
      (w) => `
      <tr>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;"><span style="background:#FEE2E2;color:#991B1B;padding:2px 6px;border-radius:10px;font-size:11px;font-weight:700;">Solo en Control</span></td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(w.amount)
        )}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(w.method)}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;color:#6B7280;">No registrado en Caja</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
          w.concepto || "Sin concepto"
        )}</td>
      </tr>
    `
    )
    .join("");

  const allWithdrawRows =
    withdrawMethodMismatchHtml +
    withdrawOnlyCajaHtml +
    withdrawOnlyControlHtml +
    withdrawMatchedHtml;

  return `
    <div style="margin-top:24px;border:1px solid #D1D5DB;border-radius:8px;overflow:hidden;background:#FFFFFF;">
      <div style="background:#F3F4F6;padding:14px 16px;border-bottom:1px solid #D1D5DB;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;font-size:16px;color:#1E6C46;">${escapeHtml(titlePrefix)}</h2>
          ${statusBadge}
        </div>
        <p style="margin:6px 0 0 0;font-size:12px;color:#4B5563;">
          <strong>Registrado por:</strong> ${escapeHtml(rec.controlMeta.userName)} &nbsp;|&nbsp;
          <strong>Guardado:</strong> ${escapeHtml(rec.controlMeta.updatedAtFormatted)} &nbsp;|&nbsp;
          <strong>Caja Inicio 7 AM:</strong> ${escapeHtml(
            formatCOP(rec.controlMeta.valorCajaInicio7AM)
          )} &nbsp;|&nbsp;
          <strong>Caja Final Control:</strong> ${escapeHtml(
            formatCOP(rec.controlMeta.valorCajaFinalDia)
          )}
        </p>
      </div>

      <div style="padding:16px;">
        <h3 style="margin:0 0 10px 0;font-size:14px;color:#1E6C46;">1. Resumen General (Caja vs Tabla de Control)</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <thead>
            <tr style="background:#1E6C46;color:#FFFFFF;">
              <th style="padding:8px;border:1px solid #1E6C46;text-align:left;">Concepto</th>
              <th style="padding:8px;border:1px solid #1E6C46;text-align:right;">Total Caja</th>
              <th style="padding:8px;border:1px solid #1E6C46;text-align:right;">Total Control</th>
              <th style="padding:8px;border:1px solid #1E6C46;text-align:right;">Diferencia (Caja - Control)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding:8px;border:1px solid #E5E7EB;font-weight:600;">Ingresos Totales</td>
              <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
                formatCOP(rec.summary.cajaIngresosTotal)
              )}</td>
              <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
                formatCOP(rec.summary.controlIngresosTotal)
              )}</td>
              <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;font-weight:700;color:${
                rec.summary.diferenciaIngresos === 0 ? "#166534" : "#991B1B"
              };">${escapeHtml(formatCOP(rec.summary.diferenciaIngresos))}</td>
            </tr>
            <tr>
              <td style="padding:8px;border:1px solid #E5E7EB;font-weight:600;">Salidas / Egresos Totales</td>
              <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
                formatCOP(rec.summary.cajaEgresosTotal)
              )}</td>
              <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
                formatCOP(rec.summary.controlEgresosTotal)
              )}</td>
              <td style="padding:8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;font-weight:700;color:${
                rec.summary.diferenciaEgresos === 0 ? "#166534" : "#991B1B"
              };">${escapeHtml(formatCOP(rec.summary.diferenciaEgresos))}</td>
            </tr>
          </tbody>
        </table>

        <h3 style="margin:0 0 10px 0;font-size:14px;color:#1E6C46;">2. Resumen de Ingresos por Hotel</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <thead>
            <tr style="background:#E6F2EC;color:#1E6C46;">
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Hotel / Sede</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Ingresos Caja</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Ingresos Control</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Diferencia</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:center;">Hab. Concuerdan</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:center;">Hab. con Diferencia</th>
            </tr>
          </thead>
          <tbody>
            ${
              hotelRows ||
              `<tr><td colspan="6" style="padding:10px;border:1px solid #E5E7EB;text-align:center;color:#6B7280;">Sin movimientos de ingresos registrados.</td></tr>`
            }
          </tbody>
        </table>

        <h3 style="margin:0 0 10px 0;font-size:14px;color:#991B1B;">3. Diferencias Encontradas en Ingresos (${
          rec.discrepancyRooms.length
        })</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px;">
          <thead>
            <tr style="background:#FEE2E2;color:#991B1B;">
              <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Hotel</th>
              <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Habitación</th>
              <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Estado</th>
              <th style="padding:8px;border:1px solid #FECACA;text-align:right;">Caja</th>
              <th style="padding:8px;border:1px solid #FECACA;text-align:right;">Control</th>
              <th style="padding:8px;border:1px solid #FECACA;text-align:right;">Diferencia</th>
              <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Detalle y Observación</th>
            </tr>
          </thead>
          <tbody>${discrepancyRowsHtml}</tbody>
        </table>

        <h3 style="margin:0 0 10px 0;font-size:14px;color:#166534;">4. Habitaciones que Concuerdan (${
          rec.matchedRooms.length
        })</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px;">
          <thead>
            <tr style="background:#DCFCE7;color:#166534;">
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:left;">Hotel</th>
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:left;">Habitación</th>
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:left;">Estado</th>
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:right;">Caja</th>
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:right;">Control</th>
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:right;">Diferencia</th>
              <th style="padding:8px;border:1px solid #BBF7D0;text-align:left;">Detalle</th>
            </tr>
          </thead>
          <tbody>${matchedRowsHtml}</tbody>
        </table>

        <h3 style="margin:0 0 10px 0;font-size:14px;color:#1E6C46;">5. Cruce de Salidas / Egresos de Caja</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px;">
          <thead>
            <tr style="background:#F3F4F6;color:#111827;">
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Estado</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Valor</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Medio de Pago</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Registro en Caja</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Registro en Control</th>
            </tr>
          </thead>
          <tbody>
            ${
              allWithdrawRows ||
              `<tr><td colspan="5" style="padding:10px;border:1px solid #E5E7EB;text-align:center;color:#166534;">Sin egresos registrados en Caja ni en Tabla de Control (concuerda en $ 0).</td></tr>`
            }
          </tbody>
        </table>

        <h3 style="margin:0 0 10px 0;font-size:14px;color:#1E6C46;">6. Comparativo de Ingresos por Medio de Pago</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#E6F2EC;color:#1E6C46;">
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Medio de Pago</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Caja</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Control</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Diferencia</th>
            </tr>
          </thead>
          <tbody>
            ${
              methodRows ||
              `<tr><td colspan="4" style="padding:10px;border:1px solid #E5E7EB;text-align:center;color:#6B7280;">Sin movimientos por medio de pago.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderNoControlCajaSummaryHtml(report: FullReconciliationReport): string {
  const { cajaOnlySummary } = report;

  const hotelBlocks = cajaOnlySummary.byHotel
    .map((h) => {
      const roomRows = h.rooms
        .map(
          (r) => `
          <tr>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(r.roomLabel)}</td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;font-weight:600;">${escapeHtml(
              formatCOP(r.total)
            )}</td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;font-size:12px;">${escapeHtml(
              formatMethodMap(r.byMethod)
            )}</td>
            <td style="padding:7px 8px;border:1px solid #E5E7EB;font-size:12px;">${r.items
              .map(
                (i) =>
                  `${escapeHtml(i.concept || i.reasonOfPay || "Sin concepto")} (${escapeHtml(
                    i.userName
                  )})`
              )
              .join("<br/>")}</td>
          </tr>
        `
        )
        .join("");

      return `
        <h3 style="margin:16px 0 8px 0;font-size:14px;color:#1E6C46;">Hotel: ${escapeHtml(
          h.hotel
        )} — Total Caja: ${escapeHtml(formatCOP(h.total))}</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px;">
          <thead>
            <tr style="background:#E6F2EC;color:#1E6C46;">
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Habitación</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:right;">Total</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Medios de Pago</th>
              <th style="padding:8px;border:1px solid #D1D5DB;text-align:left;">Detalle</th>
            </tr>
          </thead>
          <tbody>${roomRows}</tbody>
        </table>
      `;
    })
    .join("");

  const withdrawRows = cajaOnlySummary.egresos
    .map(
      (w) => `
      <tr>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(w.userName)}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(w.method)}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;">${escapeHtml(
          w.concept || w.reasonOfWithdraw
        )}</td>
        <td style="padding:7px 8px;border:1px solid #E5E7EB;text-align:right;font-family:monospace;">${escapeHtml(
          formatCOP(w.amount)
        )}</td>
      </tr>
    `
    )
    .join("");

  return `
    <div style="margin-top:20px;padding:16px;border:1px solid #D1D5DB;border-radius:8px;background:#FFFFFF;">
      <h2 style="margin:0 0 12px 0;font-size:16px;color:#1E6C46;">Resumen de Movimientos Registrados en Caja</h2>
      <p style="margin:0 0 12px 0;font-size:13px;">
        <strong>Total Ingresos en Caja:</strong> ${escapeHtml(
          formatCOP(cajaOnlySummary.ingresosTotal)
        )} &nbsp;|&nbsp;
        <strong>Total Salidas/Egresos en Caja:</strong> ${escapeHtml(
          formatCOP(cajaOnlySummary.egresosTotal)
        )}
      </p>
      ${
        hotelBlocks ||
        `<p style="color:#6B7280;font-size:13px;">No se registraron ingresos en Caja durante esta ventana horaria.</p>`
      }
      <h3 style="margin:18px 0 8px 0;font-size:14px;color:#991B1B;">Salidas / Egresos en Caja (${
        cajaOnlySummary.egresos.length
      })</h3>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead>
          <tr style="background:#FEE2E2;color:#991B1B;">
            <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Usuario</th>
            <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Medio</th>
            <th style="padding:8px;border:1px solid #FECACA;text-align:left;">Concepto / Motivo</th>
            <th style="padding:8px;border:1px solid #FECACA;text-align:right;">Valor</th>
          </tr>
        </thead>
        <tbody>
          ${
            withdrawRows ||
            `<tr><td colspan="4" style="padding:10px;border:1px solid #E5E7EB;text-align:center;color:#6B7280;">Sin egresos registrados en Caja.</td></tr>`
          }
        </tbody>
      </table>
    </div>
  `;
}

export function buildReconciliationEmailHtml(
  report: FullReconciliationReport
): string {
  const alertBanner = report.alertMessage
    ? `
      <div style="margin-top:16px;padding:14px 16px;border-radius:8px;background:${
        report.scenario === "NO_CONTROL_FOUND" ? "#FEE2E2" : "#FEF9C3"
      };border-left:5px solid ${
        report.scenario === "NO_CONTROL_FOUND" ? "#DC2626" : "#CA8A04"
      };color:#111827;font-size:13px;">
        <strong>${escapeHtml(report.alertMessage)}</strong>
        ${
          report.scenario === "MULTIPLE_CONTROLS_ALERT"
            ? `<ul style="margin:8px 0 0 18px;padding:0;">
                ${report.allControlsMeta
                  .map(
                    (m) =>
                      `<li>Control #${m.index} — Usuario: <strong>${escapeHtml(
                        m.userName
                      )}</strong> — Guardado: ${escapeHtml(m.updatedAtFormatted)}</li>`
                  )
                  .join("")}
              </ul>`
            : ""
        }
      </div>
    `
    : "";

  let bodyContent = "";
  if (report.scenario === "NO_CONTROL_FOUND") {
    bodyContent = renderNoControlCajaSummaryHtml(report);
  } else {
    bodyContent = report.reconciliations
      .map((rec, idx) => {
        const title =
          report.scenario === "TWO_CONTROLS"
            ? `Informe de Cruce #${idx + 1} de 2 (Control #${rec.controlMeta.index})`
            : report.scenario === "MULTIPLE_CONTROLS_ALERT"
            ? `Informe de Cruce — Último Control Registrado (#${rec.controlMeta.index} de ${report.controlsFoundCount})`
            : `Informe de Cruce Diario (${report.controlDate})`;
        return renderSingleReconciliationHtml(rec, title);
      })
      .join("");
  }

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head><meta charset="UTF-8" /></head>
    <body style="margin:0;padding:0;background:#F3F4F6;font-family:Arial,Helvetica,sans-serif;color:#1F2937;">
      <div style="max-width:960px;margin:0 auto;padding:20px;">
        <div style="background:#1E6C46;color:#FFFFFF;padding:20px 24px;border-radius:10px 10px 0 0;border-bottom:4px solid #FFE600;">
          <h1 style="margin:0;font-size:20px;letter-spacing:0.5px;">ATAMSA — Informe de Cruce de Caja vs Control de Recepción</h1>
          <p style="margin:6px 0 0 0;font-size:13px;opacity:0.95;">
            <strong>Fecha Control de Recepción:</strong> ${escapeHtml(report.controlDate)}<br/>
            <strong>Ventana de Caja comparada:</strong> ${escapeHtml(report.windowLabel)}
          </p>
        </div>

        <div style="background:#FFFFFF;padding:18px 24px;border-radius:0 0 10px 10px;border:1px solid #E5E7EB;border-top:none;">
          ${alertBanner}
          ${bodyContent}
          <p style="margin-top:24px;font-size:11px;color:#6B7280;text-align:center;">
            Reporte generado automáticamente por el sistema ATAMSA. Se adjunta copia en PDF para archivo y auditoría.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// --- Generación de PDF con PDFKit ---

function ensurePdfSpace(doc: PDFKit.PDFDocument, neededHeight: number) {
  if (doc.y + neededHeight > doc.page.height - 55) {
    doc.addPage();
  }
}

function drawPdfTable(
  doc: PDFKit.PDFDocument,
  headers: string[],
  rows: string[][],
  colWidths: number[],
  headerBg = "#1E6C46",
  headerTextColor = "#FFFFFF"
) {
  const startX = 40;
  const totalWidth = colWidths.reduce((a, b) => a + b, 0);

  const drawHeader = () => {
    ensurePdfSpace(doc, 24);
    const y = doc.y;
    doc.save();
    doc.rect(startX, y, totalWidth, 18).fill(headerBg);
    doc.fillColor(headerTextColor).font("Helvetica-Bold").fontSize(8.5);
    let x = startX;
    headers.forEach((h, i) => {
      doc.text(h, x + 4, y + 5, { width: colWidths[i] - 8, align: "left" });
      x += colWidths[i];
    });
    doc.restore();
    doc.y = y + 18;
  };

  drawHeader();

  doc.font("Helvetica").fontSize(8).fillColor("#1F2937");

  rows.forEach((row, rIdx) => {
    const heights = row.map((cell, i) =>
      doc.heightOfString(String(cell || ""), { width: colWidths[i] - 8 })
    );
    const rowHeight = Math.max(16, Math.max(...heights) + 8);

    if (doc.y + rowHeight > doc.page.height - 55) {
      doc.addPage();
      drawHeader();
      doc.font("Helvetica").fontSize(8).fillColor("#1F2937");
    }

    const y = doc.y;
    if (rIdx % 2 === 1) {
      doc.save();
      doc.rect(startX, y, totalWidth, rowHeight).fill("#F9FAFB");
      doc.restore();
    }

    doc.save();
    doc.strokeColor("#E5E7EB").lineWidth(0.5);
    doc.rect(startX, y, totalWidth, rowHeight).stroke();
    doc.restore();

    let x = startX;
    row.forEach((cell, i) => {
      doc.text(String(cell || ""), x + 4, y + 4, {
        width: colWidths[i] - 8,
        align: "left",
      });
      x += colWidths[i];
    });

    doc.y = y + rowHeight;
  });

  doc.moveDown(0.8);
}

function renderSingleReconciliationPdf(
  doc: PDFKit.PDFDocument,
  rec: SingleReconciliation,
  title: string
) {
  ensurePdfSpace(doc, 70);
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor("#1E6C46")
    .text(title);

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#374151")
    .text(
      `Estado: ${
        rec.concuerda
          ? "CONCUERDA 100%"
          : `CON DIFERENCIAS (${rec.summary.totalDiferenciasEncontradas})`
      }  |  Usuario Control: ${rec.controlMeta.userName}  |  Guardado: ${
        rec.controlMeta.updatedAtFormatted
      }`
    );
  doc.text(
    `Caja Inicio 7 AM: ${formatCOP(
      rec.controlMeta.valorCajaInicio7AM
    )}  |  Caja Final Control: ${formatCOP(rec.controlMeta.valorCajaFinalDia)}`
  );
  doc.moveDown(0.6);

  // 1. Resumen General
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#1E6C46").text("1. Resumen General");
  doc.moveDown(0.3);
  drawPdfTable(
    doc,
    ["Concepto", "Total Caja", "Total Control", "Diferencia"],
    [
      [
        "Ingresos Totales",
        formatCOP(rec.summary.cajaIngresosTotal),
        formatCOP(rec.summary.controlIngresosTotal),
        formatCOP(rec.summary.diferenciaIngresos),
      ],
      [
        "Salidas / Egresos Totales",
        formatCOP(rec.summary.cajaEgresosTotal),
        formatCOP(rec.summary.controlEgresosTotal),
        formatCOP(rec.summary.diferenciaEgresos),
      ],
    ],
    [175, 115, 115, 110]
  );

  // 2. Resumen por Hotel
  ensurePdfSpace(doc, 50);
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#1E6C46").text("2. Resumen de Ingresos por Hotel");
  doc.moveDown(0.3);
  drawPdfTable(
    doc,
    ["Hotel", "Caja", "Control", "Diferencia", "Concuerdan", "Diferencias"],
    rec.hotelSummaries.length > 0
      ? rec.hotelSummaries.map((h) => [
          h.hotel,
          formatCOP(h.cajaTotal),
          formatCOP(h.controlTotal),
          formatCOP(h.difference),
          String(h.matchedRooms),
          String(h.discrepancyRooms),
        ])
      : [["Sin movimientos", "$ 0", "$ 0", "$ 0", "0", "0"]],
    [115, 95, 95, 90, 60, 60]
  );

  // 3. Diferencias en Ingresos
  ensurePdfSpace(doc, 50);
  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor("#991B1B")
    .text(`3. Diferencias Encontradas en Ingresos (${rec.discrepancyRooms.length})`);
  doc.moveDown(0.3);
  drawPdfTable(
    doc,
    ["Hotel", "Hab.", "Estado", "Caja", "Control", "Dif.", "Observación"],
    rec.discrepancyRooms.length > 0
      ? rec.discrepancyRooms.map((r) => [
          r.hotel,
          r.roomNumber,
          statusLabel(r.status),
          formatCOP(r.cajaTotal),
          formatCOP(r.controlTotal),
          formatCOP(r.difference),
          r.observations.join(" "),
        ])
      : [["-", "-", "Sin diferencias", "$ 0", "$ 0", "$ 0", "Todos los ingresos concuerdan."]],
    [72, 42, 78, 65, 65, 63, 130],
    "#991B1B",
    "#FFFFFF"
  );

  // 4. Habitaciones que Concuerdan
  ensurePdfSpace(doc, 50);
  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor("#166534")
    .text(`4. Habitaciones que Concuerdan (${rec.matchedRooms.length})`);
  doc.moveDown(0.3);
  drawPdfTable(
    doc,
    ["Hotel", "Habitación", "Medio(s) de Pago", "Valor Caja", "Valor Control"],
    rec.matchedRooms.length > 0
      ? rec.matchedRooms.map((r) => [
          r.hotel,
          r.roomLabel,
          formatMethodMap(r.cajaByMethod),
          formatCOP(r.cajaTotal),
          formatCOP(r.controlTotal),
        ])
      : [["-", "-", "Sin habitaciones coincidentes", "$ 0", "$ 0"]],
    [95, 90, 160, 85, 85],
    "#166534",
    "#FFFFFF"
  );

  // 5. Egresos
  ensurePdfSpace(doc, 50);
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#1E6C46").text("5. Cruce de Salidas / Egresos");
  doc.moveDown(0.3);
  const withdrawRows: string[][] = [
    ...rec.withdrawals.methodMismatches.map((p) => [
      "Dif. Medio",
      formatCOP(p.caja.amount),
      `Caja: ${p.caja.method} / Ctrl: ${p.control.method}`,
      `${p.caja.concept || p.caja.reasonOfWithdraw} (${p.caja.userName})`,
      p.control.concepto || "-",
    ]),
    ...rec.withdrawals.onlyInCaja.map((w) => [
      "Solo Caja",
      formatCOP(w.amount),
      w.method,
      `${w.concept || w.reasonOfWithdraw} (${w.userName})`,
      "No registrado",
    ]),
    ...rec.withdrawals.onlyInControl.map((w) => [
      "Solo Control",
      formatCOP(w.amount),
      w.method,
      "No registrado",
      w.concepto || "-",
    ]),
    ...rec.withdrawals.matched.map((p) => [
      "Concuerda",
      formatCOP(p.caja.amount),
      p.caja.method,
      `${p.caja.concept || p.caja.reasonOfWithdraw} (${p.caja.userName})`,
      p.control.concepto || "-",
    ]),
  ];

  drawPdfTable(
    doc,
    ["Estado", "Valor", "Medio", "Caja", "Control"],
    withdrawRows.length > 0
      ? withdrawRows
      : [["Concuerda", "$ 0", "-", "Sin egresos en Caja", "Sin egresos en Control"]],
    [68, 72, 95, 145, 135]
  );

  // 6. Comparativo por Medio de Pago
  ensurePdfSpace(doc, 50);
  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor("#1E6C46")
    .text("6. Comparativo de Ingresos por Medio de Pago");
  doc.moveDown(0.3);
  drawPdfTable(
    doc,
    ["Medio de Pago", "Total Caja", "Total Control", "Diferencia"],
    rec.ingresosByMethod.length > 0
      ? rec.ingresosByMethod.map((m) => [
          m.method,
          formatCOP(m.cajaTotal),
          formatCOP(m.controlTotal),
          formatCOP(m.difference),
        ])
      : [["Sin movimientos", "$ 0", "$ 0", "$ 0"]],
    [175, 115, 115, 110]
  );
}

export function generateReconciliationPdf(
  report: FullReconciliationReport
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const buffers: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => buffers.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);

    // Encabezado institucional ATAMSA
    doc.rect(0, 0, doc.page.width, 62).fill("#1E6C46");
    doc.rect(0, 62, doc.page.width, 4).fill("#FFE600");

    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(14)
      .text("ATAMSA - INFORME DE CRUCE DE CAJA VS CONTROL DE RECEPCION", 40, 16, {
        align: "center",
      });
    doc
      .font("Helvetica")
      .fontSize(9)
      .text(
        `Fecha Control: ${report.controlDate}   |   Ventana Caja: ${report.windowLabel}`,
        40,
        38,
        { align: "center" }
      );

    doc.y = 80;
    doc.fillColor("#1F2937");

    if (report.alertMessage) {
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(report.scenario === "NO_CONTROL_FOUND" ? "#991B1B" : "#92400E")
        .text(report.alertMessage);
      if (report.scenario === "MULTIPLE_CONTROLS_ALERT") {
        doc.font("Helvetica").fontSize(8.5).fillColor("#374151");
        report.allControlsMeta.forEach((m) => {
          doc.text(
            `  - Control #${m.index}: ${m.userName} (Guardado: ${m.updatedAtFormatted})`
          );
        });
      }
      doc.moveDown(0.8);
    }

    if (report.scenario === "NO_CONTROL_FOUND") {
      const { cajaOnlySummary } = report;
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor("#1E6C46")
        .text("Movimientos Registrados en Caja (sin tabla de control presentada)");
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#1F2937")
        .text(
          `Total Ingresos Caja: ${formatCOP(
            cajaOnlySummary.ingresosTotal
          )}   |   Total Egresos Caja: ${formatCOP(cajaOnlySummary.egresosTotal)}`
        );
      doc.moveDown(0.6);

      const incomeRows: string[][] = [];
      cajaOnlySummary.byHotel.forEach((h) => {
        h.rooms.forEach((r) => {
          incomeRows.push([
            h.hotel,
            r.roomLabel,
            formatMethodMap(r.byMethod),
            formatCOP(r.total),
          ]);
        });
      });

      drawPdfTable(
        doc,
        ["Hotel", "Habitación", "Medios de Pago", "Total Caja"],
        incomeRows.length > 0
          ? incomeRows
          : [["-", "-", "Sin ingresos registrados en Caja", "$ 0"]],
        [105, 110, 210, 90]
      );

      ensurePdfSpace(doc, 50);
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#991B1B").text("Egresos Registrados en Caja");
      doc.moveDown(0.3);
      drawPdfTable(
        doc,
        ["Usuario", "Medio", "Concepto / Motivo", "Valor"],
        cajaOnlySummary.egresos.length > 0
          ? cajaOnlySummary.egresos.map((w) => [
              w.userName,
              w.method,
              w.concept || w.reasonOfWithdraw,
              formatCOP(w.amount),
            ])
          : [["-", "-", "Sin egresos registrados en Caja", "$ 0"]],
        [110, 90, 225, 90],
        "#991B1B",
        "#FFFFFF"
      );
    } else {
      report.reconciliations.forEach((rec, idx) => {
        if (idx > 0) {
          doc.addPage();
        }
        const title =
          report.scenario === "TWO_CONTROLS"
            ? `Informe de Cruce #${idx + 1} de 2 (Control #${rec.controlMeta.index})`
            : report.scenario === "MULTIPLE_CONTROLS_ALERT"
            ? `Informe de Cruce - Ultimo Control (#${rec.controlMeta.index} de ${report.controlsFoundCount})`
            : `Informe de Cruce Diario - ${report.controlDate}`;
        renderSingleReconciliationPdf(doc, rec, title);
      });
    }

    doc.end();
  });
}
