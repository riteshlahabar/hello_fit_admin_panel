// The document image, full size — client, 26-11-2026: "if click on image only
// show big image in same window as popup and give close button at the corner".
//
// Deliberately nothing but the image: no header bar, no footer, no actions.
// The close button sits on the corner of the picture itself, so the reviewer
// never loses the page underneath and comes straight back to the card they
// were deciding on.
//
// The `src` is the same short-lived signed URL the card's thumbnail already
// holds, so opening the viewer costs no second request.

import { Modal, ModalBody } from 'reactstrap';

const TrainerImageModal = ({
  title,
  src,
  onClose,
}: {
  title: string;
  /** Empty while nothing is being viewed — that is what keeps it closed. */
  src: string;
  onClose: () => void;
}) => (
  <Modal
    className='fade show hf-image-modal'
    size='lg'
    centered
    isOpen={src !== ''}
    toggle={onClose}>
    <ModalBody className='hf-image-body'>
      <button
        type='button'
        className='hf-image-close'
        onClick={onClose}
        aria-label='Close image'>
        ✕
      </button>
      {src ? <img src={src} alt={title} /> : null}
    </ModalBody>
  </Modal>
);

export default TrainerImageModal;
