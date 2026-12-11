import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

@Injectable()
export class PdfService {
  async generatePrescriptionPdf(data: any, mode: 'full' | 'medicines' | 'tests' | 'lab' | 'radiology' = 'full'): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 40;
      const contentWidth = pageWidth - margin * 2;

      // Global Typography Settings for a cleaner, well-spaced look
      // (characterSpacing method is not globally supported in this pdfkit version, we rely on the lighter fonts and padding instead)

      // ---------------------------------------------------------
      // HELPER: DRAW ICON
      // ---------------------------------------------------------
      const drawIcon = (type: string, x: number, y: number, color: string) => {
        doc.save();
        doc.translate(x, y);
        doc.lineWidth(1.2).strokeColor(color); // Thinner line for a lighter feel
        switch (type) {
          case 'logo':
            doc.moveTo(8, 0).lineTo(8, 16).stroke();
            doc.moveTo(0, 8).lineTo(16, 8).stroke();
            break;
          case 'stethoscope':
            doc.circle(8, 6, 6).stroke();
            doc.moveTo(8, 12).lineTo(8, 16).stroke();
            break;
          case 'user':
            doc.circle(8, 5, 4).stroke();
            doc.path('M2,14 Q8,8 14,14').stroke();
            break;
          case 'calendar':
            doc.rect(2, 2, 12, 12).stroke();
            doc.moveTo(2, 6).lineTo(14, 6).stroke();
            doc.moveTo(5, 0).lineTo(5, 4).stroke();
            doc.moveTo(11, 0).lineTo(11, 4).stroke();
            break;
          case 'phone':
            doc.path('M3,3 C4,3 5,4 5,5 C5,8 8,11 11,11 C12,11 13,12 13,13 C13,14 12,15 11,15 C6,15 2,11 2,6 C2,5 3,3 3,3 Z').stroke();
            break;
          case 'clipboard':
            doc.rect(4, 4, 8, 10).stroke();
            doc.moveTo(6, 2).lineTo(10, 2).stroke();
            break;
          case 'heart':
            doc.path('M8,14 L3,9 C1,7 2,4 4,3 C5.5,2 7,3 8,5 C9,3 10.5,2 12,3 C14,4 15,7 13,9 Z').stroke();
            break;
          case 'plus-circle':
            doc.circle(8, 8, 7).fillAndStroke(color, color);
            doc.moveTo(8, 4).lineTo(8, 12).lineWidth(1.5).strokeColor('#fff').stroke();
            doc.moveTo(4, 8).lineTo(12, 8).lineWidth(1.5).strokeColor('#fff').stroke();
            break;
          case 'pill':
            doc.path('M4,12 L12,4 C14,2 16,4 14,6 L6,14 C4,16 2,14 4,12 Z').strokeColor(color).lineWidth(1.2).stroke();
            doc.moveTo(6, 10).lineTo(10, 6).stroke();
            break;
          case 'flask':
            doc.moveTo(6, 2).lineTo(10, 2).stroke();
            doc.moveTo(8, 2).lineTo(8, 8).stroke();
            doc.moveTo(8, 8).lineTo(4, 14).lineTo(12, 14).lineTo(8, 8).stroke();
            break;
          case 'hand-heart':
            doc.moveTo(4, 12).lineTo(12, 12).stroke();
            doc.circle(8, 6, 4).stroke();
            break;
          case 'tick':
            doc.moveTo(2, 6).lineTo(5, 9).lineTo(11, 3).stroke();
            break;
          case 'cross':
            doc.moveTo(3, 3).lineTo(9, 9).moveTo(9, 3).lineTo(3, 9).stroke();
            break;
        }
        doc.restore();
      };

      // ---------------------------------------------------------
      // 1. HEADER SECTION
      // ---------------------------------------------------------
      const headerY = margin;
      
