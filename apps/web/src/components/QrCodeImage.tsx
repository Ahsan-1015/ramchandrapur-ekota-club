'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode } from 'lucide-react';

interface QrCodeImageProps {
  value: string;
  size?: number;
  className?: string;
  alt?: string;
}

/**
 * Generates a scannable QR code image locally in the browser using the `qrcode` library.
 */
export function QrCodeImage({ value, size = 128, className = '', alt }: QrCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!value) return;

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#020617',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return <QrCode className={`text-slate-950 ${className}`} />;
  }

  return (
    <img
      src={dataUrl}
      alt={alt || `QR code for ${value}`}
      width={size}
      height={size}
      className={`object-contain ${className}`}
    />
  );
}
