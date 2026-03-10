import React, { useState } from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { ExportModal } from '../modals/ExportModal';
import { ImportModal } from '../modals/ImportModal';
import { TemplateModal } from '../modals/TemplateModal';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { ThemePanel } from './ThemePanel';

interface ToolbarProps {
  onToggleComponents: () => void;
  componentsPanelOpen: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onToggleComponents,
  componentsPanelOpen
}) => {
  const {
    undo,
    redo,
    clearCanvas,
    canUndo,
    canRedo,
    //adding an extra method for preview,mobile ,desktop and tablet view
    viewDevice,
    isPreviewMode,
    isFullscreen,
    setViewDevice,
    togglePreviewMode,
    toggleFullscreen,
    selectedBlockIds,
    deleteBlock,
    duplicateBlock

  } = useCanvasStore();

  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  const handleSaveTemplate = () => {
    const selectedIds = useCanvasStore.getState().selectedBlockIds;
    if (selectedIds.length > 0) {
      const name = prompt('Enter template name:');
      if (name) {
        // Find the block to save
        const findBlock = (blocks: any[], id: string): any => {
          for (const block of blocks) {
            if (block.id === id) return block;
            if (block.children) {
              const found = findBlock(block.children, id);
              if (found) return found;
            }
          }
          return null;
        };
        const block = findBlock(useCanvasStore.getState().blocks, selectedIds[0]);
        if (block) {
          useCanvasStore.getState().saveTemplate(name, [block]);
        }
      }
    }
  };

  // Keyboard shortcuts for undo/redo/copy/paste/delete/duplicate
  useKeyboardShortcuts([
    {
      key: 'z',
      ctrlKey: true,
      action: () => canUndo() && undo(),

      disabled: !canUndo()
    },
    {
      key: 'y',
      ctrlKey: true,
      action: () => canRedo() && redo(),
      disabled: !canRedo()
    },
    {
      key: 'z',
      ctrlKey: true,
      shiftKey: true,
      action: () => canRedo() && redo(),
      disabled: !canRedo()
    },
    {
      key: 'c',
      ctrlKey: true,
      action: () => {
        const selectedIds = useCanvasStore.getState().selectedBlockIds;
        if (selectedIds.length > 0) useCanvasStore.getState().copyBlock(selectedIds[0]);
      }
    },
    {
      key: 'x',
      ctrlKey: true,
      action: () => {
        const selectedIds = useCanvasStore.getState().selectedBlockIds;
        if (selectedIds.length > 0) {
          useCanvasStore.getState().copyBlock(selectedIds[0]);
          useCanvasStore.getState().deleteBlock(selectedIds[0]);
        }
      }
    },
    {
      key: 'v',
      ctrlKey: true,
      action: () => {
        const selectedIds = useCanvasStore.getState().selectedBlockIds;
        useCanvasStore.getState().pasteBlock(selectedIds.length > 0 ? selectedIds[0] : undefined);
      }
    },
    {
      key: 'Delete',
      action: () => {
        const selectedIds = useCanvasStore.getState().selectedBlockIds;
        selectedIds.forEach(id => useCanvasStore.getState().deleteBlock(id));
      }
    },
    {
      key: 'Backspace',
      action: () => {
        const selectedIds = useCanvasStore.getState().selectedBlockIds;
        if (selectedIds.length > 0) {
          selectedIds.forEach(id => useCanvasStore.getState().deleteBlock(id));
        }
      }
    },
    {
      key: 'd',
      ctrlKey: true,
      preventDefault: true,
      action: () => {
        const selectedIds = useCanvasStore.getState().selectedBlockIds;
        selectedIds.forEach(id => useCanvasStore.getState().duplicateBlock(id));
      }
    }
  ]);

  return (
    <>
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between" data-testid="grapejs-toolbar">
        {/* Left Section - Logo and Blocks Panel Toggle */}
        <div className="flex items-center space-x-3">
          <h1 className="text-lg font-bold text-gray-800">BuilderX</h1>

          {/* Add Block Toggle Button */}
          <button
            onClick={onToggleComponents}
            className={`px-3 py-2 rounded-md transition-colors flex items-center space-x-2 ${componentsPanelOpen
              ? 'bg-blue-100 text-blue-600'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            title="Add Block"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="text-sm font-medium">Add block</span>
          </button>
        </div>

        {/* Center Section - Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={undo}
            disabled={!canUndo()}
            className="p-2 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>

          <button
            onClick={redo}
            disabled={!canRedo()}
            className="p-2 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10H11a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
            </svg>
          </button>

          <div className="w-px h-6 bg-gray-300 mx-2"></div>

          <button
            onClick={() => selectedBlockIds.forEach(id => duplicateBlock(id))}
            disabled={selectedBlockIds.length === 0}
            className="p-2 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
            title="Duplicate Selected (Ctrl+D)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
            </svg>
          </button>

          <button
            onClick={() => selectedBlockIds.forEach(id => deleteBlock(id))}
            disabled={selectedBlockIds.length === 0}
            className="p-2 text-sm bg-gray-100 hover:bg-red-100 text-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
            title="Delete Selected (Del)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>

          <div className="w-px h-6 bg-gray-300 mx-2"></div>

          <button
            onClick={() => setShowThemePanel(true)}
            className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            title="Global Theme"
          >
            <span className="text-lg">🎨</span>
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors flex items-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span>Import</span>
          </button>

          <button
            onClick={() => setShowTemplateModal(true)}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors flex items-center space-x-1"
          >
            <span>📂 Templates</span>
          </button>

          <button
            onClick={handleSaveTemplate}
            disabled={selectedBlockIds.length === 0}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Save Selection as Template"
          >
            <span>💾 Save</span>
          </button>

          <button
            onClick={() => setShowExportModal(true)}
            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Export</span>
          </button>

          <div className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded cursor-help" title="Your changes are automatically saved to your browser's local storage">
            <span className="mr-1">✓</span> Saved locally
          </div>

          <button
            onClick={clearCanvas}
            className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Clear</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-gray-100 rounded-md p-1">
            <button
              onClick={() => setViewDevice('desktop')}
              className={`p-1.5 text-xs rounded transition-colors ${viewDevice === 'desktop'
                ? 'bg-white text-gray-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                }`}
              title="Desktop View"
            >
              Desktop
            </button>
            <button
              onClick={() => setViewDevice('tablet')}
              className={`p-1.5 text-xs rounded transition-colors ${viewDevice === 'tablet'
                ? 'bg-white text-gray-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                }`}
              title="Tablet View"
            >
              Tablet
            </button>
            <button
              onClick={() => setViewDevice('mobile')}
              className={`p-1.5 text-xs rounded transition-colors ${viewDevice === 'mobile'
                ? 'bg-white text-gray-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                }`}
              title="Mobile View"
            >
              Mobile
            </button>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={togglePreviewMode}
              className={`p-2 text-sm rounded-md transition-colors ${isPreviewMode
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              title="Preview Mode"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>

            <button
              onClick={toggleFullscreen}
              className={`p-2 text-sm rounded-md transition-colors ${isFullscreen
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              title="Fullscreen"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>
          </div>

          {/* <div className="flex items-center space-x-1">
            <button className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors" title="Preview">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>
            
            <button className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors" title="Fullscreen">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>
          </div> */}
        </div>
      </div>

      {showExportModal && (
        <ExportModal onClose={() => setShowExportModal(false)} />
      )}
      {showImportModal && (
        <ImportModal onClose={() => setShowImportModal(false)} />
      )}
      {showTemplateModal && (
        <TemplateModal onClose={() => setShowTemplateModal(false)} />
      )}
      {showThemePanel && (
        <ThemePanel isOpen={showThemePanel} onClose={() => setShowThemePanel(false)} />
      )}
    </>
  );
};
