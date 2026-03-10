import React, { useState } from 'react';
import { ColumnBlock as ColumnBlockType, Block } from '../../schema/types';
import { BaseBlock } from './BaseBlock';

interface ColumnBlockProps {
    block: ColumnBlockType;
    isSelected: boolean;
    onSelect: () => void;
    onUpdate: (updates: Partial<Block>) => void;
    onDelete: () => void;
    children?: React.ReactNode;
}

export const ColumnBlock: React.FC<ColumnBlockProps> = ({
    block,
    isSelected,
    onSelect,
    onUpdate,
    onDelete,
    children,
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const {
        flex = '1',
        minWidth = '0',
        flexDirection = 'column',
        justifyContent,
        alignItems,
        gap = '0.5rem',
        padding = '1rem'
    } = block.props;

    const style: React.CSSProperties = {
        flex,
        minWidth,
        flexDirection,
        justifyContent,
        alignItems,
        gap,
        padding,
        display: 'flex',
    };

    return (
        <BaseBlock
            block={block}
            isSelected={isSelected}
            onSelect={onSelect}
            onUpdate={onUpdate}
            onDelete={onDelete}
            className="h-full"
            style={style}
        >
            <div
                className={`
          w-full h-full transition-all duration-200 min-h-[50px]
          ${isHovered ? 'ring-1 ring-blue-200 ring-inset' : ''}
        `}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {children ? (
                    <div
                        className="flex w-full h-full"
                        style={{
                            gap,
                            flexDirection,
                            justifyContent,
                            alignItems
                        }}
                    >
                        {children}
                    </div>
                ) : (
                    <div
                        className={`
              flex-1 flex flex-col items-center justify-center text-gray-400 
              rounded-lg border-2 border-dashed border-gray-200 h-full min-h-[50px] p-2 transition-all duration-200
              hover:border-gray-400 hover:bg-gray-50
            `}
                    >
                        <p className="text-xs">Column</p>
                    </div>
                )}
            </div>
        </BaseBlock>
    );
};
