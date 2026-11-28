'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface SplitTextOptions {
  type?: 'lines' | 'words' | 'chars' | 'lines-words' | 'lines-words-chars';
  lineClass?: string;
  wordClass?: string;
  charClass?: string;
  maskClass?: string;
  preserveSpaces?: boolean;
  ariaLabel?: string;
}

interface SplitTextResult {
  elementRef: React.RefObject<HTMLElement | null>;
  lines: HTMLElement[];
  words: HTMLElement[];
  chars: HTMLElement[];
  split: () => void;
  revert: () => void;
}

/**
 * Custom text splitting utility that splits text into lines, words, and characters
 * Each line is wrapped in an overflow:hidden mask for reveal animations
 * Preserves accessibility with aria-label on parent and aria-hidden on split children
 */
export function useSplitText(options: SplitTextOptions = {}): SplitTextResult {
  const {
    type = 'lines-words',
    lineClass = 'split-line',
    wordClass = 'split-word',
    charClass = 'split-char',
    maskClass = 'split-mask',
    preserveSpaces = true,
    ariaLabel,
  } = options;

  const elementRef = useRef<HTMLElement | null>(null);
  const [lines, setLines] = useState<HTMLElement[]>([]);
  const [words, setWords] = useState<HTMLElement[]>([]);
  const [chars, setChars] = useState<HTMLElement[]>([]);
  const originalHTMLRef = useRef<string>('');
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isSplitRef = useRef(false);

  const split = useCallback(() => {
    const element = elementRef.current;
    if (!element) return;

    // Store original HTML for revert
    if (!originalHTMLRef.current) {
      originalHTMLRef.current = element.innerHTML;
    }

    const text = element.textContent || '';
    if (!text.trim()) return;

    // Set aria-label for accessibility
    if (ariaLabel) {
      element.setAttribute('aria-label', ariaLabel);
    } else {
      element.setAttribute('aria-label', text);
    }

    // Clear current content
    element.innerHTML = '';

    const newLines: HTMLElement[] = [];
    const newWords: HTMLElement[] = [];
    const newChars: HTMLElement[] = [];

    // Split by lines first (preserve line breaks)
    const paragraphs = text.split('\n');

    paragraphs.forEach((paragraph, pIndex) => {
      if (pIndex > 0) {
        // Add a line break element
        const br = document.createElement('br');
        element.appendChild(br);
      }

      // Split paragraph into words
      const wordsArray = paragraph.split(/(\s+)/).filter(w => preserveSpaces || w.trim() !== '');

      const lineWrapper = document.createElement('div');
      lineWrapper.className = lineClass;
      lineWrapper.style.display = 'block';
      lineWrapper.setAttribute('aria-hidden', 'true');

      // Create mask wrapper for line reveal animations
      const maskWrapper = document.createElement('div');
      maskWrapper.className = maskClass;
      maskWrapper.style.overflow = 'hidden';
      maskWrapper.style.display = 'inline-block';
      maskWrapper.style.width = '100%';

      const innerWrapper = document.createElement('span');
      innerWrapper.style.display = 'inline-block';
      innerWrapper.style.whiteSpace = 'nowrap';

      maskWrapper.appendChild(innerWrapper);
      lineWrapper.appendChild(maskWrapper);
      element.appendChild(lineWrapper);
      newLines.push(lineWrapper);

      wordsArray.forEach((word, wIndex) => {
        const wordEl = document.createElement('span');
        wordEl.className = wordClass;
        wordEl.style.display = 'inline-block';
        wordEl.style.whiteSpace = preserveSpaces ? 'pre' : 'nowrap';
        wordEl.setAttribute('aria-hidden', 'true');

        if (type.includes('words') || type.includes('chars')) {
          if (type.includes('chars')) {
            // Split into characters
            const charsArray = word.split('');
            charsArray.forEach((char) => {
              const charEl = document.createElement('span');
              charEl.className = charClass;
              charEl.style.display = 'inline-block';
              charEl.textContent = char;
              charEl.setAttribute('aria-hidden', 'true');
              wordEl.appendChild(charEl);
              newChars.push(charEl);
            });
          } else {
            wordEl.textContent = word;
          }
        } else {
          wordEl.textContent = word;
        }

        innerWrapper.appendChild(wordEl);
        newWords.push(wordEl);
      });
    });

    setLines(newLines);
    setWords(newWords);
    setChars(newChars);
    isSplitRef.current = true;
  }, [type, lineClass, wordClass, charClass, maskClass, preserveSpaces, ariaLabel]);

  const revert = useCallback(() => {
    const element = elementRef.current;
    if (!element || !originalHTMLRef.current) return;

    element.innerHTML = originalHTMLRef.current;
    element.removeAttribute('aria-label');
    setLines([]);
    setWords([]);
    setChars([]);
    isSplitRef.current = false;
  }, []);

  // Handle resize with debounce
  const handleResize = useCallback(() => {
    if (resizeTimeoutRef.current) {
      clearTimeout(resizeTimeoutRef.current);
    }
    resizeTimeoutRef.current = setTimeout(() => {
      if (isSplitRef.current) {
        revert();
        // Small delay to ensure DOM is updated
        requestAnimationFrame(() => {
          split();
        });
      }
    }, 200);
  }, [revert, split]);

  // Initial split and font load handling
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Wait for fonts to load
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        split();
      });
    } else {
      split();
    }

    // Listen for resize
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      revert();
    };
  }, [split, handleResize, revert]);

  return {
    elementRef,
    lines,
    words,
    chars,
    split,
    revert,
  };
}

