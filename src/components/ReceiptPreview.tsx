import React from 'react';
import { StoreSettings, SaleItem } from '../types';

interface Props {
  store: StoreSettings;
  items: SaleItem[];
  total: number;
  paymentMethod: string;
  operator?: string;
}

export default function ReceiptPreview({ store, items, total, paymentMethod, operator }: Props) {
  return (
    <div id="printable-receipt" className="bg-white p-6 w-full max-w-[80mm] mx-auto text-black font-mono text-sm leading-tight border border-dashed border-gray-300 rounded-lg">
      <div className="text-center mb-4">
        <h2 className="font-bold text-lg uppercase leading-none mb-1">{store.name}</h2>
        <p className="text-[10px] break-all">{store.document}</p>
        <p className="text-[10px]">{store.address}</p>
        <p className="text-[10px]">Tel: {store.phone}</p>
        <div className="border-b border-black my-2 border-dashed" />
        <p className="text-[11px] uppercase font-bold">{store.receiptHeader}</p>
      </div>

      <div className="mb-4">
        <div className="flex justify-between font-bold border-b border-black pb-1 mb-1 text-[10px]">
          <span className="flex-1">ITEM</span>
          <span className="w-16 text-center">QTD</span>
          <span className="w-16 text-right">TOTAL</span>
        </div>
        {items.map((item, i) => (
          <div key={i} className="flex justify-between py-0.5 text-[11px]">
            <span className="flex-1 truncate pr-2">{item.name}</span>
            <span className="w-16 text-center">{item.quantity}</span>
            <span className="w-16 text-right">{(item.quantity * item.salePrice).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-black pt-2 space-y-1">
        <div className="flex justify-between font-bold text-base">
          <span>TOTAL:</span>
          <span>R$ {total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span>FORMA PGTO:</span>
          <span className="uppercase font-bold">{paymentMethod}</span>
        </div>
      </div>

      <div className="mt-6 text-center text-[10px] space-y-1">
        <p>Operador: {operator || 'ADMIN'}</p>
        <p>Data: {new Date().toLocaleString('pt-BR')}</p>
        <div className="border-b border-black my-2 border-dashed" />
        <p className="font-bold text-[11px] uppercase">{store.receiptFooter}</p>
        <p className="text-[8px] opacity-50 mt-2">VendaMais PDV v1.0</p>
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          #printable-receipt, #printable-receipt * { visibility: visible; }
          #printable-receipt { 
            position: fixed; 
            left: 0; 
            top: 0; 
            width: 100%;
            max-width: none;
            border: none;
            padding: 0;
            margin: 0;
            box-shadow: none;
          }
        }
      `}} />
    </div>
  );
}
