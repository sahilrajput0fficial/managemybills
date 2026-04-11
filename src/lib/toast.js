/**
 * Global toast singleton to allow triggering toasts from anywhere without a ref.
 */
import { toast as sonnerToast } from 'sonner';

let toasterRef = null;

export const setToasterRef = (ref) => {
  toasterRef = ref;
};

export const toast = {
  show: (props) => {
    if (toasterRef) {
      return toasterRef.show(props);
    } else {
      console.warn('Toaster ref not set. Make sure <Toaster ref={setToasterRef} /> is rendered at the root.');
      return null;
    }
  },
  success: (message, title = 'Success') => {
    return toast.show({ message, title, variant: 'success' });
  },
  error: (message, title = 'Error') => {
    return toast.show({ message, title, variant: 'error' });
  },
  warning: (message, title = 'Warning') => {
    return toast.show({ message, title, variant: 'warning' });
  },
  info: (message, title = 'Info') => {
    return toast.show({ message, title, variant: 'default' });
  },
  loading: (message) => {
    return toast.show({ message, title: 'Loading...', variant: 'default', duration: Infinity });
  },
  dismiss: (id) => {
    sonnerToast.dismiss(id);
  }
};

export default toast;
