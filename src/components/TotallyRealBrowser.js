import { useRef, useState } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import MdxComponent from './MdxComponent';
import '../styles/removescroll.css';

const stop = (e) => e.stopPropagation();

export default function Browser({
  tabs,
  activeIndex,
  onSelectTab,
  onCloseTab,
  onTabContextMenu,
  handleCloseClick,
  handleSizeClick,
  handleMinimizeClick,
  isMaximized,
  position,
  boundsRef,
}) {
  const dragControls = useDragControls();
  const windowRef = useRef(null);
  const [constraints] = useState(() => ({ left: 0, top: 0, right: 0, bottom: 0 }));
  const activeTab = tabs[activeIndex];

  const sizeClass = isMaximized
    ? 'inset-0 rounded-none md:rounded-b-md'
    : 'inset-0 m-auto w-[85%] h-[85%] md:w-[70%] md:h-[70%] rounded-md';

  const startDrag = (event) => {
    if (isMaximized || event.button !== 0) return;
    const win = windowRef.current;
    const bounds = boundsRef.current;
    if (win && bounds) {
      Object.assign(constraints, {
        left: -win.offsetLeft,
        top: -win.offsetTop,
        right: bounds.clientWidth - win.offsetLeft - win.offsetWidth,
        bottom: bounds.clientHeight - win.offsetTop - win.offsetHeight,
      });
    }
    dragControls.start(event);
  };

  return (
    <motion.div
      ref={windowRef}
      role="dialog"
      aria-label={activeTab ? `${activeTab.title} window` : 'Browser window'}
      drag={!isMaximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={constraints}
      onDragStart={() => {
        window.getSelection()?.removeAllRanges();
        document.body.style.userSelect = 'none';
      }}
      onDragEnd={() => {
        document.body.style.userSelect = '';
      }}
      style={{ x: position.x, y: position.y }}
      className={`absolute pointer-events-auto flex flex-col bg-neutral-900 shadow-2xl shadow-black/50 overflow-hidden ${sizeClass}`}
    >
      <div
        className={`bg-neutral-950 flex w-full h-12 shrink-0 justify-between select-none touch-none ${
          isMaximized ? '' : 'cursor-grab active:cursor-grabbing'
        }`}
        data-titlebar
        onPointerDown={startDrag}
        onDoubleClick={handleSizeClick}
      >
        <div className="flex items-center basis-full overflow-hidden">
          {tabs.map((tab, index) => (
            <div className="md:basis-52 min-w-0 truncate" key={tab.key}>
              <div
                className={`rounded-md flex h-8 ml-2 items-center p-1 justify-between cursor-pointer overflow-hidden transition-colors ${
                  activeIndex === index ? 'bg-neutral-800' : 'bg-neutral-900 hover:bg-neutral-800/60'
                }`}
                title={tab.title}
                onClick={() => onSelectTab(index)}
                onDoubleClick={stop}
                onAuxClick={(e) => {
                  if (e.button === 1) onCloseTab(index);
                }}
                onContextMenu={(e) => onTabContextMenu(e, index)}
              >
                <div className="flex items-center flex-1 overflow-hidden">
                  <img className="object-contain h-6 w-6 md:h-7 md:w-7 md:mr-1 shrink-0" src={tab.icon} alt="" draggable={false} />
                  <p className="text-sm flex-1 truncate hidden md:block">{tab.title}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Close ${tab.title}`}
                  className="flex items-center justify-center mr-1 ml-1 rounded hover:bg-neutral-700 text-slate-300 w-5 h-5 shrink-0"
                  onPointerDown={stop}
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(index);
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center mr-1 shrink-0" onPointerDown={stop} onDoubleClick={stop}>
          <button
            type="button"
            aria-label="Minimize"
            className="w-8 h-8 mr-1 bg-purple-800 hover:bg-purple-700 rounded-full flex items-center justify-center"
            onClick={handleMinimizeClick}
          >
            <Minus size={16} />
          </button>
          <button
            type="button"
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
            className="w-8 h-8 mr-1 bg-purple-800 hover:bg-purple-700 rounded-full flex items-center justify-center"
            onClick={handleSizeClick}
          >
            {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            type="button"
            aria-label="Close window"
            className="w-8 h-8 mr-1 bg-purple-800 hover:bg-indigo-700 rounded-full flex items-center justify-center"
            onClick={handleCloseClick}
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="py-3 px-6 md:px-10 flex-1 min-h-0 overflow-y-auto no-scrollbar">
        {activeTab && <MdxComponent source={activeTab} />}
      </div>
    </motion.div>
  );
}
