import { useState, useEffect, useRef } from 'react';

import EmptyState from '../ui/EmptyState';
import Header from '../ui/Header';

import LinkModal from './LinkModal';
import ModuleCard from './ModuleCard';
import ModuleModal from './ModuleModal';
import UploadModal from './UploadModal';
import ResourceCard from '../Resources/ResourcesCard';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import OutlineSideBar from './OutlineSideBar';

const CourseBuilder = () => {
  const [modules, setModules] = useState([]);
  const [items, setItems] = useState([]);
  const [currentItem, setCurrentItem] = useState(null);

  // Modal states
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Current items for editing
  const [currentModule, setCurrentModule] = useState(null);
  const [currentModuleId, setCurrentModuleId] = useState(null);

  //search states
  const [searchQuery, setSearchQuery] = useState('');

  //state for side bar
  const moduleRefs = useRef([]);
  const [activeModule, setActiveModule] = useState(null);

  // Detect scroll & update highlighted module
  useEffect(() => {
    const handleScroll = () => {
      let current = null;
      moduleRefs.current.forEach((ref, index) => {
        if (ref && ref.offsetTop <= window.scrollY + 100) {
          current = modules[index].id;
        }
      });
      setActiveModule(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [modules]);

  const scrollToModule = index => {
    moduleRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  //  ############### Code for drop handlers #################
  const handleDropResourceToModule = (
    resourceId,
    moduleId,
    newIndex = null
  ) => {
    setItems(prev => {
      let updated = prev.map(item =>
        item.id === resourceId ? { ...item, moduleId } : item
      );

      if (newIndex != null) {
        const draggedItem = updated.find(i => i.id === resourceId);
        updated = updated.filter(i => i.id != resourceId);
        updated.splice(newIndex, 0, draggedItem);
      }

      return updated;
    });
  };

  // ################  code for Modal handlers #############

  const handleAddClick = type => {
    switch (type) {
      case 'module':
        setCurrentModule(null);
        setIsModuleModalOpen(true);
        break;
      case 'link':
        // This is handled through the module card now
        setIsLinkModalOpen(true);
        break;
      case 'file':
        // This is handled through the module card now
        setIsUploadModalOpen(true);
        break;
      default:
        break;
    }
  };

  const handleCloseModuleModal = () => {
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleCloseLinkModal = () => {
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
  };

  const handleSaveModule = module => {
    if (currentModule) {
      // Edit existing module
      setModules(modules.map(m => (m.id === module.id ? module : m)));
    } else {
      // Add new module
      setModules([...modules, module]);
    }
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleEditModule = module => {
    setCurrentModule(module);
    setIsModuleModalOpen(true);
  };

  const handleDeleteModule = moduleId => {
    setModules(modules.filter(module => module.id !== moduleId));
    // Also remove any items associated with this module
    setItems(items.filter(item => item.moduleId !== moduleId));
  };

  const handleAddItem = (moduleId, type) => {
    setCurrentModuleId(moduleId);
    if (type === 'link') {
      setIsLinkModalOpen(true);
    } else if (type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  const handleSaveLink = linkItem => {
    if (currentItem) {
      setItems(prev =>
        prev.map(i =>
          i.id === linkItem.id
            ? { ...linkItem, moduleId: currentModuleId || null }
            : i
        )
      );
    } else {
      const newItem = { ...linkItem, moduleId: currentModuleId || null };
      setItems(prev => [...prev, newItem]);
    }

    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleSaveUpload = fileItem => {
    if (currentItem) {
      setItems(prev =>
        prev.map(i =>
          i.id === fileItem.id
            ? { ...fileItem, moduleId: currentModuleId || null }
            : i
        )
      );
    } else {
      const newItem = { ...fileItem, moduleId: currentModuleId || null };
      setItems(prev => [...prev, newItem]);
    }

    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleDeleteItem = itemId => {
    setItems(items.filter(item => item.id !== itemId));
  };

  const handleEditItem = item => {
    setCurrentItem(item);
    setCurrentModuleId(null);
    if (item.type === 'link') {
      setIsLinkModalOpen(true);
    } else if (item.type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  //  ###############  search filtering Logic ###########
  const getFilteredModules = (modules, items, query) => {
    if (!query) {
      return modules.map(m => ({
        ...m,
        resources: items.filter(it => it.moduleId === m.id),
      }));
    }

    return modules
      .map(module => {
        const moduleMatch = module.name
          .toLowerCase()
          .includes(query.toLowerCase());

        if (moduleMatch) {
          return {
            ...module,
            resources: items.filter(it => it.moduleId === module.id),
          };
        }

        const matchedResources = items.filter(
          it =>
            it.moduleId === module.id &&
            (it.title?.toLowerCase().includes(query.toLowerCase()) ||
              it.url?.toLowerCase().includes(query.toLowerCase()))
        );

        if (matchedResources.length > 0) {
          return {
            ...module,
            resources: matchedResources,
          };
        }

        return null;
      })
      .filter(Boolean);
  };

  const filteredModules = getFilteredModules(modules, items, searchQuery);

  const outsideResources = items.filter(item => item.moduleId === null);
  const filteredOutsideResources = outsideResources.filter(res =>
    res.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="course-builder">
        <div className="builder-layout">
          <div className="builder-main">
            <Header onAddClick={handleAddClick} onSearch={setSearchQuery} />

            <div className="builder-content">
              {modules.length === 0 && outsideResources.length === 0 ? (
                <EmptyState />
              ) : (
                <>
                  {modules.length > 0 && (
                    <div className="module-list">
                      {filteredModules.map((module, index) => (
                        <div
                          key={module.id}
                          ref={el => (moduleRefs.current[index] = el)}
                        >
                          <ModuleCard
                            key={module.id}
                            index={index}
                            module={module}
                            items={module.resources}
                            onEdit={handleEditModule}
                            onDelete={handleDeleteModule}
                            onAddItem={handleAddItem}
                            onDeleteItem={handleDeleteItem}
                            onDropResource={handleDropResourceToModule}
                            alwaysExpanded={
                              searchQuery.length > 0 &&
                              (module.name
                                .toLowerCase()
                                .includes(searchQuery.toLowerCase()) ||
                                module.resources.some(
                                  res =>
                                    res.title
                                      ?.toLowerCase()
                                      .includes(searchQuery.toLowerCase()) ||
                                    res.url
                                      ?.toLowerCase()
                                      .includes(searchQuery.toLowerCase())
                                ))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {filteredOutsideResources.length > 0 &&
                    filteredOutsideResources.map(res => (
                      <ResourceCard
                        key={res.id}
                        resource={res}
                        onEdit={handleEditItem}
                        onDelete={handleDeleteItem}
                      />
                    ))}
                </>
              )}
            </div>
          </div>

          <OutlineSideBar
            modules={modules}
            activeModule={activeModule}
            onClickModule={scrollToModule}
          />
        </div>

        {/* Module Modal */}
        <ModuleModal
          isOpen={isModuleModalOpen}
          onClose={handleCloseModuleModal}
          onSave={handleSaveModule}
          module={currentModule}
        />

        {/* Link Modal */}
        <LinkModal
          isOpen={isLinkModalOpen}
          onClose={handleCloseLinkModal}
          onSave={handleSaveLink}
          moduleId={currentModuleId}
          item={currentItem}
        />

        {/* Upload Modal */}
        <UploadModal
          isOpen={isUploadModalOpen}
          onClose={handleCloseUploadModal}
          onSave={handleSaveUpload}
          moduleId={currentModuleId}
          item={currentItem}
        />
      </div>
    </DndProvider>
  );
};

export default CourseBuilder;
