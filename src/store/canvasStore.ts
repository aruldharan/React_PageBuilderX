import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Block, CanvasState } from '../schema/types';
import { generateId } from '../utils/idGenerator';

export interface CanvasStore extends CanvasState {
  hoveredBlockId: string | null;
  copiedBlock: Block | null;
  setBlocks: (blocks: Block[]) => void;
  addBlock: (block: Omit<Block, 'id'>, parentId?: string, index?: number) => void;
  updateBlock: (id: string, updates: Partial<Block>) => void;
  deleteBlock: (id: string) => void;
  selectBlock: (id: string | null, multi?: boolean) => void;
  moveBlock: (id: string, newParentId: string | null, index: number) => void;
  
  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;
  clearHistory: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  
  setDragging: (isDragging: boolean) => void;
  clearCanvas: () => void;
  loadCanvas: (blocks: Block[]) => void;
  
  duplicateBlock: (id: string) => void;
  moveBlockUp: (id: string) => void;
  moveBlockDown: (id: string) => void;
  
  copyBlock: (id: string) => void;
  cutBlock: (id: string) => void;
  pasteBlock: (parentId?: string, index?: number) => void;
  setHoveredBlockId: (id: string | null) => void;
  
  viewDevice: string;
  isPreviewMode: boolean;
  isFullscreen: boolean;
  setViewDevice: (device: 'desktop' | 'tablet' | 'mobile') => void;
  togglePreviewMode: () => void;
  toggleFullscreen: () => void;

  // Templates
  savedTemplates: { id: string; name: string; blocks: Block[] }[];
  saveTemplate: (name: string, blocks: Block[]) => void;
  deleteTemplate: (id: string) => void;
  loadTemplate: (templateId: string) => void;
  
  // Clean up
  maxHistorySize: number;
  setMaxHistorySize: (size: number) => void;
}

