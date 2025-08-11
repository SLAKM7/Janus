import React from 'react';
import { Input } from '@/components/atoms/Input/Input';
import { Icon } from '@/components/atoms/Icon/Icon';
import './SearchInput.css';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onSearch,
  placeholder = 'Search...',
  className = '',
  autoFocus = false
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch();
    }
  };

  return (
    <div className={`search-input ${className}`}>
      <Icon name="search" className="search-input__icon" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="search-input__field"
        autoFocus={autoFocus}
      />
      {value && (
        <button
          className="search-input__clear"
          onClick={() => onChange('')}
          type="button"
          aria-label="Clear search"
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
};