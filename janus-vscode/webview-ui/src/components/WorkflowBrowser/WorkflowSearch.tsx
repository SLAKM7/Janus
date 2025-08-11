import React, { useCallback } from 'react';

interface WorkflowSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const WorkflowSearch: React.FC<WorkflowSearchProps> = ({
  value,
  onChange,
  placeholder = '搜索...',
}) => {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  const handleClear = useCallback(() => {
    onChange('');
  }, [onChange]);

  return (
    <div className="workflow-search">
      <input
        type="text"
        className="search-input"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
      />
      {value && (
        <button className="search-clear" onClick={handleClear}>
          ✕
        </button>
      )}
    </div>
  );
};