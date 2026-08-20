import QRCode from 'qrcode';
import { Asset } from '../types';

export interface QrLabelOptions {
  includeAirportBranding?: boolean;
  paperSize?: 'label' | 'a4' | 'badge';
  qrSize?: number;
}

/**
 * Service to generate unique QR codes and printable labels for airport assets.
 */
export class QrGeneratorService {
  /**
   * Generates a unique, direct link back to the specific asset details view.
   */
  static getAssetDetailsUrl(asset: Asset): string {
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    // Uses URL query parameter assetId or hash route for instant direct linking
    return `${origin}${pathname}?assetId=${asset.id}`;
  }

  /**
   * Generates a high-definition PNG Data URL for a given string or URL payload.
   */
  static async generateQrDataUrl(
    payload: string,
    options: { width?: number; margin?: number; colorDark?: string; colorLight?: string } = {}
  ): Promise<string> {
    const {
      width = 400,
      margin = 2,
      colorDark = '#0F172A',
      colorLight = '#FFFFFF'
    } = options;

    try {
      return await QRCode.toDataURL(payload, {
        width,
        margin,
        color: {
          dark: colorDark,
          light: colorLight,
        },
        errorCorrectionLevel: 'H'
      });
    } catch (err) {
      console.error('Failed to generate QR data URL:', err);
      throw err;
    }
  }

  /**
   * Generates a printable HTML string designed for thermal label printers or browser printing.
   */
  static generatePrintableHtml(asset: Asset, qrDataUrl: string): string {
    const directUrl = this.getAssetDetailsUrl(asset);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Label QR Aset - ${asset.assetCode}</title>
        <style>
          @page {
            size: 80mm 50mm;
            margin: 0;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            margin: 0;
            padding: 8px;
            background: #ffffff;
            color: #0f172a;
            box-sizing: border-box;
            width: 80mm;
            height: 50mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .header {
            border-bottom: 2px solid #0284c7;
            padding-bottom: 4px;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .brand {
            font-size: 8pt;
            font-weight: 900;
            letter-spacing: 0.5px;
            color: #0369a1;
            text-transform: uppercase;
          }
          .sub-brand {
            font-size: 6pt;
            font-weight: 700;
            color: #64748b;
          }
          .body-content {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 4px;
          }
          .qr-box {
            width: 32mm;
            height: 32mm;
            flex-shrink: 0;
          }
          .qr-box img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }
          .info-box {
            flex: 1;
            overflow: hidden;
          }
          .code-badge {
            display: inline-block;
            background: #0f172a;
            color: #ffffff;
            font-family: monospace;
            font-weight: bold;
            font-size: 7.5pt;
            padding: 2px 4px;
            border-radius: 3px;
            margin-bottom: 3px;
          }
          .asset-name {
            font-size: 8.5pt;
            font-weight: 800;
            line-height: 1.1;
            color: #0f172a;
            margin-bottom: 3px;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          .meta-text {
            font-size: 6.5pt;
            color: #475569;
            line-height: 1.2;
          }
          .meta-text strong {
            color: #0f172a;
          }
          .footer {
            border-top: 1px dashed #cbd5e1;
            padding-top: 3px;
            font-size: 5.5pt;
            color: #64748b;
            text-align: center;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.3px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">IASSET BANDARA KNO</div>
            <div class="sub-brand">PT IAS Support Indonesia</div>
          </div>
          <div style="font-size: 6pt; font-weight: bold; color: #0284c7; background: #e0f2fe; padding: 1px 4px; border-radius: 3px;">
            ${asset.criticality || 'MEDIUM'}
          </div>
        </div>

        <div class="body-content">
          <div class="qr-box">
            <img src="${qrDataUrl}" alt="QR Code" />
          </div>
          <div class="info-box">
            <div class="code-badge">${asset.assetCode}</div>
            <div class="asset-name">${asset.name}</div>
            <div class="meta-text">
              <div><strong>Kategori:</strong> ${asset.category}</div>
              <div><strong>Lokasi:</strong> ${asset.locationDetails?.terminal || 'Terminal'} - ${asset.locationDetails?.zone || 'Zone'}</div>
              <div><strong>SN:</strong> ${asset.serialNumber || '-'}</div>
            </div>
          </div>
        </div>

        <div class="footer">
          SCAN QR DENGAN HP / APARATUR UNTUK DETAIL LIFECYCLE ASET
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;
  }

  /**
   * Downloads the QR code label as a standalone high-res PNG image.
   */
  static downloadQrImage(dataUrl: string, fileName: string): void {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${fileName}-QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
