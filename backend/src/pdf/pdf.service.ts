import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

@Injectable()
export class PdfService {
  async generatePrescriptionPdf(data: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      // Use standard A4 size with professional margins
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 40;
      const contentWidth = pageWidth - margin * 2;

      // 1. Header Section
      doc.font('Helvetica-Bold').fontSize(24).fillColor('#1e3a8a').text(data.clinicName, margin, margin);
      doc.moveDown(0.2);
      
      // Doctor details on the right
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#333333').text(`Dr. ${data.doctorName}`, margin, margin + 5, { align: 'right' });
      doc.font('Helvetica').fontSize(10).fillColor('#666666');
      if (data.doctorQualifications) doc.text(data.doctorQualifications, { align: 'right' });
      if (data.doctorSpecialization) doc.text(data.doctorSpecialization, { align: 'right' });
      if (data.doctorRegistrationNumber) doc.text(`Reg No: ${data.doctorRegistrationNumber}`, { align: 'right' });

      doc.moveDown(1);

      // Header Divider Line
      doc.moveTo(margin, doc.y).lineTo(pageWidth - margin, doc.y).lineWidth(2).strokeColor('#e2e8f0').stroke();
      doc.moveDown(1);

      // 2. Patient Information (in a rounded rectangle)
      const patientBoxY = doc.y;
      doc.roundedRect(margin, patientBoxY, contentWidth, 60, 5).fillAndStroke('#f8fafc', '#e2e8f0');
      
      const pDataY = patientBoxY + 12;
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(`Patient: ${data.patientName}`, margin + 15, pDataY);
      doc.font('Helvetica').fontSize(10).fillColor('#475569')
         .text(`Age: ${data.patientAge} | Gender: ${data.patientGender} | Weight: ${data.patientWeight} kg`, margin + 15, pDataY + 18);
      
      doc.font('Helvetica').fontSize(10).fillColor('#475569').text(`Date: ${new Date(data.date).toLocaleDateString()}`, margin + 15, pDataY, { align: 'right', width: contentWidth - 30 });
      doc.text(`Mobile: ${data.patientPhone || 'N/A'}`, margin + 15, pDataY + 18, { align: 'right', width: contentWidth - 30 });
      if (data.opdNumber) {
        doc.text(`OPD: ${data.opdNumber}`, margin + 15, pDataY + 32, { align: 'right', width: contentWidth - 30 });
      }

      doc.y = patientBoxY + 75;

      // 3. Vitals Section (Inline, subtle background)
      if (data.vitals) {
        const v = data.vitals;
        const vitalsArr: string[] = [];
        if (v.bloodPressure) vitalsArr.push(`BP: ${v.bloodPressure} mmHg`);
        if (v.pulseRate) vitalsArr.push(`Pulse: ${v.pulseRate} bpm`);
        if (v.temperature) vitalsArr.push(`Temp: ${v.temperature} °F`);
        if (v.spo2) vitalsArr.push(`SpO2: ${v.spo2}%`);
        if (v.sugarLevel) vitalsArr.push(`Sugar: ${v.sugarLevel}`);
        if (v.respiratoryRate) vitalsArr.push(`Resp: ${v.respiratoryRate} /min`);

        if (vitalsArr.length > 0) {
          doc.roundedRect(margin, doc.y, contentWidth, 25, 3).fill('#fff7ed');
          doc.font('Helvetica-Bold').fontSize(9).fillColor('#c2410c').text('VITALS: ', margin + 10, doc.y + 8, { continued: true });
          doc.font('Helvetica').fillColor('#9a3412').text(vitalsArr.join('  |  '));
          doc.y += 15;
        }
      }

      // Helper function for Section Headers
      const drawSectionHeader = (title: string, icon: string = '') => {
        doc.moveDown(1);
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#1e40af').text(`${icon} ${title}`);
        doc.moveTo(margin, doc.y).lineTo(pageWidth - margin, doc.y).lineWidth(1).strokeColor('#bfdbfe').stroke();
        doc.moveDown(0.5);
      };

      // 4. Clinical Notes
      if (data.chiefComplaints) {
        drawSectionHeader('Chief Complaints');
        doc.font('Helvetica').fontSize(11).fillColor('#334155').text(data.chiefComplaints, { lineGap: 3 });
      }

      if (data.diagnosis) {
        drawSectionHeader('Diagnosis');
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#334155').text(data.diagnosis, { lineGap: 3 });
      }

      // 5. Rx (Medicines)
      if (data.medicines && data.medicines.length > 0) {
        doc.moveDown(1.5);
        doc.font('Helvetica-Bold').fontSize(22).fillColor('#0f172a').text('Rx');
        doc.moveDown(0.5);
        
        data.medicines.forEach((med: any, index: number) => {
          // Check for medicineName (DB) or name (Frontend)
          const mName = med.medicineName || med.name || 'Unknown Medicine';
          const strength = med.strength ? ` ${med.strength}` : '';
          
          doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(`${index + 1}. ${mName}${strength}`);
          
          const details = `Dose: ${med.dosage} (${med.timing || '-'})   •   Route: ${med.route || '-'}   •   Duration: ${med.duration}`;
          doc.font('Helvetica').fontSize(10).fillColor('#475569').text(details, { indent: 15, lineGap: 2 });
          
          if (med.notes) {
            doc.font('Helvetica-Oblique').fontSize(9).fillColor('#64748b').text(`Instruction: ${med.notes}`, { indent: 15 });
          }
          doc.moveDown(0.8);
        });
      }

      // 6. Investigations
      if (data.tests && data.tests.length > 0) {
        drawSectionHeader('Investigations Recommended');
        data.tests.forEach((test: any) => {
          doc.font('Helvetica').fontSize(11).fillColor('#334155').text(`•  ${test.testName}`);
          if (test.notes) {
            doc.font('Helvetica-Oblique').fontSize(9).fillColor('#64748b').text(`    ${test.notes}`);
          }
          doc.moveDown(0.2);
        });
      }

      // 7. Advice
      if (data.advice) {
        drawSectionHeader('General Advice');
        doc.font('Helvetica').fontSize(11).fillColor('#334155').text(data.advice, { lineGap: 3 });
      }

      // 8. Footer (Pushed to bottom)
      const footerY = pageHeight - 120;
      if (doc.y > footerY - 50) doc.addPage(); // Ensure signature fits
      
      // Follow-up
      if (data.followUpDate) {
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#b91c1c')
           .text(`Follow-up Date: ${new Date(data.followUpDate).toLocaleDateString()}`, margin, footerY);
      }

      // Signature Area
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(`Dr. ${data.doctorName}`, margin, footerY + 20, { align: 'right' });
      doc.font('Helvetica').fontSize(10).fillColor('#64748b').text('Digitally Signed', margin, footerY + 35, { align: 'right' });

      // Bottom Bar
      doc.moveTo(margin, pageHeight - 40).lineTo(pageWidth - margin, pageHeight - 40).lineWidth(1).strokeColor('#e2e8f0').stroke();
      doc.font('Helvetica').fontSize(8).fillColor('#94a3b8').text('Generated by Doctor SaaS', margin, pageHeight - 30, { align: 'center' });

      doc.end();
    });
  }
}