      drawIcon('logo', margin, headerY + 4, '#003B95');
      doc.font('Helvetica').fontSize(22).fillColor('#003B95').text(data.clinicName || 'Arogya Sangam', margin + 25, headerY);
      doc.font('Helvetica').fontSize(9).fillColor('#64748b').text('Care. Compassion. Cure.', margin + 25, headerY + 28);

      const docInfoX = pageWidth - margin - 150;
      doc.font('Helvetica').fontSize(13).fillColor('#003B95').text(`Dr. ${data.doctorName}`, margin, headerY, { align: 'right', width: contentWidth - 45 });
      doc.font('Helvetica').fontSize(9).fillColor('#475569');
      if (data.doctorQualifications) doc.text(data.doctorQualifications, margin, headerY + 18, { align: 'right', width: contentWidth - 45 });
      if (data.doctorSpecialization) doc.text(data.doctorSpecialization, margin, headerY + 28, { align: 'right', width: contentWidth - 45 });
      if (data.doctorRegistrationNumber) doc.text(`OPD Reg. No: ${data.doctorRegistrationNumber}`, margin, headerY + 38, { align: 'right', width: contentWidth - 45 });

      doc.circle(pageWidth - margin - 18, headerY + 15, 18).strokeColor('#003B95').lineWidth(0.5).stroke();
      drawIcon('stethoscope', pageWidth - margin - 26, headerY + 7, '#003B95');

      doc.moveDown(2);

      // ---------------------------------------------------------
      // 2. PATIENT DETAILS BOX
      // ---------------------------------------------------------
      const pBoxY = doc.y;
      const pBoxHeight = 90; // Slightly taller for more breathing room
      
      doc.roundedRect(margin, pBoxY, contentWidth, pBoxHeight, 8).fillAndStroke('#F8FAFC', '#E2E8F0');
      
      const midX = pageWidth / 2;
      doc.moveTo(midX, pBoxY + 15).lineTo(midX, pBoxY + pBoxHeight - 15).dash(2, { space: 2 }).strokeColor('#CBD5E1').stroke();
      doc.undash();

      const leftColX = margin + 15;
      
      doc.circle(leftColX + 15, pBoxY + 30, 15).fill('#E2E8F0');
      drawIcon('user', leftColX + 7, pBoxY + 22, '#003B95');

      const nameX = leftColX + 40;
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Patient Name', nameX, pBoxY + 18);
      doc.font('Helvetica').fontSize(11).fillColor('#0F172A').text(data.patientName || 'N/A', nameX, pBoxY + 32);

      const ageGenderX = nameX;
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Age / Gender', ageGenderX, pBoxY + 55);
      doc.font('Helvetica').fontSize(10).fillColor('#0F172A').text(`${data.patientAge || 'N/A'} Y / ${data.patientGender || 'N/A'}`, ageGenderX, pBoxY + 68);

      const weightX = midX - 60;
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Weight', weightX, pBoxY + 55);
      doc.font('Helvetica').fontSize(10).fillColor('#0F172A').text(`${data.patientWeight || 'N/A'} kg`, weightX, pBoxY + 68);

      doc.moveTo(weightX - 10, pBoxY + 55).lineTo(weightX - 10, pBoxY + 75).lineWidth(0.5).strokeColor('#CBD5E1').stroke();

      const rightColX = midX + 25;
      
      drawIcon('calendar', rightColX, pBoxY + 18, '#003B95');
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Date', rightColX + 25, pBoxY + 16);
      doc.font('Helvetica').fontSize(9).fillColor('#0F172A').text(new Date(data.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), rightColX + 25, pBoxY + 28);

      drawIcon('phone', rightColX, pBoxY + 41, '#003B95');
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Mobile', rightColX + 25, pBoxY + 39);
      doc.font('Helvetica').fontSize(9).fillColor('#0F172A').text(data.patientPhone || 'N/A', rightColX + 25, pBoxY + 51);

