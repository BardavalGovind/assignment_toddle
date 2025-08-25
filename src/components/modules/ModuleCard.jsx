import { useState } from 'react';
import { useDrop, useDrag } from 'react-dnd';
import ModuleItem from './ModuleItem';

const ModuleCard = ({
  module,
  onEdit,
  onDelete,
  items = [],
  onAddItem,
  onDeleteItem,
  onDropResource,
  alwaysExpanded = false,
}) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const moduleItems = items.filter(item => item.moduleId === module.id);

  const [{ isOver }, drop] = useDrop({
    accept: 'resource',
    drop: dragged => {
      // If dragged from another module, move to this module
      onDropResource(dragged.id, module.id);
    },
    collect: monitor => ({ isOver: !!monitor.isOver() }),
  });

  const toggleOptions = e => {
    e.stopPropagation();
    setIsOptionsOpen(!isOptionsOpen);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const handleEdit = () => {
    onEdit(module);
    setIsOptionsOpen(false);
  };

  const handleDelete = () => {
    onDelete(module.id);
    setIsOptionsOpen(false);
  };

  const toggleAddMenu = e => {
    e.stopPropagation();
    setIsAddMenuOpen(!isAddMenuOpen);
  };

  const handleAddClick = type => {
    onAddItem(module.id, type);
    setIsAddMenuOpen(false);
  };

  const moveItem = (draggedId, targetIndex) => {
    const draggedItem = moduleItems.find(item => item.id === draggedId);
    if (!draggedItem) return;

    const updatedModuleItems = moduleItems.filter(
      item => item.id !== draggedId
    );
    updatedModuleItems.splice(targetIndex, 0, draggedItem);

    // Merge with items outside this module
    const otherItems = items.filter(item => item.moduleId !== module.id);
    const newItems = [...otherItems, ...updatedModuleItems];

    // Update via onDropResource or any parent handler
    onDropResource(draggedId, module.id, newItems);
  };

  return (
    <div
      ref={drop}
      className="module-card-container"
      style={{
        backgroundColor: isOver ? '#f0f8ff' : 'white', 
      }}
    >
      <div className="module-card" onClick={toggleExpanded}>
        <div className="module-content">
          <div className="module-icon">
            <span
              className={`icon ${isExpanded || alwaysExpanded ? 'expanded' : ''}`}
            >
              ▼
            </span>
          </div>
          <div className="module-info">
            <h3 className="module-title">{module.name}</h3>
            <p className="module-subtitle">
              {moduleItems.length === 0
                ? 'Add items to this module'
                : `${moduleItems.length} item${moduleItems.length !== 1 ? 's' : ''}`}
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
                Edit module name
              </button>
              <button className="option-item delete" onClick={handleDelete}>
                <span className="option-icon">🗑️</span>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {(isExpanded || alwaysExpanded) && (
        <div className="module-content-expanded">
          {moduleItems.length === 0 ? (
            <div className="empty-module-content">
              <p className="empty-module-message">
                No content added to this module yet.
              </p>
              <div className="add-item-container">
                <button className="add-item-button" onClick={toggleAddMenu}>
                  <span className="add-icon">+</span> Add item
                </button>
                {isAddMenuOpen && (
                  <div className="add-item-menu">
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('link')}
                    >
                      <span className="item-icon">🔗</span>
                      Add a link
                    </button>
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('file')}
                    >
                      <span className="item-icon">⬆️</span>
                      Upload file
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="module-items">
              <div className="module-items-list">
                {moduleItems.map((item, index) => (
                  <ModuleItem
                    key={item.id}
                    item={item}
                    onDelete={onDeleteItem}
                    module={module.id}
                    index={index}
                    moveItem={moveItem}
                  />
                ))}
              </div>
              <div className="add-item-container">
                <button className="add-item-button" onClick={toggleAddMenu}>
                  <span className="add-icon">+</span> Add item
                </button>
                {isAddMenuOpen && (
                  <div className="add-item-menu">
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('link')}
                    >
                      <span className="item-icon">🔗</span>
                      Add a link
                    </button>
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('file')}
                    >
                      <span className="item-icon">⬆️</span>
                      Upload file
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ModuleCard;