export const useCanvasStore = create<CanvasStore>()(
  persist(
    (set, get) => ({
      // Initial state
      blocks: [],
      savedTemplates: [],
      selectedBlockIds: [],
      history: [[]],
      historyIndex: 0,
      isDragging: false,
      hoveredBlockId: null,
      copiedBlock: null, // Internal state for copy/paste
      
      viewDevice: 'desktop',
      isPreviewMode: false,
      isFullscreen: false,
      
      maxHistorySize: 50,

      // --- View Actions ---

      setViewDevice: (device) => {
        set({ viewDevice: device });
      },
      
      togglePreviewMode: () => {
        set((state) => ({ 
          isPreviewMode: !state.isPreviewMode 
        }));
        if (!get().isPreviewMode) {
          get().saveToHistory();
        }
      },
      
      toggleFullscreen: () => {
        const { isFullscreen } = get();
        set({ isFullscreen: !isFullscreen });
        if (!isFullscreen) {
          if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          }
        }
      },

      setHoveredBlockId: (id) => set({ hoveredBlockId: id }),
      
      setBlocks: (blocks) => {
        set({ blocks });
        get().saveToHistory(); 
      },

      setDragging: (isDragging) => {
        set({ isDragging });
      },

      clearCanvas: () => {
        set({
          blocks: [],
          selectedBlockIds: [],
          history: [[]],
          historyIndex: 0
        });
      },

      loadCanvas: (blocks) => {
        set({
          blocks,
          selectedBlockIds: [],
          history: [JSON.parse(JSON.stringify(blocks))],
          historyIndex: 0
        });
      },

      setMaxHistorySize: (size) => set({ maxHistorySize: size }),

      // --- Templates Actions ---

      saveTemplate: (name, blocks) => {
        set((state) => ({
          savedTemplates: [
            ...state.savedTemplates,
            { id: generateId(), name, blocks: JSON.parse(JSON.stringify(blocks)) }
          ]
        }));
      },

      deleteTemplate: (id) => {
        set((state) => ({
          savedTemplates: state.savedTemplates.filter(t => t.id !== id)
        }));
      },

      loadTemplate: (templateId) => {
        const template = get().savedTemplates.find(t => t.id === templateId);
        if (template) {
          const regenerateIds = (blocks: Block[]): Block[] => {
             return blocks.map(b => ({
               ...b,
               id: generateId(),
               children: b.children ? regenerateIds(b.children) : undefined
             }));
          };
          
          const newBlocks = regenerateIds(JSON.parse(JSON.stringify(template.blocks)));
          
          set((state) => ({
            blocks: [...state.blocks, ...newBlocks],
            selectedBlockIds: newBlocks.map(b => b.id)
          }));
          get().saveToHistory();
        }
      },

      // --- Block Actions ---

      addBlock: (block: Omit<Block, 'id'>, parentId?: string, index?: number) => {
        const assignIds = (b: any): Block => {
          const newId = generateId();
          const children = b.children ? b.children.map(assignIds) : undefined;
          return { ...b, id: newId, children } as Block;
        };

        let newBlock = assignIds(block);
        
        if (!parentId) {
          set((state) => {
            const newBlocks = [...state.blocks];
            if (typeof index === 'number' && index >= 0 && index <= newBlocks.length) {
              newBlocks.splice(index, 0, newBlock);
            } else {
              newBlocks.push(newBlock);
            }
            return {
              blocks: newBlocks,
              selectedBlockIds: [newBlock.id]
            };
          });
        } else {
          const addToParent = (blocks: Block[]): Block[] => {
            return blocks.map((b) => {
              if (b.id === parentId) {
                const children = [...(b.children || [])];
                if (typeof index === 'number' && index >= 0 && index <= children.length) {
                  children.splice(index, 0, newBlock);
                } else {
                  children.push(newBlock);
                }
                return {
                  ...b,
                  children
                } as Block;
              }
              if (b.children) {
                return {
                  ...b,
                  children: addToParent(b.children)
                } as Block;
              }
              return b;
            });
          };

          set((state) => ({
            blocks: addToParent(state.blocks),
            selectedBlockIds: [newBlock.id]
          }));
        }
        get().saveToHistory();
      },

      updateBlock: (id, updates) => {
        const updateBlockRecursive = (blocks: Block[]): Block[] => {
          return blocks.map((block) => {
            if (block.id === id) {
              return { ...block, ...updates } as Block;
            }
            if (block.children) {
              return {
                ...block,
                children: updateBlockRecursive(block.children)
              } as Block;
            }
            return block;
          });
        };

        set((state) => ({
          blocks: updateBlockRecursive(state.blocks)
        }));
        
        get().saveToHistory();
      },

      deleteBlock: (id) => {
        const deleteBlockRecursive = (blocks: Block[]): Block[] => {
          return blocks.filter((block) => {
            if (block.id === id) return false;
            if (block.children) {
              block.children = deleteBlockRecursive(block.children);
            }
            return true;
          });
        };

        set((state) => ({
          blocks: deleteBlockRecursive(state.blocks),
          selectedBlockIds: state.selectedBlockIds.filter(selectedId => selectedId !== id)
        }));
        
        get().saveToHistory();
      },

      selectBlock: (id: string | null, multi: boolean = false) => {
        set((state) => {
          if (!id) return { selectedBlockIds: [] };
          if (multi) {
            const isSelected = state.selectedBlockIds.includes(id);
            return {
              selectedBlockIds: isSelected
                ? state.selectedBlockIds.filter((i) => i !== id)
                : [...state.selectedBlockIds, id],
            };
          }
          return { selectedBlockIds: [id] };
        });
      },

      moveBlock: (id, newParentId, index) => {
        let blockToMove: Block | null = null;
        const removeBlock = (blocks: Block[]): Block[] => {
          return blocks.filter((block) => {
            if (block.id === id) {
              blockToMove = block;
              return false;
            }
            if (block.children) {
              block.children = removeBlock(block.children);
            }
            return true;
          });
        };

        const blocksWithoutMoved = removeBlock(get().blocks);
        if (!blockToMove) return;

        if (!newParentId) {
          const newBlocks = [...blocksWithoutMoved];
          newBlocks.splice(index, 0, blockToMove!);
          set({ blocks: newBlocks });
          get().saveToHistory();
          return;
        }

        const addToNewParent = (blocks: Block[]): Block[] => {
          return blocks.map((block) => {
            if (block.id === newParentId) {
              const children = [...(block.children || [])];
              children.splice(index, 0, blockToMove!);
              return { ...block, children };
            }
            if (block.children) {
              return { ...block, children: addToNewParent(block.children) };
            }
            return block;
          });
        };

        set({ blocks: addToNewParent(blocksWithoutMoved) });
        get().saveToHistory();
      },

      duplicateBlock: (id) => {
        const { blocks } = get();
        let newBlockId: string | null = null;
        
        const duplicateChildren = (children: Block[]): Block[] => {
          return children.map(child => ({
            ...child,
            id: generateId(),
            children: child.children ? duplicateChildren(child.children) : undefined
          }));
        };

        const findAndDuplicateBlock = (blockList: Block[]): Block[] => {
          for (let i = 0; i < blockList.length; i++) {
            const block = blockList[i];
            if (block.id === id) {
              newBlockId = generateId();
              const duplicatedBlock = {
                ...block,
                id: newBlockId,
                children: block.children ? duplicateChildren(block.children) : undefined
              };
              const newBlocks = [...blockList];
              newBlocks.splice(i + 1, 0, duplicatedBlock);
              return newBlocks;
            }
            if (block.children) {
              const updatedChildren = findAndDuplicateBlock(block.children);
              if (updatedChildren !== block.children) {
                const newBlocks = [...blockList];
                newBlocks[i] = { ...block, children: updatedChildren };
                return newBlocks;
              }
            }
          }
          return blockList;
        };

        const newBlocks = findAndDuplicateBlock(blocks);
        if (newBlocks !== blocks) {
          set((state) => ({ 
            blocks: newBlocks,
            selectedBlockIds: newBlockId ? [...state.selectedBlockIds, newBlockId] : state.selectedBlockIds
          }));
          get().saveToHistory();
        }
      },

      moveBlockUp: (id) => {
        const { blocks } = get();
        const findAndMoveUp = (blockList: Block[]): Block[] => {
          for (let i = 1; i < blockList.length; i++) {
            const block = blockList[i];
            if (block.id === id) {
              const newBlocks = [...blockList];
              [newBlocks[i - 1], newBlocks[i]] = [newBlocks[i], newBlocks[i - 1]];
              return newBlocks;
            }
            if (block.children) {
              const updatedChildren = findAndMoveUp(block.children);
              if (updatedChildren !== block.children) {
                const newBlocks = [...blockList];
                newBlocks[i] = { ...block, children: updatedChildren };
                return newBlocks;
              }
            }
          }
          return blockList;
        };
        const newBlocks = findAndMoveUp(blocks);
        if (newBlocks !== blocks) {
          set({ blocks: newBlocks });
          get().saveToHistory();
        }
      },

      moveBlockDown: (id) => {
        const { blocks } = get();
        const findAndMoveDown = (blockList: Block[]): Block[] => {
          for (let i = 0; i < blockList.length - 1; i++) {
            const block = blockList[i];
            if (block.id === id) {
              const newBlocks = [...blockList];
              [newBlocks[i], newBlocks[i + 1]] = [newBlocks[i + 1], newBlocks[i]];
              return newBlocks;
            }
            if (block.children) {
              const updatedChildren = findAndMoveDown(block.children);
              if (updatedChildren !== block.children) {
                const newBlocks = [...blockList];
                newBlocks[i] = { ...block, children: updatedChildren };
                return newBlocks;
              }
            }
          }
          return blockList;
        };
        const newBlocks = findAndMoveDown(blocks);
        if (newBlocks !== blocks) {
          set({ blocks: newBlocks });
          get().saveToHistory();
        }
      },

      copyBlock: (id) => {
         const { blocks } = get();
         const findBlock = (currentBlocks: Block[]): Block | null => {
           for (const block of currentBlocks) {
             if (block.id === id) return block;
             if (block.children) {
               const found = findBlock(block.children);
               if (found) return found;
             }
           }
           return null;
         };
         const blockToCopy = findBlock(blocks);
         if (blockToCopy) {
           const startClone = (b: Block): Block => ({
              ...b,
              children: b.children ? b.children.map(startClone) : []
           });
           set({ copiedBlock: startClone(blockToCopy) });
         }
      },

      cutBlock: (id) => {
        get().copyBlock(id);
        get().deleteBlock(id);
      },

      pasteBlock: (parentId, index) => {
        const { copiedBlock, blocks } = get();
        if (!copiedBlock) return;

        const regenerateIds = (block: Block): Block => ({
          ...block,
          id: generateId(),
          children: block.children ? block.children.map(regenerateIds) : []
        });

        const newBlock = regenerateIds(copiedBlock);

        if (!parentId) {
          const newBlocks = [...blocks];
          if (typeof index === 'number' && index >= 0) {
            newBlocks.splice(index, 0, newBlock);
          } else {
            newBlocks.push(newBlock);
          }
          set({ blocks: newBlocks, selectedBlockIds: [newBlock.id] });
          get().saveToHistory();
          return;
        }

        const updateBlocksRec = (currentBlocks: Block[]): Block[] => {
          return currentBlocks.map(block => {
            if (block.id === parentId) {
              const newChildren = block.children ? [...block.children] : [];
              if (typeof index === 'number' && index >= 0) {
                 newChildren.splice(index, 0, newBlock);
              } else {
                 newChildren.push(newBlock);
              }
              return { ...block, children: newChildren };
            }
            if (block.children) {
              return { ...block, children: updateBlocksRec(block.children) };
            }
            return block;
          });
        };
        
        set({ blocks: updateBlocksRec(blocks), selectedBlockIds: [newBlock.id] });
        get().saveToHistory();
      },

      // --- History ---

      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex > 0) {
          set({
            blocks: history[historyIndex - 1],
            historyIndex: historyIndex - 1
          });
        }
      },

      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex < history.length - 1) {
          set({
            blocks: history[historyIndex + 1],
            historyIndex: historyIndex + 1
          });
        }
      },

      saveToHistory: () => {
        const { blocks, history, historyIndex, maxHistorySize } = get();
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(JSON.parse(JSON.stringify(blocks)));
        
        if (newHistory.length > maxHistorySize) {
          const excess = newHistory.length - maxHistorySize;
          newHistory.splice(0, excess);
        }
        
        set({
          history: newHistory,
          historyIndex: newHistory.length - 1
        });
      },

      clearHistory: () => {
        const { blocks } = get();
        set({
          history: [JSON.parse(JSON.stringify(blocks))],
          historyIndex: 0
        });
      },

      canUndo: () => {
        const { historyIndex } = get();
        return historyIndex > 0;
      },

      canRedo: () => {
        const { history, historyIndex } = get();
        return historyIndex < history.length - 1;
      }
    }),
    {
      name: 'builderx-canvas',
      partialize: (state) => ({ 
        blocks: state.blocks,
        viewDevice: state.viewDevice,
        savedTemplates: state.savedTemplates,
        maxHistorySize: state.maxHistorySize
      })
    }
  )
);
