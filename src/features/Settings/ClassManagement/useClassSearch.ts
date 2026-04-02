import { useState } from 'react';
import { Team } from '../../../common/types/types';

/**
 * Encapsulates Autocomplete selection + input behavior for class search.
 * - Keeps selected team and input text in sync.
 * - Clears selection and input when the user clears the field.
 */
export const useClassSearch = (
  onSelect: (team: Team | null) => void,
  onClear: () => void
) => {
  const [selected, setSelected] = useState<Team | null>(null);
  const [input, setInput] = useState('');

  const handleChange = (
    _event: any,
    newValue: Team | null,
    _reason: string
  ) => {
    setSelected(newValue);
    if (newValue) {
      setInput(newValue.displayName);
      onSelect(newValue);
    } else {
      setInput('');
      onSelect(null);
      // treat null selection as a clear
      onClear();
    }
  };

  const handleInputChange = (
    _event: any,
    newInput: string,
    reason: string
  ) => {
    if (reason === 'input' || reason === 'clear' || reason === 'reset') {
      setInput(newInput);
      if (reason === 'clear') {
        setSelected(null);
        onSelect(null);
        onClear();
      }
    }
  };

  return {
    selected,
    input,
    handleChange,
    handleInputChange,
  };
};

export default useClassSearch;
