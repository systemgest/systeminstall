// Utility to handle thermal printing via Electron IPC

export function printReceipt(data: any, printerName?: string) {
  // Check if we are running inside Electron
  const isElectron = /electron/i.test(navigator.userAgent);

  if (isElectron && (window as any).ipcRenderer) {
    if (printerName) {
      (window as any).ipcRenderer.send('print-silent', { printerName });
    } else {
      (window as any).ipcRenderer.send('print-receipt', data);
    }
  } else {
    console.log('Impressão solicitada (Modo Web/Simulação):', data);
    window.print();
  }
}
