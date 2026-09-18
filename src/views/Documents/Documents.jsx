// Implements FR-08 (Documents — Upload/Access Authorised Reports & Prescriptions)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  FileText,
  Upload,
  Search,
  Eye,
  Trash2,
  Tag,
  Download,
  Calendar,
  User,
  FileCheck
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/dateUtils.js';

export const Documents = () => {
  const {
    documents,
    uploadDocument,
    deleteDocument,
    canPerform,
    patient,
    currentUser
  } = useApp();

  const [typeFilter, setTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    type: 'Lab Report',
    file_url: '',
    tagsString: '',
    file_size: '350 KB'
  });

  const handleOpenUpload = () => {
    setFormData({
      title: '',
      type: 'Lab Report',
      file_url: 'mock-clinical-document.pdf',
      tagsString: 'Blood Test, Routine Check',
      file_size: '420 KB'
    });
    setIsUploadModalOpen(true);
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    const tags = formData.tagsString
      ? formData.tagsString.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    uploadDocument({
      title: formData.title,
      type: formData.type,
      file_url: formData.file_url || 'mock-clinical-document.pdf',
      file_size: formData.file_size,
      tags: tags
    });

    setIsUploadModalOpen(false);
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesType = typeFilter === 'all' || doc.type === typeFilter;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.tags && doc.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())));
    return matchesType && matchesSearch;
  });

  const getTypeBadgeVariant = (type) => {
    switch (type) {
      case 'Prescription':
        return 'success';
      case 'Lab Report':
        return 'info';
      case 'Scan & Imaging':
        return 'purple';
      case 'Insurance':
        return 'warning';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Medical Records & Prescriptions</h1>
          <p className="text-xs text-slate-500 mt-1">
            Authorised medical reports, doctor prescriptions, lab investigations, and insurance policies for{' '}
            <strong className="text-slate-800">{patient?.profile?.name}</strong>
          </p>
        </div>

        {canPerform('uploadDocument') && (
          <Button variant="primary" size="md" icon={Upload} onClick={handleOpenUpload}>
            Upload Document
          </Button>
        )}
      </div>

      {/* Filters Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by title, tag, or report name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-medium">Category:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-md py-1.5 px-3 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="all">All Document Types</option>
                <option value="Prescription">Prescriptions</option>
                <option value="Lab Report">Lab & Diagnostic Reports</option>
                <option value="Scan & Imaging">Scans & Digital Imaging</option>
                <option value="Insurance">Health Insurance & TPA</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={FileText}
              title="No documents found"
              description="No clinical records match your current search or category."
              actionLabel={canPerform('uploadDocument') ? 'Upload First Document' : ''}
              onAction={canPerform('uploadDocument') ? handleOpenUpload : null}
              actionIcon={Upload}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => (
            <Card key={doc.id} className="hover:border-slate-300 transition-colors flex flex-col justify-between">
              <div>
                <CardHeader className="py-3.5 px-4 bg-slate-50/70 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 text-blue-800 rounded">
                      <FileText className="w-4 h-4" />
                    </div>
                    <Badge variant={getTypeBadgeVariant(doc.type)} size="sm">
                      {doc.type}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">{doc.file_size}</span>
                </CardHeader>

                <CardContent className="p-4 space-y-2.5">
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-2">{doc.title}</h3>

                  <div className="text-[11px] text-slate-500 space-y-1">
                    <div>Uploaded: {formatDate(doc.uploaded_at)}</div>
                    <div>By: {doc.uploaded_by || 'Family Member'}</div>
                  </div>

                  {/* Tags */}
                  {doc.tags && doc.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {doc.tags.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </div>

              {/* Card Footer Actions */}
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between rounded-b-lg">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                >
                  <Eye className="w-3.5 h-3.5" /> View Record
                </button>

                {canPerform('deleteDocument') && (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(doc.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    title="Delete document"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Document Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Clinical Record or Prescription"
        subtitle="Store verified medical reports in the patient's digital repository"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <Input
            label="Document Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Fasting Blood Sugar & Lipid Profile - Sep 2026"
          />

          <Select
            label="Document Classification"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            options={[
              { value: 'Prescription', label: 'Doctor Prescription' },
              { value: 'Lab Report', label: 'Diagnostic / Blood Lab Report' },
              { value: 'Scan & Imaging', label: 'Scan & Digital Imaging (X-Ray, MRI, CT)' },
              { value: 'Discharge Summary', label: 'Hospital Discharge Summary' },
              { value: 'Insurance', label: 'Health Insurance Policy / TPA Card' }
            ]}
          />

          <Input
            label="Tags (Comma separated)"
            value={formData.tagsString}
            onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
            placeholder="e.g. Glucose, Lipid, Apollo, Dr Murthy"
            helperText="Tags make searching reports quick during consultations"
          />

          {/* Mock File Picker simulation */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Document File (.PDF / .JPG)
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-md p-4 text-center bg-slate-50/50">
              <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
              <span className="text-xs text-slate-700 font-medium block">
                lab_investigation_report_signed.pdf
              </span>
              <span className="text-[11px] text-slate-400">
                Simulated file attachment (Phase 1 mock storage)
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save to Repository
            </Button>
          </div>
        </form>
      </Modal>

      {/* Document Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Document Preview'}
        subtitle={`Classification: ${previewDoc?.type}`}
        maxWidth="max-w-2xl"
      >
        {previewDoc && (
          <div className="space-y-4">
            {/* Metadata Bar */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Category:</span>
                <strong className="text-slate-800">{previewDoc.type}</strong>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Date Uploaded:</span>
                <span className="text-slate-800">{formatDate(previewDoc.uploaded_at)}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Uploaded By:</span>
                <span className="text-slate-800">{previewDoc.uploaded_by}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">File Size:</span>
                <span className="text-slate-800 font-mono">{previewDoc.file_size}</span>
              </div>
            </div>

            {/* Simulated Medical Document Sheet */}
            <div className="border border-slate-300 rounded-lg p-6 bg-white font-mono text-xs text-slate-800 shadow-inner space-y-4">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900 uppercase">
                    PARIVAAR SAATHI — MEDICAL ARCHIVE RECORD
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Patient: {patient?.profile?.name} (ID: {patient?.id})
                  </div>
                </div>
                <Badge variant="success" size="sm">VERIFIED CLINICAL RECORD</Badge>
              </div>

              <div className="space-y-2 text-xs font-sans">
                <div className="font-semibold text-slate-900">{previewDoc.title}</div>
                <p className="text-slate-600 leading-relaxed">
                  This electronic archive verifies the uploaded documentation for {patient?.profile?.name}.
                  In Phase 2, this viewer will stream the encrypted PDF from secure cloud storage (GCS/S3)
                  with authorised digital physician signatures.
                </p>

                {previewDoc.tags && previewDoc.tags.length > 0 && (
                  <div className="pt-2">
                    <span className="font-semibold text-slate-500 text-xs mr-2">Indexing Tags:</span>
                    {previewDoc.tags.map((t, idx) => (
                      <span key={idx} className="mr-1 text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={() => alert('Simulated document download initiated.')}
              >
                Download Mock File
              </Button>
              <Button variant="primary" size="sm" onClick={() => setPreviewDoc(null)}>
                Close Preview
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={() => {
          if (deleteConfirmId) {
            deleteDocument(deleteConfirmId);
            setDeleteConfirmId(null);
          }
        }}
        title="Remove Medical Document"
        message="Are you sure you want to permanently delete this report from the patient repository?"
      />
    </div>
  );
};

export default Documents;
