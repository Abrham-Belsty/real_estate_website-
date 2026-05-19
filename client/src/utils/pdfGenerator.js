import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatETB } from './formatETB';

export const generatePropertyBrochure = (property, agentInfo) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();

  // Header background
  doc.setFillColor(10, 17, 40); // navy
  doc.rect(0, 0, pageW, 40, 'F');

  // Title
  doc.setTextColor(184, 134, 11); // gold
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Ethiopia Real Estate', 15, 18);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Premium Property Brochure', 15, 28);

  // Property title
  doc.setTextColor(10, 17, 40);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(property.title, 15, 55, { maxWidth: pageW - 30 });

  // Price
  doc.setTextColor(184, 134, 11);
  doc.setFontSize(16);
  doc.text(formatETB(property.price), 15, 68);

  // Status badge
  const statusColors = { for_sale: [16, 185, 129], for_rent: [59, 130, 246], sold: [239, 68, 68] };
  const [r, g, b] = statusColors[property.status] || [100, 100, 100];
  doc.setFillColor(r, g, b);
  doc.roundedRect(pageW - 50, 60, 35, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(property.status.replace('_', ' ').toUpperCase(), pageW - 32, 67, { align: 'center' });

  // Divider
  doc.setDrawColor(184, 134, 11);
  doc.setLineWidth(0.5);
  doc.line(15, 75, pageW - 15, 75);

  // Property details table
  const details = [
    ['Property Type', property.propertyType?.charAt(0).toUpperCase() + property.propertyType?.slice(1)],
    ['Location', `${property.location?.subCity ? property.location.subCity + ', ' : ''}${property.location?.city}, ${property.location?.region}`],
    ['Bedrooms', property.bedrooms ?? '—'],
    ['Bathrooms', property.bathrooms ?? '—'],
    ['Area', property.area ? `${property.area} sqm` : '—'],
    ['Status', property.status?.replace('_', ' ')],
  ];

  autoTable(doc, {
    startY: 80,
    head: [['Detail', 'Value']],
    body: details,
    theme: 'striped',
    headStyles: { fillColor: [10, 17, 40], textColor: [184, 134, 11] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { left: 15, right: 15 },
  });

  const afterTable = doc.lastAutoTable.finalY + 10;

  // Description
  doc.setTextColor(10, 17, 40);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 15, afterTable);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  const descLines = doc.splitTextToSize(property.description || '', pageW - 30);
  doc.text(descLines, 15, afterTable + 8);

  const afterDesc = afterTable + 8 + descLines.length * 5 + 10;

  // Amenities
  if (property.amenities?.length > 0) {
    doc.setTextColor(10, 17, 40);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Amenities', 15, afterDesc);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    const amenityText = property.amenities.join(' • ');
    const amenityLines = doc.splitTextToSize(amenityText, pageW - 30);
    doc.text(amenityLines, 15, afterDesc + 8);
  }

  // Agent info footer
  const footerY = doc.internal.pageSize.getHeight() - 35;
  doc.setFillColor(10, 17, 40);
  doc.rect(0, footerY, pageW, 35, 'F');

  doc.setTextColor(184, 134, 11);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Listed by:', 15, footerY + 10);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(agentInfo?.name || 'Agent', 15, footerY + 18);
  if (agentInfo?.phone) doc.text(`📞 ${agentInfo.phone}`, 15, footerY + 25);
  if (agentInfo?.email) doc.text(`✉ ${agentInfo.email}`, 80, footerY + 25);

  doc.save(`${property.title.replace(/\s+/g, '-')}-brochure.pdf`);
};

export const generateAmortizationPDF = (schedule, loanDetails) => {
  const doc = new jsPDF();
  const pageW = doc.internal.pageSize.getWidth();

  doc.setFillColor(10, 17, 40);
  doc.rect(0, 0, pageW, 30, 'F');
  doc.setTextColor(184, 134, 11);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Mortgage Amortization Schedule', 15, 18);

  doc.setTextColor(10, 17, 40);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Loan Amount: ${formatETB(loanDetails.principal)}  |  Rate: ${loanDetails.rate}%  |  Term: ${loanDetails.term} years`, 15, 40);
  doc.text(`Monthly Payment: ${formatETB(loanDetails.monthly)}  |  Total Interest: ${formatETB(loanDetails.totalInterest)}`, 15, 48);

  autoTable(doc, {
    startY: 55,
    head: [['Year', 'Principal Paid', 'Interest Paid', 'Remaining Balance']],
    body: schedule.map(row => [
      row.year,
      formatETB(row.principal),
      formatETB(row.interest),
      formatETB(row.balance),
    ]),
    headStyles: { fillColor: [10, 17, 40], textColor: [184, 134, 11] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  doc.save('amortization-schedule.pdf');
};
