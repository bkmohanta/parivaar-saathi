// Implements FR-08 (Medical Documents & Reports)
import { generateId } from '../utils/generateId.js';

/**
 * Document Model
 * Represents an uploaded medical record, lab report, or prescription.
 * ERD Fields: id, patient_id, type, file_url
 */
export class Document {
  constructor({
    id = generateId(),
    patient_id = '',
    type = 'Lab Report', // 'Prescription' | 'Lab Report' | 'Discharge Summary' | 'Scan & Imaging' | 'Insurance'
    file_url = '',
    title = '',
    uploaded_at = new Date().toISOString(),
    uploaded_by = '',
    file_size = '250 KB',
    tags = []
  } = {}) {
    this.id = id;
    this.patient_id = patient_id;
    this.type = type;
    this.file_url = file_url;
    this.title = title;
    this.uploaded_at = uploaded_at;
    this.uploaded_by = uploaded_by;
    this.file_size = file_size;
    this.tags = tags;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Document(json);
  }

  toJSON() {
    return {
      id: this.id,
      patient_id: this.patient_id,
      type: this.type,
      file_url: this.file_url,
      title: this.title,
      uploaded_at: this.uploaded_at,
      uploaded_by: this.uploaded_by,
      file_size: this.file_size,
      tags: this.tags
    };
  }
}

export default Document;
