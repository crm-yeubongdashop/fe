import { useState, useRef } from 'react';
import { Box, TextField, FormControl, Select, MenuItem, ClickAwayListener, SelectChangeEvent } from '@mui/material';

interface EditableCellProps {
  value: string | number | null | undefined;
  onSave: (value: string | number) => void;
  type?: 'text' | 'number' | 'date' | 'select';
  options?: { value: string; label: string }[];
  formatDisplay?: (value: string | number | null | undefined) => React.ReactNode;
}

const EditableCell: React.FC<EditableCellProps> = ({
  value,
  onSave,
  type = 'text',
  options = [],
  formatDisplay = (val) => val,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState<string | number>(value === null || value === undefined ? '' : value);
  const editFieldRef = useRef<HTMLDivElement>(null);

  const handleEditValueChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditValue(e.target.value);
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    setEditValue(e.target.value);
  };

  const handleSave = () => {
    onSave(editValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(value === null || value === undefined ? '' : value);
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    if (type === 'select' && options.length > 0) {
      return (
        <ClickAwayListener onClickAway={handleSave}>
          <FormControl size="small" fullWidth>
            <Select
              value={editValue.toString()}
              onChange={handleSelectChange}
              onKeyDown={handleKeyPress}
              autoFocus
              onBlur={handleSave}
            >
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </ClickAwayListener>
      );
    }

    return (
      <ClickAwayListener onClickAway={handleSave}>
        <Box ref={editFieldRef}>
          <TextField
            value={editValue}
            onChange={handleEditValueChange}
            onKeyDown={handleKeyPress}
            autoFocus
            size="small"
            fullWidth
            type={type}
            onBlur={handleSave}
          />
        </Box>
      </ClickAwayListener>
    );
  }

  return (
    <Box
      onClick={() => setIsEditing(true)}
      sx={{
        cursor: 'text',
        p: 1,
        '&:hover': {
          bgcolor: 'action.hover',
          borderRadius: 1,
        },
      }}
    >
      {formatDisplay(value)}
    </Box>
  );
};

export default EditableCell; 