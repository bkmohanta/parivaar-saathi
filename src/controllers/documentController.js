// Implements FR-08 (Medical Documents & Reports Controller)
/**
 * DOCUMENT CONTROLLER
 * Manages medical records, prescriptions, lab reports, and imaging scans.
 */

import { storageService } from '../services/storageService.js';
import { Document } from '../models/Document.js';
import { canPerform, PERMISSIONS } from './authController.js';

export const documentController = {
  /**
   * Retrieves medical documents with optional type filtering
   */
  getDocuments: (patientId = null, filterType = 'all') => {
    const docs = storageService.getDocuments();
    let filtered = patientId ? docs.filter((d) => d.patient_id === patientId) : docs;

    if (filterType && filterType !== 'all') {
      filtered = filtered.filter((d) => d.type === filterType);
    }

    return [...filtered].sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime());
  },

  /**
   * Uploads/registers a new medical document (with base64 or mock file url)
   */
  uploadDocument: (actorUser, docData) => {
    if (!canPerform(actorUser, PERMISSIONS.UPLOAD_DOCUMENT)) {
      throw new Error('Unauthorized: Only admins and caregivers can upload medical documents.');
    }

    const newDoc = new Document({
      ...docData,
      uploaded_by: actorUser.name || 'Caregiver',
      uploaded_at: new Date().toISOString()
    });

    return storageService.saveDocument(newDoc.toJSON());
  },

  /**
   * Deletes a medical document
   */
  deleteDocument: (actorUser, docId) => {
    if (!canPerform(actorUser, PERMISSIONS.DELETE_DOCUMENT)) {
      throw new Error('Unauthorized: Only admins and caregivers can delete documents.');
    }

    return storageService.deleteDocument(docId);
  }
};

export default documentController;
