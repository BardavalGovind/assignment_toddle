import { useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';

const ResourceCard = ({ resource, onEdit, onDelete }) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'resource',
    item: { id: resource.id },
    collect: monitor => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const [, drop] = useDrop({
    accept: 'resource',
    hover(dragged) {
      if (dragged.id !== resource.id) {
        ondrop(dragged.id, resource.id);
      }
    },
  });

  const toggleOptions = e => {
    e.stopPropagation();
    setIsOptionsOpen(!isOptionsOpen);
  };

  const handleEdit = () => {
    onEdit(resource);
    setIsOptionsOpen(false);
  };

  const handleDelete = () => {
    onDelete(resource.id);
    setIsOptionsOpen(false);
  };

  return (
    <div
      ref={node => drag(drop(node))}
      className="module-card"
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="module-content">
        <div className="module-icon">
          {resource.type === 'link' ? '🔗' : '📄'}
        </div>
        <div className="module-info">
          <h3 className="module-title">{resource.title}</h3>
          <p className="module-subtitle">
            {resource.type === 'link' ? (
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-text"
              >
                {resource.url}
              </a>
            ) : (
              'File'
            )}
          </p>
        </div>
      </div>

      <div className="module-actions">
        <button className="btn-options" onClick={toggleOptions}>
          <span className="options-icon">⋮</span>
        </button>
        {isOptionsOpen && (
          <div className="options-menu">
            <button className="option-item" onClick={handleEdit}>
              <span className="option-icon">✏️</span>
              Edit
            </button>

            {resource.type === 'file' && (
              <a
                href={resource.fileUrl}
                download={resource.title}
                className="option-item"
              >
                <span className="option-icon">⬇️</span>
                Download
              </a>
            )}

            <button className="option-item delete" onClick={handleDelete}>
              <span className="option-icon">🗑️</span>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceCard;