/**
 * Simpler split function for one-time use (non-React)
 * Useful for GSAP SplitText-like usage outside React lifecycle
 */
export function splitTextElement(
  element: HTMLElement,
  options: SplitTextOptions = {}
): { lines: HTMLElement[]; words: HTMLElement[]; chars: HTMLElement[] } {
  const {
    type = 'lines-words',
    lineClass = 'split-line',
    wordClass = 'split-word',
    charClass = 'split-char',
    maskClass = 'split-mask',
    preserveSpaces = true,
    ariaLabel,
  } = options;

  const text = element.textContent || '';
  if (!text.trim()) return { lines: [], words: [], chars: [] };

  // Store original for potential revert
  element.dataset.splitOriginal = element.innerHTML;

  if (ariaLabel) {
    element.setAttribute('aria-label', ariaLabel);
  } else {
    element.setAttribute('aria-label', text);
  }

  element.innerHTML = '';

  const lines: HTMLElement[] = [];
  const words: HTMLElement[] = [];
  const chars: HTMLElement[] = [];

  const paragraphs = text.split('\n');

  paragraphs.forEach((paragraph, pIndex) => {
    if (pIndex > 0) {
      element.appendChild(document.createElement('br'));
    }

    const wordsArray = paragraph.split(/(\s+)/).filter(w => preserveSpaces || w.trim() !== '');

    const lineWrapper = document.createElement('div');
    lineWrapper.className = lineClass;
    lineWrapper.style.display = 'block';
    lineWrapper.setAttribute('aria-hidden', 'true');

    const maskWrapper = document.createElement('div');
    maskWrapper.className = maskClass;
    maskWrapper.style.overflow = 'hidden';
    maskWrapper.style.display = 'inline-block';
    maskWrapper.style.width = '100%';

    const innerWrapper = document.createElement('span');
    innerWrapper.style.display = 'inline-block';
    innerWrapper.style.whiteSpace = 'nowrap';

    maskWrapper.appendChild(innerWrapper);
    lineWrapper.appendChild(maskWrapper);
    element.appendChild(lineWrapper);
    lines.push(lineWrapper);

    wordsArray.forEach((word) => {
      const wordEl = document.createElement('span');
      wordEl.className = wordClass;
      wordEl.style.display = 'inline-block';
      wordEl.style.whiteSpace = preserveSpaces ? 'pre' : 'nowrap';
      wordEl.setAttribute('aria-hidden', 'true');

      if (type.includes('chars')) {
        const charsArray = word.split('');
        charsArray.forEach((char) => {
          const charEl = document.createElement('span');
          charEl.className = charClass;
          charEl.style.display = 'inline-block';
          charEl.textContent = char;
          charEl.setAttribute('aria-hidden', 'true');
          wordEl.appendChild(charEl);
          chars.push(charEl);
        });
      } else {
        wordEl.textContent = word;
      }

      innerWrapper.appendChild(wordEl);
      words.push(wordEl);
    });
  });

  return { lines, words, chars };
}

/**
 * Revert a split text element back to original
 */
export function revertSplitText(element: HTMLElement): void {
  const original = element.dataset.splitOriginal;
  if (original) {
    element.innerHTML = original;
    element.removeAttribute('aria-label');
    delete element.dataset.splitOriginal;
  }
}