      drawIcon('clipboard', rightColX, pBoxY + 64, '#003B95');
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('OPD No.', rightColX + 25, pBoxY + 62);
      doc.font('Helvetica').fontSize(9).fillColor('#0F172A').text(data.opdNumber || 'N/A', rightColX + 25, pBoxY + 74);

      doc.y = pBoxY + pBoxHeight + 15;

      // ---------------------------------------------------------
      // 3. VITALS BOX
      // ---------------------------------------------------------
      if (data.vitals && Object.keys(data.vitals).length > 0) {
        const vBoxY = doc.y;
        const vBoxHeight = 50; // Increased for breathing room
        doc.roundedRect(margin, vBoxY, contentWidth, vBoxHeight, 8).fillAndStroke('#FFF5EB', '#FFEDD5');
        
        drawIcon('heart', margin + 20, vBoxY + 18, '#E65100');
        doc.font('Helvetica').fontSize(10).fillColor('#E65100').text('VITALS', margin + 45, vBoxY + 20);
        
        const vParams = [
          { label: 'BP', val: data.vitals.bloodPressure ? `${data.vitals.bloodPressure} mmHg` : '-' },
          { label: 'Pulse', val: data.vitals.pulseRate ? `${data.vitals.pulseRate} bpm` : '-' },
          { label: 'Temp', val: data.vitals.temperature ? `${data.vitals.temperature} °F` : '-' },
          { label: 'SpO2', val: data.vitals.spo2 ? `${data.vitals.spo2}%` : '-' },
          { label: 'Sugar', val: data.vitals.sugarLevel || '-' },
          { label: 'Resp', val: data.vitals.respiratoryRate ? `${data.vitals.respiratoryRate} /min` : '-' }
        ];

        let currX = margin + 110;
        const colWidth = (contentWidth - 110) / vParams.length;

        vParams.forEach((v, i) => {
          doc.font('Helvetica').fontSize(8).fillColor('#475569').text(v.label, currX, vBoxY + 12, { width: colWidth, align: 'center' });
          doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(v.val, currX, vBoxY + 26, { width: colWidth, align: 'center' });
          
          if (i < vParams.length - 1) {
            doc.moveTo(currX + colWidth, vBoxY + 12).lineTo(currX + colWidth, vBoxY + 38).lineWidth(0.5).strokeColor('#FFEDD5').stroke();
          }
          currX += colWidth;
        });

        doc.y = vBoxY + vBoxHeight + 20;
      } else {
        doc.y += 10;
      }

      // ---------------------------------------------------------
      // 4. CHIEF COMPLAINTS & DIAGNOSIS
      // ---------------------------------------------------------
      if (mode === 'full') {
        const cdY = doc.y;
        
        drawIcon('clipboard', margin, cdY, '#003B95');
        doc.font('Helvetica').fontSize(9).fillColor('#003B95').text('CHIEF COMPLAINTS', margin + 25, cdY + 2);
        if (data.chiefComplaints) {
          doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(data.chiefComplaints, margin + 25, cdY + 20, { width: midX - margin - 30, lineGap: 3 });
        }

        drawIcon('plus-circle', midX + 10, cdY, '#003B95');
        doc.font('Helvetica').fontSize(9).fillColor('#003B95').text('DIAGNOSIS', midX + 35, cdY + 2);
        if (data.diagnosis) {
          doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(data.diagnosis, midX + 35, cdY + 20, { width: pageWidth - margin - midX - 40, lineGap: 3 });
        }

        doc.moveDown(1.5);
        const afterCdY = doc.y;
        doc.moveTo(margin, afterCdY).lineTo(pageWidth - margin, afterCdY).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
        doc.y = afterCdY + 15;
      }

