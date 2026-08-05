import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function generatePDFReport(data: any) {
  // Initialize A4 PDF
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 15;

  // --- 1. HEADER SECTION ---
  doc.setFillColor(37, 99, 235); // Primary Blue
  doc.rect(0, 0, pageWidth, 25, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("InsightED Classroom Intelligence Report", 14, 16);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

  currentY = 35;

  // --- 2. SUMMARY METRICS CARDS ---
  doc.setTextColor(30, 41, 59); // Dark slate
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Executive Summary", 14, currentY);
  currentY += 8;

  const cardWidth = 42;
  const cardHeight = 22;
  const cardY = currentY;

  const metrics = [
    { label: "Total Students", value: String(data.summary.total_students) },
    { label: "Analyzed Doubts", value: String(data.summary.total_doubts) },
    { label: "Semantic Clusters", value: String(data.summary.total_clusters) },
    {
      label: "AI Confidence",
      value: `${(data.summary.average_confidence * 100).toFixed(0)}%`,
    },
  ];

  metrics.forEach((metric, index) => {
    const x = 14 + (cardWidth + 4.5) * index;

    // Draw Card Background
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, cardY, cardWidth, cardHeight, 2, 2, "FD");

    // Draw Label
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(metric.label, x + cardWidth / 2, cardY + 7, { align: "center" });

    // Draw Value
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(metric.value, x + cardWidth / 2, cardY + 16, { align: "center" });
  });

  currentY = cardY + cardHeight + 15;

  // --- 3. DISTRIBUTION BAR CHART ---
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Doubt Distribution by Topic", 14, currentY);
  currentY += 10;

  const chapters = data.chapter_distribution.slice(0, 5); // Top 5
  if (chapters.length > 0) {
    const maxCount = Math.max(...chapters.map((c: any) => c.count));
    const maxBarWidth = 90;

    chapters.forEach((item: any, i: number) => {
      const barY = currentY + i * 12;
      const barWidth = (item.count / maxCount) * maxBarWidth;

      // Label
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      const truncatedLabel =
        item.chapter.length > 35
          ? `${item.chapter.substring(0, 32)}...`
          : item.chapter;
      doc.text(truncatedLabel, 14, barY + 4);

      // Bar
      doc.setFillColor(59, 130, 246); // Blue bar
      doc.rect(90, barY - 1, barWidth, 6, "F");

      // Number
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(String(item.count), 90 + barWidth + 3, barY + 4);
    });

    currentY += chapters.length * 12 + 15;
  }

  // --- 4. PEDAGOGICAL INSIGHTS TABLE ---
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 41, 59);
  doc.text("Pedagogical Insights & Action Plans", 14, currentY);
  currentY += 5;

  const insightsBody = data.insights.map((i: any) => [
    `${i.title}\n\nMisconception:\n${i.misconception}`,
    `Explanation:\n${i.explanation}\n\nRevision Plan:\n• ${i.revision_plan.join("\n• ")}`,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [["Identified Concept Issue", "AI Pedagogical Strategy"]],
    body: insightsBody,
    theme: "grid",
    headStyles: { fillColor: [37, 99, 235], fontStyle: "bold" },
    styles: { fontSize: 9, cellPadding: 4, valign: "top" },
    columnStyles: { 0: { cellWidth: 70 } },
    margin: { left: 14, right: 14 },
  });

  // @ts-expect-error - jspdf-autotable adds lastAutoTable to doc
  currentY = doc.lastAutoTable.finalY + 15;

  // --- 5. PEER MENTORSHIP MATRIX TABLE ---
  // Check if we need a new page for the next section
  if (currentY > 250) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 41, 59);
  doc.text("Automated Peer Mentorship Pairings", 14, currentY);
  currentY += 5;

  const mentorshipBody = data.peer_pairings.map((p: any) => [
    p.topic,
    p.mentor_student_id,
    p.struggling_student_id,
    p.reason,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [["Topic", "Mentor", "Learner", "AI Reasoning"]],
    body: mentorshipBody,
    theme: "striped",
    headStyles: { fillColor: [15, 118, 110], fontStyle: "bold" },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 25 },
      2: { cellWidth: 25 },
    },
    margin: { left: 14, right: 14 },
  });

  // Save the document
  doc.save("InsightED_Classroom_Intelligence_Report.pdf");
}
