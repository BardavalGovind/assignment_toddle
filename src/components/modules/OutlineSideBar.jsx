const OutlineSideBar = ({ modules, activeModule, onClickModule }) => {
  return (
    <div className="outline-sidebar">
      <ul className="outline-list">
        {modules.map((mod, index) => (
          <li
            key={mod.id}
            className={`outline-item ${activeModule === mod.id ? 'active' : ''}`}
            onClick={() => onClickModule(index)}
          >
            {mod.name}
          </li>
        ))}
      </ul>
    </div>
  );
};
export default OutlineSideBar;
