import React from 'react';
import { CellValue } from '../../types/table';
import { tagColorManager } from '../../utils/tagColorManager';

interface TagCellProps {
  value: CellValue;
}

const TagCell: React.FC<TagCellProps> = ({ value }) => {
  const tags = Array.isArray(value) ? value : value ? [String(value)] : [];

  if (tags.length === 0) return null;

  return (
    <div className="tag-cell-container">
      {tags.map((tag, index) => {
        const color = tagColorManager.getColor(String(tag));
        return (
          <span
            key={index}
            className="tag-cell"
            style={{ background: color.background, color: color.color }}
          >
            {tag}
          </span>
        );
      })}
    </div>
  );
};

export default TagCell;