      // ---------------------------------------------------------
      // 5. MEDICINES TABLE
      // ---------------------------------------------------------
      if ((mode === 'full' || mode === 'medicines') && data.medicines && data.medicines.length > 0) {
        drawIcon('pill', margin, doc.y, '#003B95');
        doc.font('Helvetica').fontSize(10).fillColor('#003B95').text('MEDICINES', margin + 25, doc.y + 2);
        doc.moveDown(1.5);

        const tableTop = doc.y;
        
        const c1X = margin; const c1W = 160;
        const c2X = c1X + c1W; const c2W = 60;
        const c3X = c2X + c2W; const c3W = 60;
        const c4X = c3X + c3W; const c4W = 60;
        const c5X = c4X + c4W; const c5W = 90;
        const c6X = c5X + c5W; const c6W = contentWidth - c1W - c2W - c3W - c4W - c5W;

        doc.roundedRect(margin, tableTop, contentWidth, 28, 4).fill('#003B95');
        
        const thY = tableTop + 9;
        doc.font('Helvetica').fontSize(8).fillColor('#FFFFFF');
        doc.text('Medicine Name', c1X + 10, thY, { width: c1W - 10 });
        doc.text('Morning', c2X, thY, { width: c2W, align: 'center' });
        doc.text('Afternoon', c3X, thY, { width: c3W, align: 'center' });
        doc.text('Evening', c4X, thY, { width: c4W, align: 'center' });
        doc.text('Duration / Timing', c5X, thY, { width: c5W, align: 'center' });
        doc.text('Instructions', c6X + 10, thY, { width: c6W - 10 });

        doc.y = tableTop + 28;

        data.medicines.forEach((med: any, index: number) => {
          const mName = med.medicineName || med.name || 'Unknown Medicine';
          const strength = med.strength ? `${med.strength}` : '';
          
          const dosageArr = (med.dosage || '0-0-0').split('-');
          const m = dosageArr[0] || '-';
          const a = dosageArr[1] || '-';
          const e = dosageArr[2] || '-';

          const rowY = doc.y;
          const rowHeight = 42; // More spacing between rows

          doc.rect(margin, rowY, contentWidth, rowHeight).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
          doc.moveTo(c2X, rowY).lineTo(c2X, rowY + rowHeight).stroke();
          doc.moveTo(c3X, rowY).lineTo(c3X, rowY + rowHeight).stroke();
          doc.moveTo(c4X, rowY).lineTo(c4X, rowY + rowHeight).stroke();
          doc.moveTo(c5X, rowY).lineTo(c5X, rowY + rowHeight).stroke();
          doc.moveTo(c6X, rowY).lineTo(c6X, rowY + rowHeight).stroke();

          // Vertically centered text and dispensed indicators
          if (data.isDispensed) {
            const isMedDispensed = med.isDispensed === true;
            if (isMedDispensed) {
              drawIcon('tick', c1X + 8, rowY + 12, '#10B981'); // Emerald green
            } else {
              drawIcon('cross', c1X + 8, rowY + 12, '#EF4444'); // Red
            }
            doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(mName, c1X + 26, rowY + 10, { width: c1W - 31, lineBreak: false });
            doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(strength, c1X + 26, rowY + 23, { width: c1W - 31, lineBreak: false });
          } else {
            doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(mName, c1X + 10, rowY + 10, { width: c1W - 15, lineBreak: false });
            doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(strength, c1X + 10, rowY + 23, { width: c1W - 15, lineBreak: false });
          }

          doc.font('Helvetica').fontSize(9).fillColor('#1E293B');
          doc.text(m !== '0' ? m : '-', c2X, rowY + 16, { width: c2W, align: 'center' });
          doc.text(a !== '0' ? a : '-', c3X, rowY + 16, { width: c3W, align: 'center' });
          doc.text(e !== '0' ? e : '-', c4X, rowY + 16, { width: c4W, align: 'center' });

          doc.font('Helvetica').fontSize(8).fillColor('#1E293B').text(`${med.duration} Days`, c5X, rowY + 10, { width: c5W, align: 'center' });
          doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(med.timing || '', c5X, rowY + 23, { width: c5W, align: 'center' });

          doc.font('Helvetica').fontSize(8).fillColor('#1E293B').text(med.route || 'Oral', c6X + 10, rowY + 10, { width: c6W - 15, lineBreak: false });
          doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(med.notes || '', c6X + 10, rowY + 23, { width: c6W - 15, lineBreak: false });

          doc.y = rowY + rowHeight;
          
          if (doc.y > pageHeight - 150) {
            doc.addPage();
            doc.y = margin;
          }
        });
        
        doc.roundedRect(margin, tableTop, contentWidth, doc.y - tableTop, 4).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
        
        doc.moveDown(1.5);
      }

