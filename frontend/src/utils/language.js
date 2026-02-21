const LANGUAGE_LABELS = {
  te: 'Telugu',
  hi: 'Hindi',
  en: 'English',
  ml: 'Malayalam',
  kn: 'Kannada',
  ta: 'Tamil',
};

const LANGUAGE_ALIASES = Object.entries(LANGUAGE_LABELS).reduce((acc, [code, label]) => {
  acc[code] = label;
  acc[label.toLowerCase()] = label;
  return acc;
}, {});

export const getLanguageLabel = (value) => {
  if (!value) {
    return '';
  }

  const key = value.toString().trim().toLowerCase();
  return LANGUAGE_ALIASES[key] || value;
};

export const getLanguageOptions = () => ({ ...LANGUAGE_LABELS });
