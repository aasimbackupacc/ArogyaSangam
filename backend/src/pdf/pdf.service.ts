import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

@Injectable()
export class PdfService {
  async generatePrescriptionPdf(data: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text(data.clinicName, { align: 'center' });
      doc.moveDown();
      doc.fontSize(14).text(`Doctor: ${data.doctorName}`, { align: 'right' });
      doc.fontSize(10).text(data.doctorQualification, { align: 'right' });
      if (data.doctorRegistrationNumber) {
        doc.fontSize(10).text(`Reg No: ${data.doctorRegistrationNumber}`, { align: 'right' });
      }
      
      doc.moveDown();
      doc.fontSize(12).text(`Patient: ${data.patientName} | Age: ${data.patientAge} | Gender: ${data.patientGender}`);
      doc.text(`Mobile: ${data.patientPhone || 'N/A'} | Weight: ${data.patientWeight} kg`);
      doc.text(`Date: ${new Date(data.date).toLocaleDateString()} | Type: ${data.consultationType || 'N/A'} | OPD No: ${data.opdNumber || 'N/A'}`);

      // Vitals
      if (data.vitals) {
        doc.moveDown();
        doc.fontSize(12).fillColor('black').text('Vitals:', { underline: true });
        const v = data.vitals;
        doc.fontSize(10).text(`BP: ${v.bloodPressure || '-'} | Pulse: ${v.pulseRate || '-'} bpm | Temp: ${v.temperature || '-'} °F | SPO2: ${v.spo2 || '-'}% | Sugar: ${v.sugarLevel || '-'} | Resp Rate: ${v.respiratoryRate || '-'}`);
      }
      
      // Chief Complaints
      if (data.chiefComplaints) {
        doc.moveDown();
        doc.fontSize(14).fillColor('black').text('Chief Complaints:', { underline: true });
        doc.fontSize(12).text(data.chiefComplaints);
      }

      doc.moveDown();
      doc.fontSize(14).fillColor('black').text('Diagnosis:', { underline: true });
      doc.fontSize(12).text(data.diagnosis);
      
      doc.moveDown();
      doc.fontSize(14).text('Medicines:', { underline: true });
      data.medicines.forEach((med: any, index: number) => {
        doc.fontSize(12).fillColor('black').text(`${index + 1}. ${med.name} (${med.strength || '-'})`);
        doc.fontSize(10).fillColor('black').text(`    Dose: ${med.dosage} (${med.timing || '-'}) | Route: ${med.route || '-'} | Duration: ${med.duration}`);
        if (med.notes) doc.fontSize(10).fillColor('grey').text(`    Instructions: ${med.notes}`);
        doc.moveDown(0.5);
      });

      if (data.tests && data.tests.length > 0) {
        doc.moveDown();
        doc.fontSize(14).fillColor('black').text('Lab Tests / Investigations:', { underline: true });
        data.tests.forEach((test: any) => {
          doc.fontSize(12).fillColor('black').text(`- ${test.testName}`);
          if (test.notes) doc.fontSize(10).fillColor('grey').text(`  Notes: ${test.notes}`);
        });
      }

      if (data.advice) {
        doc.moveDown();
        doc.fontSize(14).fillColor('black').text('Advice / Instructions:', { underline: true });
        doc.fontSize(12).text(data.advice);
      }

      if (data.followUpDate) {
        doc.moveDown();
        doc.fontSize(12).fillColor('red').text(`Follow-up Date: ${new Date(data.followUpDate).toLocaleDateString()}`, { align: 'right' });
      }

      doc.moveDown(4);
      doc.fontSize(12).fillColor('black').text('Digitally Signed by:', { align: 'right' });
      doc.fontSize(14).text(`Dr. ${data.doctorName}`, { align: 'right' });
      if (data.doctorRegistrationNumber) {
        doc.fontSize(10).text(`Reg No: ${data.doctorRegistrationNumber}`, { align: 'right' });
      }

      doc.end();
    });
  }
}