      // ---------------------------------------------------------
      // 6. INVESTIGATIONS & ADVICE
      // ---------------------------------------------------------
      if (mode === 'full' || mode === 'tests' || mode === 'lab' || mode === 'radiology') {
        if (data.tests && data.tests.length > 0 || mode === 'full') {
          const beforeIaY = doc.y;
          doc.moveTo(margin, beforeIaY).lineTo(pageWidth - margin, beforeIaY).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
          doc.y = beforeIaY + 15;

          const iaY = doc.y;
          let currentInvY = iaY + 25;

          const commonRadiologyScans = ['X-Ray', 'Ultrasound (USG)', 'CT Scan', 'MRI', 'Mammography', 'PET Scan', 'ECG', '2D Echo', 'TMT', 'DEXA Scan', 'Endoscopy', 'Colonoscopy', 'Doppler Study'];
          const labTests = (data.tests || []).filter((t: any) => !commonRadiologyScans.includes(t.testName));
          const radiologyScans = (data.tests || []).filter((t: any) => commonRadiologyScans.includes(t.testName));

          let titlePrinted = false;

          if (mode === 'full' || mode === 'tests' || mode === 'lab') {
            if (!titlePrinted) {
              drawIcon('flask', margin, iaY, '#003B95');
              titlePrinted = true;
            }
            doc.font('Helvetica').fontSize(9).fillColor('#003B95').text('LAB TESTS RECOMMENDED', margin + 25, currentInvY - 23);
            
            if (labTests.length > 0) {
              labTests.forEach((test: any) => {
                doc.circle(margin + 28, currentInvY + 4, 1.5).fill('#1E293B');
                doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(test.testName + (test.notes ? ` - ${test.notes}` : ''), margin + 35, currentInvY, { width: mode === 'full' ? midX - margin - 40 : contentWidth - 45, lineGap: 3 });
                currentInvY = doc.y + (mode === 'full' ? 4 : 6);
              });
            } else if (mode === 'full') {
              doc.font('Helvetica').fontSize(9).fillColor('#64748B').text('None', margin + 35, currentInvY, { width: midX - margin - 40, lineGap: 3 });
              currentInvY = doc.y + 4;
            }
            currentInvY += 10;
          }

          if (mode === 'full' || mode === 'tests' || mode === 'radiology') {
            if (!titlePrinted) {
              drawIcon('flask', margin, iaY, '#003B95');
              titlePrinted = true;
            }
            doc.font('Helvetica').fontSize(9).fillColor('#003B95').text('RADIOLOGY SCANS RECOMMENDED', margin + 25, currentInvY - 5);
            currentInvY += 15;

            if (radiologyScans.length > 0) {
              radiologyScans.forEach((test: any) => {
                doc.circle(margin + 28, currentInvY + 4, 1.5).fill('#1E293B');
                doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(test.testName + (test.notes ? ` - ${test.notes}` : ''), margin + 35, currentInvY, { width: mode === 'full' ? midX - margin - 40 : contentWidth - 45, lineGap: 3 });
                currentInvY = doc.y + (mode === 'full' ? 4 : 6);
              });
            } else if (mode === 'full') {
              doc.font('Helvetica').fontSize(9).fillColor('#64748B').text('None', margin + 35, currentInvY, { width: midX - margin - 40, lineGap: 3 });
              currentInvY = doc.y + 4;
            }
          }

          if (mode === 'full') {
            drawIcon('hand-heart', midX + 10, iaY, '#003B95');
            doc.font('Helvetica').fontSize(9).fillColor('#003B95').text('GENERAL ADVICE', midX + 35, iaY + 2);
            if (data.advice) {
              doc.font('Helvetica').fontSize(9).fillColor('#1E293B').text(data.advice, midX + 35, iaY + 20, { width: pageWidth - margin - midX - 40, lineGap: 3 });
            }
          } else {
             doc.y = currentInvY + 15;
          }
        }
      }

