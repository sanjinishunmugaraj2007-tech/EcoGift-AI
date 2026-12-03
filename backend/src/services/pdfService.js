const PDFDocument = require('pdfkit');

const formatINR = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

/**
 * Generates a corporate PDF quotation stream directly into an Express response.
 */
const streamQuotationPDF = (quotation, res) => {
  const doc = new PDFDocument({ margin: 45, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${quotation.quotationNumber}.pdf"`
  );

  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 98).fill('#1B4332');

  doc
    .fillColor('#FAF8F5')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('EcoGift AI', 45, 28);

  doc
    .fillColor('#D8F3DC')
    .fontSize(10)
    .font('Helvetica')
    .text('Thoughtful Gifting. Sustainable Impact.', 45, 55);

  doc
    .fillColor('#E9C46A')
    .fontSize(14)
    .font('Helvetica-Bold')
    .text('CORPORATE QUOTATION', 340, 30, { align: 'right', width: 210 });

  doc
    .fillColor('#FAF8F5')
    .fontSize(10)
    .font('Helvetica')
    .text(`Quotation #: ${quotation.quotationNumber}`, 340, 52, {
      align: 'right',
      width: 210,
    })
    .text(`Status: ${quotation.status}`, 340, 67, { align: 'right', width: 210 });

  // Metadata & Client Info
  let y = 120;
  doc.fillColor('#1F2937').fontSize(10).font('Helvetica-Bold').text('PREPARED FOR', 45, y);
  doc.text('QUOTATION DETAILS', 330, y);

  y += 16;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#374151')
    .text(quotation.customerSnapshot.companyName, 45, y)
    .text(`Attn: ${quotation.customerSnapshot.name}`, 45, y + 15)
    .text(`Email: ${quotation.customerSnapshot.email}`, 45, y + 30)
    .text(`Phone: ${quotation.customerSnapshot.phone}`, 45, y + 45);

  doc
    .text(`Issue Date: ${formatDate(quotation.createdAt)}`, 330, y)
    .text(`Valid Until: ${formatDate(quotation.validUntil)}`, 330, y + 15)
    .text(`Occasion: ${quotation.occasion}`, 330, y + 30)
    .text(`Total Hampers: ${quotation.recipientCount}`, 330, y + 45);

  // Bulk Summary Strip
  y += 75;
  doc.roundedRect(45, y, 505, 34, 4).fill('#EDF5F0');
  doc
    .fillColor('#1B4332')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(
      `Bulk Order Summary: ${quotation.recipientCount} hampers x ${formatINR(
        quotation.unitHamperPrice
      )} per hamper (before discount & GST)`,
      57,
      y + 11
    );

  // Table Header
  y += 50;
  doc.rect(45, y, 505, 24).fill('#2D6A4F');
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(9)
    .text('Product', 53, y + 7, { width: 195 })
    .text('Qty / Hamper', 250, y + 7, { width: 70, align: 'center' })
    .text('Unit Price', 325, y + 7, { width: 75, align: 'right' })
    .text('Total Qty', 405, y + 7, { width: 60, align: 'center' })
    .text('Line Total', 468, y + 7, { width: 74, align: 'right' });

  y += 24;
  doc.font('Helvetica').fontSize(9);

  quotation.itemsSnapshot.forEach((item, index) => {
    if (y > 680) {
      doc.addPage();
      y = 50;
    }

    const rowHeight = 28;
    if (index % 2 === 1) {
      doc.rect(45, y, 505, rowHeight).fill('#F8F9F7');
    }

    const totalQty = item.quantityPerHamper * quotation.recipientCount;
    const bulkLineTotal = item.lineTotalPerHamper * quotation.recipientCount;

    doc
      .fillColor('#1F2937')
      .font('Helvetica-Bold')
      .text(item.name, 53, y + 6, { width: 195, ellipsis: true })
      .font('Helvetica')
      .fillColor('#6B7280')
      .fontSize(8)
      .text(`${item.productCode} | Eco Score: ${item.sustainabilityScore}/100`, 53, y + 17, {
        width: 195,
      });

    doc
      .fillColor('#1F2937')
      .fontSize(9)
      .text(String(item.quantityPerHamper), 250, y + 9, { width: 70, align: 'center' })
      .text(formatINR(item.unitPrice), 325, y + 9, { width: 75, align: 'right' })
      .text(String(totalQty), 405, y + 9, { width: 60, align: 'center' })
      .text(formatINR(bulkLineTotal), 468, y + 9, { width: 74, align: 'right' });

    y += rowHeight;
  });

  // Divider
  y += 10;
  doc.moveTo(45, y).lineTo(550, y).strokeColor('#D1D5DB').stroke();

  // Personalization Details (if any)
  const p = quotation.personalizationSnapshot || {};
  if (p.includeMessageCard || p.includeBranding) {
    y += 12;
    doc
      .fillColor('#1B4332')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('PERSONALIZATION & BRANDING', 45, y);
    y += 14;
    doc.fillColor('#374151').font('Helvetica').fontSize(8.5);
    if (p.includeMessageCard) {
      doc.text(`Message Card: ${p.message || 'Custom corporate greeting included'}`, 45, y, {
        width: 245,
      });
      y += 14;
    }
    if (p.includeBranding) {
      doc.text(
        `Corporate Branding: ${p.brandingNotes || 'Custom logo sleeve / engraving included'}`,
        45,
        y,
        { width: 245 }
      );
      y += 14;
    }
  }

  // Totals Block (Right-aligned)
  const totalsY = Math.max(y - 20, y);
  const startTotalsY = Math.min(totalsY + 8, 635);
  let ty = startTotalsY;

  const drawTotalRow = (label, value, bold = false, color = '#374151') => {
    doc
      .fillColor(color)
      .font(bold ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(bold ? 10.5 : 9.5)
      .text(label, 330, ty, { width: 120 })
      .text(value, 450, ty, { width: 100, align: 'right' });
    ty += bold ? 20 : 16;
  };

  drawTotalRow('Products Subtotal:', formatINR(quotation.subtotal));
  if (quotation.personalizationCharge > 0) {
    drawTotalRow('Personalization:', formatINR(quotation.personalizationCharge));
  }
  if (quotation.packagingCharge > 0) {
    drawTotalRow('Eco Packaging:', formatINR(quotation.packagingCharge));
  }
  if (quotation.discount > 0) {
    drawTotalRow('Volume Discount:', `- ${formatINR(quotation.discount)}`, false, '#2D6A4F');
  }
  drawTotalRow('Applicable GST (18%):', formatINR(quotation.tax));

  doc.rect(325, ty, 225, 26).fill('#1B4332');
  doc
    .fillColor('#FAF8F5')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text('GRAND TOTAL:', 334, ty + 7, { width: 110 })
    .text(formatINR(quotation.total), 445, ty + 7, { width: 97, align: 'right' });

  // Terms & Conditions
  const termsY = Math.max(ty + 42, 665);
  if (termsY < 760) {
    doc
      .fillColor('#1B4332')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('TERMS & CONDITIONS', 45, termsY);
    doc
      .fillColor('#4B5563')
      .font('Helvetica')
      .fontSize(8)
      .text(
        '1. This quotation is valid until the date stated above and subject to real-time inventory availability at order confirmation.\n' +
          '2. Custom branding artwork / logo approvals are required at least 7 business days prior to dispatch.\n' +
          '3. All packaging utilizes recyclable, plastic-free eco-certified kraft materials.\n' +
          '4. Standard dispatch timeline is 7-14 business days depending on order volume and customization.',
        45,
        termsY + 13,
        { width: 505, lineGap: 2 }
      );
  }

  doc.end();
};

module.exports = {
  streamQuotationPDF,
};
