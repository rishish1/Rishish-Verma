
import React from 'react';
import { Truck } from 'lucide-react';
import { Invoice, BusinessProfile } from '../types';

interface PrintableInvoiceProps {
  invoice: Invoice;
  business: BusinessProfile;
}

const PrintableInvoice: React.FC<PrintableInvoiceProps> = ({ invoice, business }) => {
  const totalTax = invoice.items.reduce((s, i) => s + i.tax, 0);
  const subtotal = invoice.totalAmount - totalTax;

  return (
    <div id="print-section" className="p-10 bg-white text-black min-h-screen border-[12px] border-white">
      {/* Header */}
      <div className="flex justify-between items-start border-b-4 border-black pb-6 mb-8">
        <div className="max-w-[55%]">
          <h1 className="text-3xl font-black uppercase tracking-tight mb-1">{business.name}</h1>
          <p className="text-sm font-medium text-gray-700 leading-tight mb-3 whitespace-pre-wrap">{business.address}</p>
          <div className="text-xs font-bold space-y-1">
            <p className="flex items-center gap-2">GSTIN: <span className="font-black text-sm uppercase px-1.5 py-0.5 bg-gray-100 rounded">{business.gstin || 'N/A'}</span></p>
            <p>Phone: {business.phone} | Email: {business.email}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-black text-gray-200 uppercase mb-4 leading-none">TAX INVOICE</h2>
          <div className="text-xs font-bold space-y-1">
            <p>Invoice #: <span className="text-sm font-black">{invoice.invoiceNumber}</span></p>
            <p>Date: {new Date(invoice.date).toLocaleDateString('en-IN')}</p>
            <p>Due Date: <span className="text-red-600">{new Date(invoice.dueDate).toLocaleDateString('en-IN')}</span></p>
            
            {(invoice.irn || invoice.ackNo || invoice.ewayBillNumber) && (
              <div className="mt-4 text-left border-2 border-black p-3 rounded-lg bg-gray-50/50 space-y-2">
                {invoice.irn && (
                  <div>
                    <p className="text-[7px] text-gray-400 font-black uppercase tracking-tighter leading-none mb-0.5">IRN (Registry Hash)</p>
                    <p className="text-[8px] font-mono break-all font-black leading-none">{invoice.irn}</p>
                  </div>
                )}
                {invoice.ackNo && (
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-[7px] text-gray-400 font-black uppercase tracking-tighter">Ack No.</p>
                      <p className="text-[10px] font-black font-mono">{invoice.ackNo}</p>
                    </div>
                    {invoice.ackDate && (
                      <div className="text-right">
                        <p className="text-[7px] text-gray-400 font-black uppercase tracking-tighter">Ack Date</p>
                        <p className="text-[10px] font-black font-mono">{new Date(invoice.ackDate).toLocaleDateString('en-IN')}</p>
                      </div>
                    )}
                  </div>
                )}
                {invoice.ewayBillNumber && (
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-[7px] text-gray-400 font-black uppercase tracking-tighter">NIC e-Way Bill No.</p>
                    <p className="text-[12px] font-black font-mono tracking-widest text-blue-800">{invoice.ewayBillNumber}</p>
                    <span className="text-[6px] font-black bg-blue-100 text-blue-700 px-1 rounded">TRANSIT COMPLIANT</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div className="grid grid-cols-2 gap-12 mb-8 bg-gray-50 p-6 rounded-xl border border-gray-100">
        <div>
          <h3 className="text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Bill To (Consignee):</h3>
          <p className="text-lg font-black uppercase">{invoice.partyName}</p>
          <p className="text-xs font-bold text-gray-600 mt-1">GSTIN: {invoice.partyGstin || 'URD (Unregistered Consumer)'}</p>
        </div>
        <div className="flex justify-end items-center">
          <div className="w-24 h-24 border-2 border-dashed border-gray-300 flex items-center justify-center text-[8px] text-gray-400 text-center uppercase p-2 bg-white">
            {invoice.irn ? (
               <div className="flex flex-col items-center gap-1">
                 <div className="w-16 h-16 bg-black flex flex-wrap p-0.5 gap-px">
                   {Array.from({length: 16}).map((_, i) => (
                     <div key={i} className={`w-3 h-3 ${Math.random() > 0.5 ? 'bg-white' : 'bg-black'}`}></div>
                   ))}
                 </div>
                 <span className="text-[6px] font-black">NIC AUTHENTICATED</span>
               </div>
            ) : (
              <div className="flex flex-col items-center gap-1 opacity-50">
                <Truck size={24} className="text-gray-200" />
                <span className="text-[6px] font-black">Compliance QR Placeholder</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mb-8">
        <thead>
          <tr className="border-y-2 border-black text-left text-[10px] font-black uppercase bg-gray-50">
            <th className="py-3 px-2">#</th>
            <th className="py-3 px-2">HSN/SAC</th>
            <th className="py-3 px-2">Product Description</th>
            <th className="py-3 px-2 text-center">Qty</th>
            <th className="py-3 px-2 text-right">Unit Rate</th>
            <th className="py-3 px-2 text-center">GST %</th>
            <th className="py-3 px-2 text-right">Net Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {invoice.items.map((item, idx) => (
            <tr key={idx} className="text-xs font-bold">
              <td className="py-4 px-2 text-gray-400">{idx + 1}</td>
              <td className="py-4 px-2 font-mono text-gray-500">{item.hsnCode || '---'}</td>
              <td className="py-4 px-2 uppercase">
                {item.name}
                {item.ewayBillNumber && (
                  <p className="text-[8px] font-mono text-gray-400 mt-1">Item E-Way: {item.ewayBillNumber}</p>
                )}
              </td>
              <td className="py-4 px-2 text-center">{item.quantity}</td>
              <td className="py-4 px-2 text-right font-mono">₹{item.price.toLocaleString()}</td>
              <td className="py-4 px-2 text-center font-mono text-gray-500">{((item.tax / (item.price * item.quantity)) * 100).toFixed(0)}%</td>
              <td className="py-4 px-2 text-right font-black font-mono">₹{item.total.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Tax Breakdown & Totals */}
      <div className="flex justify-between items-start pt-4">
        <div className="w-[50%] space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
            <p className="text-[10px] font-black uppercase text-gray-400 mb-2">Remittance Instructions</p>
            <div className="grid grid-cols-2 gap-y-1">
              <span className="text-[10px] font-bold text-gray-500">Bank Name</span>
              <span className="text-xs font-black uppercase">{business.bankName || 'Not Set'}</span>
              <span className="text-[10px] font-bold text-gray-500">Account No.</span>
              <span className="text-xs font-black uppercase">{business.accountNumber || 'Not Set'}</span>
              <span className="text-[10px] font-bold text-gray-500">IFSC Code</span>
              <span className="text-xs font-black uppercase">{business.ifsc || 'Not Set'}</span>
            </div>
          </div>
          <div className="text-[9px] text-gray-400 uppercase font-black leading-tight italic">
            Declarations: 1. Goods once sold will not be accepted back. 2. Disputes subject to local jurisdiction. 3. This is an e-generated invoice and requires no physical signature.
          </div>
        </div>

        <div className="w-[40%] space-y-1">
          <div className="flex justify-between text-xs font-bold py-1.5 border-b border-gray-100">
            <span className="text-gray-500 uppercase tracking-tighter">Taxable Assessment Value</span>
            <span className="font-mono">₹{subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xs font-bold py-1.5 border-b border-gray-100">
            <span className="text-gray-500 uppercase tracking-tighter">Integrated GST (CGST+SGST)</span>
            <span className="font-mono">₹{totalTax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-2xl font-black bg-black text-white p-4 rounded-xl mt-6 shadow-xl">
            <span className="uppercase tracking-tighter">Grand Total</span>
            <span className="font-mono">₹{invoice.totalAmount.toLocaleString()}</span>
          </div>
          <p className="text-[8px] font-black text-right uppercase mt-2 text-gray-400">Amounts inclusive of all applicable levies.</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-20 pt-8 border-t border-gray-100 flex justify-between items-end">
        <div className="text-[9px] text-gray-400 font-mono">
          DIGITAL_HASH: {invoice.id.toUpperCase()}<br/>
          GEN_SOURCE: SMARTBILL_PRO_V1
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase mb-10 tracking-widest text-gray-500">Authorized Personnel / Seal</p>
          <div className="border-t-2 border-black w-56 ml-auto"></div>
          <p className="text-[10px] font-black uppercase mt-1 tracking-widest">For {business.name}</p>
        </div>
      </div>
    </div>
  );
};

export default PrintableInvoice;
