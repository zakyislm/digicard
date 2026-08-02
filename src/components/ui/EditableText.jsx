'use client';
import { useRef, useEffect } from 'react';

export default function EditableText({ as: Component = 'span', value, onChange, name, className, dangerouslySetInnerHTML }) {
  const elementRef = useRef(null);

  // If dangerouslySetInnerHTML is used, we only set it on first mount or if we need to reset
  useEffect(() => {
    if (elementRef.current && dangerouslySetInnerHTML && !elementRef.current.innerHTML) {
      elementRef.current.innerHTML = dangerouslySetInnerHTML.__html;
    }
  }, [dangerouslySetInnerHTML]);

  const handleBlur = (e) => {
    const newValue = e.target.innerHTML;
    if (newValue !== value && newValue !== dangerouslySetInnerHTML?.__html) {
      onChange({ target: { name, value: newValue } });
    }
  };

  const handleKeyDown = (e) => {
    // Optional: Prevent line breaks if it's not a block element or based on props
    // if (e.key === 'Enter') {
    //   e.preventDefault();
    //   elementRef.current.blur();
    // }
  };

  const handleFocus = () => {
    if (typeof window !== 'undefined' && window.parent) {
      window.parent.postMessage({ type: 'ELEMENT_FOCUSED', name }, '*');
    }
  };

  // Create common props
  const props = {
    ref: elementRef,
    'data-editable': 'true',
    'data-name': name,
    'data-tag': typeof Component === 'string' ? Component.toUpperCase() : 'TEXT',
    className: `${className} cursor-text outline-none focus:ring-2 focus:ring-primary/50 focus:rounded-sm transition-shadow hover:bg-surface-variant/20`,
    contentEditable: true,
    suppressContentEditableWarning: true,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    onFocus: handleFocus
  };

  if (dangerouslySetInnerHTML) {
    // If it's HTML, we don't pass children
    return <Component {...props} dangerouslySetInnerHTML={dangerouslySetInnerHTML} />;
  }

  return <Component {...props}>{value}</Component>;
}
