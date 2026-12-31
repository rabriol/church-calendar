import { useEffect, useState } from 'react';
import { readerLayout } from '../utils/readerLayout';

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight, touch: window.matchMedia('(pointer: coarse)').matches });

export default function useReaderLayout(preference) {
  const [dimensions, setDimensions] = useState(viewport);
  useEffect(() => {
    const changed = () => {
      const next = viewport();
      // Ignore height-only fluctuations from the mobile address bar and keyboard.
      setDimensions(old => old.width === next.width && old.touch === next.touch ? old : next);
    };
    const pointer = window.matchMedia('(pointer: coarse)');
    window.addEventListener('resize', changed);
    pointer.addEventListener('change', changed);
    return () => {
      window.removeEventListener('resize', changed);
      pointer.removeEventListener('change', changed);
    };
  }, []);
  return { layout: readerLayout(preference, dimensions), dimensions };
}
