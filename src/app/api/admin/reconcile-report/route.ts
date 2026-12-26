import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import dbConnect from "@/lib/db";
import Payment from "@/lib/models/payment.model";
import Withdraw from "@/lib/models/withdraw.model";
import ReceptionControl from "@/lib/models/reception-control.model";
import Room from "@/lib/models/room.model";
import TravelerRecord from "@/lib/models/traveler.model";
import "@/lib/models/user.model";
import {
  buildFullReconciliationReport,
  resolveReconciliationWindow,
} from "@/lib/reconciliation";
import {
  buildReconciliationEmailHtml,
  buildReconciliationEmailSubject,
  generateReconciliationPdf,
} from "@/lib/reconciliationReport";

export const dynamic = "force-dynamic";

async function sendReconciliationEmail(
  subject: string,
  html: string,
  pdfBuffer: Buffer,
  controlDate: string
) {
  const recipient =
    process.env.RECONCILIATION_RECIPIENT || process.env.REPORT_RECIPIENT;

  if (!recipient) {
    throw new Error(
      "No se encontró destinatario configurado (RECONCILIATION_RECIPIENT o REPORT_RECIPIENT)."
    );
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_PORT === "465",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: recipient,
    subject,
    html,
    attachments: [
      {
        filename: `cruce-caja-${controlDate}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });
}

export async function GET(req: NextRequest) {
  console.log("Iniciando cruce diario de Caja vs Control de Recepción...");

  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const fechaParam = searchParams.get("fecha");
    const shouldSendEmail = searchParams.get("sendEmail") !== "false";

    if (fechaParam && !/^\d{4}-\d{2}-\d{2}$/.test(fechaParam.trim())) {
      return NextResponse.json(
        {
          success: false,
          error: "El parámetro 'fecha' debe tener el formato YYYY-MM-DD.",
        },
        { status: 400 }
      );
    }

    const { controlDate, startDate, endDate, windowLabel } =
      resolveReconciliationWindow(fechaParam);

    // Todas las consultas en paralelo con .lean() y proyección mínima para bajo consumo
    const [payments, withdrawals, controls, rooms, travelers] = await Promise.all([
      (Payment as any)
        .find({ createdAt: { $gte: startDate, $lte: endDate } })
        .select(
          "roomId cash typePayment reasonOfPay concept userId timeTransaction createdAt"
        )
        .populate("userId", "firstName lastName")
        .lean(),
      (Withdraw as any)
        .find({ createdAt: { $gte: startDate, $lte: endDate } })
        .select(
          "cash typeWithdraw reasonOfWithdraw concept userId timeTransaction createdAt"
        )
        .populate("userId", "firstName lastName")
        .lean(),
      (ReceptionControl as any)
        .find({ fecha: controlDate })
        .select(
          "fecha userId valorCajaInicio7AM valorCajaFinalDia ingresos egresos totales createdAt updatedAt"
        )
        .populate("userId", "firstName lastName email")
        .sort({ updatedAt: 1, createdAt: 1 })
        .lean(),
      (Room as any).find({}).select("roomNumber hotel").lean(),
      (TravelerRecord as any)
        .find({ createdAt: { $gte: startDate, $lte: endDate } })
        .select(
          "roomNumber headquarters name amountPaid paymentMethod reservationLocation reservedNights date arrivalTime user createdAt"
        )
        .populate("user", "firstName lastName")
        .lean(),
    ]);

    const report = buildFullReconciliationReport({
      controlDate,
      startDate,
      endDate,
      windowLabel,
      payments,
      withdrawals,
      controls,
      rooms,
      travelers,
    });

    let emailSent = false;
    if (shouldSendEmail) {
      const subject = buildReconciliationEmailSubject(report);
      const html = buildReconciliationEmailHtml(report);
      const pdfBuffer = await generateReconciliationPdf(report);

      await sendReconciliationEmail(subject, html, pdfBuffer, controlDate);
      emailSent = true;
      console.log(
        `Correo de cruce enviado correctamente para ${controlDate} (escenario: ${report.scenario}).`
      );
    }

    return NextResponse.json(
      {
        success: true,
        emailSent,
        message: emailSent
          ? `Informe de cruce para ${controlDate} enviado correctamente.`
          : `Informe de cruce para ${controlDate} generado (sin envío de correo).`,
        data: report,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error en GET /api/admin/reconcile-report:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Error al generar o enviar el cruce de caja.",
      },
      { status: 500 }
    );
  }
}
