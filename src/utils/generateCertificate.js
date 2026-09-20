import jsPDF from "jspdf";

const generateCertificate = (name, role, score) => {
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 297;
  const pageHeight = 210;

  // Background subtle tint
  pdf.setFillColor(248, 250, 252);
  pdf.rect(0, 0, pageWidth, pageHeight, "F");

  // Outer decorative border
  pdf.setDrawColor(30, 41, 59);
  pdf.setLineWidth(3);
  pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Inner gold border
  pdf.setDrawColor(217, 119, 6);
  pdf.setLineWidth(1);
  pdf.rect(14, 14, pageWidth - 28, pageHeight - 28);

  // Header Title
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(30, 41, 59);
  pdf.setFontSize(26);
  pdf.text("AI INTERVIEW PREPARATION PLATFORM", pageWidth / 2, 36, {
    align: "center",
  });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(13);
  pdf.setTextColor(100, 116, 139);
  pdf.text("VERIFIED CERTIFICATE OF PERFORMANCE", pageWidth / 2, 45, {
    align: "center",
  });

  // Main Ribbon / Subtitle
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.setTextColor(217, 119, 6);
  pdf.text("CERTIFICATE OF COMPLETION", pageWidth / 2, 65, {
    align: "center",
  });

  // Body text
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(14);
  pdf.setTextColor(71, 85, 105);
  pdf.text("This is to proudly certify that", pageWidth / 2, 85, {
    align: "center",
  });

  // Candidate Name
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(28);
  pdf.setTextColor(15, 23, 42);
  pdf.text(name || "Candidate", pageWidth / 2, 104, {
    align: "center",
  });

  // Underline for name
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.5);
  pdf.line(pageWidth / 2 - 60, 108, pageWidth / 2 + 60, 108);

  // Achievement description
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(14);
  pdf.setTextColor(51, 65, 85);
  pdf.text(
    `has successfully completed the ${role || "Technical"} AI-powered Interview Assessment`,
    pageWidth / 2,
    124,
    { align: "center" }
  );

  // Score Badge box
  pdf.setFillColor(239, 246, 255);
  pdf.setDrawColor(59, 130, 246);
  pdf.setLineWidth(0.8);
  pdf.roundedRect(pageWidth / 2 - 45, 136, 90, 16, 3, 3, "FD");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(30, 64, 175);
  pdf.text(`Overall Score: ${score || 0}/100`, pageWidth / 2, 147, {
    align: "center",
  });

  // Footer / Signatures
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  pdf.setTextColor(100, 116, 139);

  // Date on left
  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  pdf.text(`Issue Date: ${dateStr}`, 35, 180);
  pdf.line(35, 172, 85, 172);

  // Verification Seal on right
  pdf.text("AI Verification Engine", pageWidth - 85, 180);
  pdf.line(pageWidth - 85, 172, pageWidth - 35, 172);

  pdf.save("Interview-Certificate.pdf");
};

export default generateCertificate;