      // ---------------------------------------------------------
      // 7. FOOTER & SIGNATURE
      // ---------------------------------------------------------
      const footerY = pageHeight - 140;
      if (doc.y > footerY - 40) doc.addPage();
      
      if (data.followUpDate) {
        const followBoxY = footerY;
        doc.roundedRect(margin, followBoxY, 150, 45, 8).fillAndStroke('#F8FAFC', '#E2E8F0');
        drawIcon('calendar', margin + 15, followBoxY + 15, '#003B95');
        doc.font('Helvetica').fontSize(7).fillColor('#64748B').text('FOLLOW-UP DATE', margin + 35, followBoxY + 10);
        doc.font('Helvetica').fontSize(10).fillColor('#D92D20').text(new Date(data.followUpDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), margin + 35, followBoxY + 23);
      }

      const sigX = pageWidth - margin - 150;
      doc.moveTo(sigX, footerY + 20).lineTo(pageWidth - margin, footerY + 20).lineWidth(0.5).strokeColor('#CBD5E1').stroke();
      
      if (data.doctorSignatureUrl && data.doctorSignatureUrl.startsWith('data:image')) {
        try {
          const base64Data = data.doctorSignatureUrl.replace(/^data:image\/\w+;base64,/, "");
          const imageBuffer = Buffer.from(base64Data, 'base64');
          doc.image(imageBuffer, sigX + 25, footerY - 25, { width: 100, align: 'center' });
        } catch(e) {
          console.error("Failed to render signature", e);
        }
      }

      doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(`Dr. ${data.doctorName}`, sigX, footerY + 25, { width: 150, align: 'center' });
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(data.doctorSpecialization || 'Doctor', sigX, footerY + 38, { width: 150, align: 'center' });
      doc.fontSize(7).text('Digitally Signed', sigX, footerY + 48, { width: 150, align: 'center' });

      // ---------------------------------------------------------
      // 8. BOTTOM BANNER
      // ---------------------------------------------------------
      const bannerHeight = 35;
      const bannerY = pageHeight - margin - bannerHeight;
      
      doc.roundedRect(margin, bannerY, contentWidth, bannerHeight, 8).fill('#F8FAFC');
      
      const bannerMidX = pageWidth / 2;
      doc.circle(bannerMidX - 100, bannerY + 17, 4).fillAndStroke('#003B95', '#003B95');
      doc.moveTo(bannerMidX - 102, bannerY + 17).lineTo(bannerMidX - 100, bannerY + 19).lineTo(bannerMidX - 98, bannerY + 15).strokeColor('#fff').lineWidth(1).stroke();
      doc.font('Helvetica').fontSize(8).fillColor('#475569').text('Thank you for trusting us with your health.', margin, bannerY + 14, { width: bannerMidX - margin - 110, align: 'right' });

      doc.circle(bannerMidX + 20, bannerY + 17, 4).fillAndStroke('#003B95', '#003B95');
      doc.font('Helvetica').fontSize(8).fillColor('#475569').text('Arogya Sangam Clinic, Your Health, Our Priority.', bannerMidX + 30, bannerY + 14);

