import { useDrag, useDrop } from 'react-dnd';

const ModuleItem = ({ item, index, moduleId, onDelete, moveItem }) => {
  // Render different UI based on item type

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'resource',
    item: { id: item.id, index, moduleId },
    collect: monitor => ({ isDragging: !!monitor.isDragging() }),
  }));

  const [, drop] = useDrop({
    accept: 'resource',
    hover(dragged) {
      // Only reorder inside the same module
      if (dragged.moduleId === moduleId && dragged.id !== item.id) {
        moveItem(dragged.id, index);
        dragged.index = index;
      }
    },
  });

  const handleDelete = e => {
    e.stopPropagation();
    onDelete(item.id);
  };

  if (item.type === 'link') {
    return (
      <div
        ref={node => drag(drop(node))}
        className={`module-item ${item.type}-item`}
        style={{ opacity: isDragging ? 0.5 : 1 }}
      >
        <div className="module-item link-item">
          <div className="item-content">
            <div className="item-icon">
              <span className="icon-link">🔗</span>
            </div>
            <div className="item-info">
              <h4 className="item-title">{item.title}</h4>
              <a
                href={item.url}
                className="item-url"
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.url}
              </a>
            </div>
          </div>
          <button className="item-delete" onClick={handleDelete}>
            <span className="delete-icon">🗑️</span>
          </button>
        </div>
      </div>
    );
  }

  if (item.type === 'file') {
    return (
      <div
        ref={node => drag(drop(node))}
        className={`module-item ${item.type}-item`}
        style={{ opacity: isDragging ? 0.5 : 1 }}
      >
        <div className="module-item file-item">
          <div className="item-content">
            <div className="item-icon">
              <span className="icon-file">📄</span>
            </div>
            <div className="item-info">
              <h4 className="item-title">{item.title}</h4>
              <p className="item-details">
                {item.fileName} ({Math.round(item.fileSize / 1024)} KB)
              </p>
            </div>
          </div>
          <button className="item-delete" onClick={handleDelete}>
            <span className="delete-icon">🗑️</span>
          </button>
        </div>
      </div>
    );
  }

  return null; // Fallback for unknown item types
};

export default ModuleItem;
