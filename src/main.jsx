import { createRoot } from 'react-dom/client';
import ReactModal from './ReactModal.jsx';
import './ReactModal.css';

const rootElement = document.getElementById('react-modal-root');

if (!rootElement) {
  throw new Error('Could not find the React modal mount point.');
}

createRoot(rootElement).render(<ReactModal />);
