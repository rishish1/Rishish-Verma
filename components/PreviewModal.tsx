
import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import { Invoice, BusinessProfile } from '../types';
import PrintableInvoice from './PrintableInvoice';

interface PreviewModalProps {
  invoice: Invoice;
  business: BusinessProfile;
  onClose: () => void;
  onPrint: () => void;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ invoice, business, onClose, onPrint }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 no-print">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-md" 
        onClick={onClose} 
      />
      <div className="relative w-full max-w-4xl bg-gray-200 rounded-2xl shadow-2xl flex flex-col max-h-[95vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Toolbar */}
        <div className="bg-white border-b px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-bold text-gray-800">Print Preview</h3>
            <span className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-500 font-mono">
              {invoice.invoiceNumber}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onPrint}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors"
            >
              <Printer size={18} />
              Print Now
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Paper Container */}
        <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-gray-300/50">
          <div className="bg-white shadow-2xl w-full max-w-[210mm] min-h-[297mm] transform origin-top transition-transform">
            <PrintableInvoice invoice={invoice} business={business} />
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-white border-t px-6 py-3 text-center text-xs text-gray-400">
          Viewing high-fidelity document preview. Document will scale to fit your paper size.
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
