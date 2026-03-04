import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/resend";

export async function POST(request: NextRequest) {
  try {
    const { name, email, company, subject, message } = await request.json();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Zorunlu alanları doldurun" },
        { status: 400 }
      );
    }

    // Admin'e email gönder
    const adminEmail = process.env.CONTACT_EMAIL ?? "destek@tradegate.io";

    await sendEmail({
      to: adminEmail,
      subject: `[İletişim] ${subject}`,
      html: `
        <h2>Yeni İletişim Formu</h2>
        <p><strong>Ad:</strong> ${name}</p>
        <p><strong>E-posta:</strong> ${email}</p>
        ${company ? `<p><strong>Firma:</strong> ${company}</p>` : ""}
        <p><strong>Konu:</strong> ${subject}</p>
        <hr />
        <p>${message.replace(/\n/g, "<br />")}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Mesaj gönderilemedi" },
      { status: 500 }
    );
  }
}
