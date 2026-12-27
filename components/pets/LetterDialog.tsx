import React, { useEffect, useRef } from 'react';
import type { PetMessage } from '../../lib/petMessage';
import { ICONS, PetPicture, PixelIcon } from './parts';

/** The letter inside an envelope. */
export const LetterDialog: React.FC<{ message: PetMessage; onClose: () => void }> = ({ message, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="pet-ui pet-letter"
      aria-label={`Surat dari ${message.name || 'Anonim'}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="pet-letter-paper">
        <button type="button" className="pet-btn pet-close" aria-label="Tutup surat" onClick={() => ref.current?.close()}>
          <PixelIcon rows={ICONS.close} />
        </button>
        <p className="pet-letter-text">{message.message}</p>
        <div className="pet-letter-from">
          <div>
            <strong>{message.name || 'Anonim'}</strong>
            <time dateTime={message.createdAt}>
              {new Date(message.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </time>
          </div>
          <PetPicture look={message.look} />
        </div>
      </div>
    </dialog>
  );
};
