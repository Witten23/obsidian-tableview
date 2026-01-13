import React from 'react';
import { CellValue } from '../../types/table';

interface StatusCellProps {
  value: CellValue;
}

const StatusCell: React.FC<StatusCellProps> = ({ value }) => {
  if (!value) return null;

  const statusText = String(value);

  const getStatusClass = (status: string) => {
    if (status.includes('未开始')) return 'status-not-started';
    if (status.includes('进行中')) return 'status-in-progress';
    if (status.includes('已完成')) return 'status-completed';
    return 'status-default';
  };

  return (
    <div className={`status-cell ${getStatusClass(statusText)}`}>
      <span className="status-dot"></span>
      {statusText}
    </div>
  );
};

export default StatusCell;
