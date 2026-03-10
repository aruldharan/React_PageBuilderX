import React from 'react';
import { SectionBlock as SectionBlockType } from '../../schema/types';
import { BaseBlock } from './BaseBlock';

interface SectionBlockProps {
  block: SectionBlockType;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<SectionBlockType>) => void;
  onDelete: () => void;
  children?: React.ReactNode;
}

export const SectionBlock: React.FC<SectionBlockProps> = ({
  block,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  children
}) => {
  // Extract style properties
  const {
    backgroundColor = '#ffffff',
    padding = '1rem',
    margin = '0',
    minHeight = '100px',
    width = '100%',
    backgroundImage,
    backgroundSize,
    backgroundPosition,
    backgroundRepeat,
    border,
    borderRadius,
    boxShadow,
    opacity,
  } = block.props;

  //adding css for imported property
  const style: React.CSSProperties = {
    backgroundColor,
    // Support both raw URLs (legacy) and valid CSS (gradients/url-wrapped)
    backgroundImage: backgroundImage?.match(/^(url|linear-gradient|radial-gradient)/)
      ? backgroundImage
      : backgroundImage
        ? `url('${backgroundImage}')`
        : undefined,
    backgroundSize,
    backgroundPosition,
    backgroundRepeat,
    padding,
    margin,
    minHeight,
    width,
    border,
    borderRadius,
    boxShadow,
    opacity,
    // Ensure proper display
    display: 'block',
    position: 'relative',
  };

  // Handle section click - wrapped for BaseBlock
  const handleSectionClick = (e: React.MouseEvent) => {
    // Only select if clicking on section background, not children
    if (e.target === e.currentTarget) {
      onSelect();
    }
  };

  return (
    <div
      className="relative w-full transition-all duration-200"
      onClick={handleSectionClick}
    >
      {/* Use BaseBlock for toolbar and selection handling */}
      <BaseBlock
        block={block}
        isSelected={isSelected}
        onSelect={onSelect}
        onUpdate={(updates) => onUpdate(updates as Partial<SectionBlockType>)}
        onDelete={onDelete}
        className="w-full"
        style={style}
      >
        {/* Section content - wrapped in section tag */}
        <section
          className="w-full min-h-[100px]"
        >
          {children ? (
            <div className="space-y-2">
              {children}
            </div>
          ) : (
            // Make empty area more droppable-friendly
            <div
              className={`
                flex items-center justify-center h-full text-gray-400 
                border-2 border-dashed rounded-lg p-4 border-gray-300
                transition-colors duration-200
              `}
            >
              Drop blocks here
            </div>
          )}
        </section>
      </BaseBlock>
    </div>
  );
};