      doc.end();
    });
  }

  async generateInvoicePdf(bill: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 40;
      const contentWidth = pageWidth - margin * 2;

      const clinicName = bill.tenant?.name || 'Arogya Sangam Hospital';
      const billDate = bill.date ? new Date(bill.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
      const dueDate = bill.dueDate ? new Date(bill.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : null;

      // 1. Header Banner
      doc.roundedRect(margin, margin, contentWidth, 72, 8).fill('#064e3b');
      doc.font('Helvetica-Bold').fontSize(18).fillColor('#FFFFFF').text(clinicName, margin + 18, margin + 16, { width: contentWidth - 180 });
      doc.font('Helvetica').fontSize(9).fillColor('#A7F3D0').text('Official Billing Statement & Healthcare Receipt', margin + 18, margin + 40);

      doc.font('Helvetica-Bold').fontSize(14).fillColor('#FFFFFF').text(bill.billNumber || 'INVOICE', margin, margin + 16, { align: 'right', width: contentWidth - 18 });
      doc.font('Helvetica').fontSize(9).fillColor('#D1FAE5').text(`Date: ${billDate}`, margin, margin + 36, { align: 'right', width: contentWidth - 18 });
      if (dueDate) {
        doc.text(`Due: ${dueDate}`, margin, margin + 49, { align: 'right', width: contentWidth - 18 });
      }

      // 2. Patient & Payment Metadata Cards
      let y = margin + 90;
      const cardWidth = (contentWidth - 14) / 2;
      doc.roundedRect(margin, y, cardWidth, 78, 8).fillAndStroke('#F8FAFC', '#E2E8F0');
      doc.roundedRect(margin + cardWidth + 14, y, cardWidth, 78, 8).fillAndStroke('#F8FAFC', '#E2E8F0');

      const age = bill.patient?.dob
        ? Math.max(0, new Date().getFullYear() - new Date(bill.patient.dob).getFullYear())
        : null;

      doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748B').text('BILLED TO PATIENT', margin + 14, y + 12);
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#0F172A').text(bill.patient?.name || 'Patient', margin + 14, y + 26, { width: cardWidth - 28 });
      doc.font('Helvetica').fontSize(9).fillColor('#475569').text(
        `Phone: ${bill.patient?.phone || 'N/A'}`,
        margin + 14,
        y + 44,
        { width: cardWidth - 28 }
      );
      doc.text(
        `${bill.patient?.gender || 'N/A'}${age !== null ? ` • ${age} yrs` : ''}`,
        margin + 14,
        y + 57,
        { width: cardWidth - 28 }
      );

      const rightX = margin + cardWidth + 28;
      const statusColor = bill.status === 'PAID' ? '#059669' : bill.status === 'PARTIALLY_PAID' ? '#D97706' : '#E11D48';
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748B').text('PAYMENT SUMMARY', rightX, y + 12);
      doc.font('Helvetica-Bold').fontSize(11).fillColor(statusColor).text(`Status: ${bill.status || 'UNPAID'}`, rightX, y + 26, { width: cardWidth - 28 });
      doc.font('Helvetica').fontSize(9).fillColor('#475569').text(
        `Payment Method: ${bill.paymentMethod || 'N/A'}`,
        rightX,
        y + 44,
        { width: cardWidth - 28 }
      );
      doc.text(`Currency: INR (Rs.)`, rightX, y + 57, { width: cardWidth - 28 });

      // 3. Line Items Table
      y += 96;
      doc.roundedRect(margin, y, contentWidth, 26, 4).fill('#ECFDF5');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#065F46');
      doc.text('#', margin + 10, y + 8, { width: 25 });
      doc.text('ITEM DESCRIPTION', margin + 38, y + 8, { width: 245 });
      doc.text('UNIT PRICE', margin + 290, y + 8, { width: 75, align: 'right' });
      doc.text('QTY', margin + 370, y + 8, { width: 45, align: 'center' });
      doc.text('AMOUNT', margin + 420, y + 8, { width: contentWidth - 432, align: 'right' });

      y += 30;
      const items = Array.isArray(bill.items) ? bill.items : [];
      items.forEach((it: any, idx: number) => {
        if (y > pageHeight - 170) {
          doc.addPage();
          y = margin;
        }
        const unitPrice = Number(it.unitPrice || 0);
        const quantity = Number(it.quantity || 1);
        const totalPrice = Number(it.totalPrice ?? unitPrice * quantity);

        doc.font('Helvetica').fontSize(9.5).fillColor('#1E293B');
        doc.text(String(idx + 1), margin + 10, y, { width: 25 });
        doc.text(it.description || '-', margin + 38, y, { width: 245 });
        doc.text(`Rs. ${unitPrice.toFixed(2)}`, margin + 290, y, { width: 75, align: 'right' });
        doc.text(String(quantity), margin + 370, y, { width: 45, align: 'center' });
        doc.font('Helvetica-Bold').text(`Rs. ${totalPrice.toFixed(2)}`, margin + 420, y, { width: contentWidth - 432, align: 'right' });

        y += 22;
        doc.moveTo(margin, y - 4).lineTo(margin + contentWidth, y - 4).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
      });

      // 4. Totals Summary Box
      y += 12;
      if (y > pageHeight - 150) {
        doc.addPage();
        y = margin;
      }

      const subtotal = Number(bill.subtotal || 0);
      const discountPct = Number(bill.discount || 0);
      const discountAmt = subtotal * (discountPct / 100);
      const postDiscount = Math.max(0, subtotal - discountAmt);
      const taxPct = Number(bill.tax || 0);
      const taxAmt = postDiscount * (taxPct / 100);
      const grandTotal = Number(bill.total ?? (postDiscount + taxAmt));

      const summaryX = margin + contentWidth - 220;
      doc.roundedRect(summaryX, y, 220, 92, 8).fillAndStroke('#F8FAFC', '#E2E8F0');
      doc.font('Helvetica').fontSize(9).fillColor('#475569');
      doc.text('Subtotal:', summaryX + 14, y + 12);
      doc.font('Helvetica-Bold').fillColor('#0F172A').text(`Rs. ${subtotal.toFixed(2)}`, summaryX + 14, y + 12, { align: 'right', width: 192 });

      doc.font('Helvetica').fillColor('#059669').text(`Discount (${discountPct}%):`, summaryX + 14, y + 28);
      doc.font('Helvetica-Bold').text(`- Rs. ${discountAmt.toFixed(2)}`, summaryX + 14, y + 28, { align: 'right', width: 192 });

      doc.font('Helvetica').fillColor('#475569').text(`Tax / GST (${taxPct}%):`, summaryX + 14, y + 44);
      doc.font('Helvetica-Bold').fillColor('#0F172A').text(`Rs. ${taxAmt.toFixed(2)}`, summaryX + 14, y + 44, { align: 'right', width: 192 });

      doc.moveTo(summaryX + 14, y + 61).lineTo(summaryX + 206, y + 61).lineWidth(0.75).strokeColor('#CBD5E1').stroke();
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#064e3b').text('Grand Total:', summaryX + 14, y + 69);
      doc.text(`Rs. ${grandTotal.toFixed(2)}`, summaryX + 14, y + 69, { align: 'right', width: 192 });

      // 5. Notes
      if (bill.notes) {
        doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748B').text('NOTES / INSTRUCTIONS', margin, y + 6);
        doc.font('Helvetica').fontSize(9).fillColor('#334155').text(bill.notes, margin, y + 20, { width: contentWidth - 240 });
      }

      // 6. Footer Banner
      const bannerY = pageHeight - margin - 32;
      doc.roundedRect(margin, bannerY, contentWidth, 32, 6).fill('#F8FAFC');
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(
        `This is a computer-generated invoice issued on behalf of ${clinicName} via Arogya Sangam. No signature is required.`,
        margin + 12,
        bannerY + 11,
        { align: 'center', width: contentWidth - 24 }
      );

      doc.end();
    });
  }
}
