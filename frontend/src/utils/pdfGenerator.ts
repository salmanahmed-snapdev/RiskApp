import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export const generatePatientPdf = async (elementId: string, patientName: string) => {
  const input = document.getElementById(elementId);
  if (!input) {
    console.error("Element not found for PDF generation:", elementId);
    return;
  }

  // Temporarily hide elements that shouldn't be in the PDF (e.g., buttons, edit forms)
  const elementsToHide = input.querySelectorAll(".no-print");
  elementsToHide.forEach(el => (el as HTMLElement).style.display = "none");

  try {
    const canvas = await html2canvas(input, {
      scale: 2, // Increase scale for better resolution
      useCORS: true, // If images are from external sources
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${patientName.replace(/\s/g, "_")}_Risk_Report.pdf`);
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw new Error("Failed to generate PDF report.");
  } finally {
    // Restore hidden elements
    elementsToHide.forEach(el => (el as HTMLElement).style.display = "");
  }
};