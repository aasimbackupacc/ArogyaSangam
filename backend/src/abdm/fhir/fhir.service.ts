import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class FhirService {
  /**
   * Translates an internal HMIS Prescription into an ABDM-compliant FHIR R4 Bundle.
   * 
   * @param prescription The raw prescription record from the DB
   * @param patient The patient details
   * @param doctor The doctor details
   * @returns A stringified FHIR JSON payload
   */
  generatePrescriptionBundle(prescription: any, patient: any, doctor: any): string {
    // 1. Generate unique identifiers for FHIR Resources
    const bundleId = crypto.randomUUID();
    const compositionId = crypto.randomUUID();
    const patientResourceId = crypto.randomUUID();
    const practitionerId = crypto.randomUUID();
    const encounterId = crypto.randomUUID();
    
    // In a real implementation, we map DB medicines to multiple MedicationRequest resources
    // For this boilerplate, we'll serialize them into the Composition section.

    const fhirBundle = {
      resourceType: 'Bundle',
      id: bundleId,
      meta: {
        lastUpdated: new Date().toISOString(),
        profile: ['https://nrces.in/ndhm/fhir/r4/StructureDefinition/PrescriptionRecordBundle']
      },
      identifier: {
        system: 'https://ndhm.in/registry/prescription-record',
        value: prescription.prescriptionNumber
      },
      type: 'document',
      timestamp: new Date().toISOString(),
      entry: [
        {
          fullUrl: `Composition/${compositionId}`,
          resource: {
            resourceType: 'Composition',
            id: compositionId,
            status: 'final',
            type: {
              coding: [{
                system: 'http://snomed.info/sct',
                code: '440545006',
                display: 'Prescription record'
              }]
            },
            subject: { reference: `Patient/${patientResourceId}` },
            author: [{ reference: `Practitioner/${practitionerId}` }],
            encounter: { reference: `Encounter/${encounterId}` },
            date: new Date().toISOString(),
            title: `Prescription Record - ${prescription.prescriptionNumber}`,
            section: [
              {
                title: 'Clinical Notes',
                code: {
                  coding: [{ system: 'http://snomed.info/sct', code: '422836005', display: 'Chief complaint section' }]
                },
                text: { status: 'generated', div: `<div xmlns="http://www.w3.org/1999/xhtml">${prescription.clinicalNotes || prescription.chiefComplaints || 'N/A'}</div>` }
              },
              {
                title: 'Medications',
                text: { status: 'generated', div: `<div xmlns="http://www.w3.org/1999/xhtml">See structured data for medications.</div>` },
                // entry: [...] -> References to MedicationRequests would go here
              }
            ]
          }
        },
        {
          fullUrl: `Patient/${patientResourceId}`,
          resource: {
            resourceType: 'Patient',
            id: patientResourceId,
            name: [{ text: patient.name }],
            gender: patient.gender?.toLowerCase() || 'unknown',
            identifier: [
              {
                type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0203', code: 'MR' }] },
                system: 'https://healthid.ndhm.gov.in',
                value: patient.abhaNumber || patient.id
              }
            ]
          }
        },
        {
          fullUrl: `Practitioner/${practitionerId}`,
          resource: {
            resourceType: 'Practitioner',
            id: practitionerId,
            name: [{ text: doctor.name }],
            identifier: [
              {
                type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0203', code: 'MD' }] },
                system: 'https://ndhm.in/registry/practitioner',
                value: doctor.registrationNumber || 'N/A'
              }
            ]
          }
        },
        {
          fullUrl: `Encounter/${encounterId}`,
          resource: {
            resourceType: 'Encounter',
            id: encounterId,
            status: 'finished',
            class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: 'AMB', display: 'ambulatory' },
            subject: { reference: `Patient/${patientResourceId}` }
          }
        }
      ]
    };

    return JSON.stringify(fhirBundle);
  }

  /**
   * Translates an incoming FHIR R4 Bundle (from another hospital) into a simple readable format.
   * @param fhirJson The decrypted FHIR JSON payload
   */
  parseFhirBundle(fhirJson: string): any {
    try {
      const bundle = JSON.parse(fhirJson);
      if (bundle.resourceType !== 'Bundle' || !bundle.entry) {
        return { error: 'Invalid FHIR Bundle' };
      }

      // Extract basic info for the UI
      const parsedData: { title: string, date: string, hospital: string, doctor: string, notes: any[], medications: any[] } = {
        title: 'External Medical Record',
        date: bundle.timestamp || new Date().toISOString(),
        hospital: 'Unknown Provider',
        doctor: 'Unknown',
        notes: [],
        medications: []
      };

      bundle.entry.forEach((entry: any) => {
        const resource = entry.resource;
        if (!resource) return;

        if (resource.resourceType === 'Composition') {
          parsedData.title = resource.title || parsedData.title;
          
          if (resource.section) {
            resource.section.forEach((sec: any) => {
              if (sec.text && sec.text.div) {
                // Strip HTML tags for simple display
                const cleanText = sec.text.div.replace(/<[^>]+>/g, '').trim();
                if (cleanText && cleanText !== 'See structured data for medications.') {
                  parsedData.notes.push({ title: sec.title || 'Note', text: cleanText });
                }
              }
            });
          }
        } else if (resource.resourceType === 'Practitioner') {
          if (resource.name && resource.name[0] && resource.name[0].text) {
            parsedData.doctor = resource.name[0].text;
          }
        }
        // MedicationRequests could be parsed here
      });

      return parsedData;
    } catch (e) {
      return { error: 'Failed to parse FHIR JSON' };
    }
  }
}
