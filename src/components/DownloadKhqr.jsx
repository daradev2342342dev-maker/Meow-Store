import React, { useState } from 'react';
import { encode } from 'uqr';

export function DownloadKhqr({ session, className }) {
  const [error, setError] = useState('');

  function download() {
    if (!(Date.parse(session.expires_at) > Date.now())) {
      setError('This QR code has expired.');
      return;
    }
    try {
      // Use whole pixels per module and a clear four-module margin for scanners.
      const { size, data } = encode(session.qr_string, { ecc: 'H', border: 4 });
      const scale = Math.ceil(1024 / size);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'black';
      data.forEach((row, y) => row.forEach((dark, x) => {
        if (dark) ctx.fillRect(x * scale, y * scale, scale, scale);
      }));

      const link = document.createElement('a');
      link.download = `ABAKHQR-${session.reference_id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setError('');
    } catch {
      setError('Could not download the image. Please try again.');
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={download}>Download image</button>
      {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
    </>
  );
}
