import jsPDF from "jspdf";

const generateCertificate = (name, role, score) => {
  const pdf = new jsPDF("landscape");

  pdf.setFontSize(28);
  pdf.text("AI INTERVIEW PLATFORM", 148, 30, {
    align: "center",
  });

  pdf.setFontSize(22);
  pdf.text("Certificate of Completion", 148, 55, {
    align: "center",
  });

  pdf.setFontSize(16);
  pdf.text("This certifies that", 148, 80, {
    align: "center",
  });

  pdf.setFontSize(26);
  pdf.text(name, 148, 100, {
    align: "center",
  });

  pdf.setFontSize(16);
  pdf.text(
    `Successfully completed the ${role} AI Interview`,
    148,
    120,
    { align: "center" }
  );

  pdf.setFontSize(18);
  pdf.text(`Score : ${score}/100`, 148, 145, {
    align: "center",
  });

  pdf.text(
    `Date : ${new Date().toLocaleDateString()}`,
    148,
    160,
    { align: "center" }
  );

  pdf.save("Interview-Certificate.pdf");
};

export default generateCertificate;