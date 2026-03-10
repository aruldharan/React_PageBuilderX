import React, { useState, useRef } from 'react';
import { ImageBlock as ImageBlockType } from '../../schema/types';
import { BaseBlock } from './BaseBlock';

interface ImageBlockProps {
  block: ImageBlockType;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<ImageBlockType>) => void;
  onDelete: () => void;
}

export const ImageBlock: React.FC<ImageBlockProps> = ({
  block,
  isSelected,
  onSelect,
  onUpdate,
  onDelete
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Destructure props with defaults
  const {
    src = '',
    alt = 'Image',
    width = '100%',
    height = 'auto',
    objectFit = 'cover',
    borderRadius = '0px',
    border = 'none',
    boxShadow = 'none',
    opacity = 1,
    filter = 'none',
    maxWidth = '100%',
    maxHeight = 'auto',
    minWidth = 'auto',
    minHeight = 'auto',
    aspectRatio,
    objectPosition = 'center',
    margin = '0px',
    padding = '0px',
  } = block.props;

  // Convert size values
  const getSizeValue = (value: string | undefined) => {
    if (!value || value === 'auto') return 'auto';
    if (value.includes('%') || value.includes('px') ||
      value.includes('rem') || value.includes('em')) return value;
    return `${value}px`;
  };

  const style: React.CSSProperties = {
    // Dimensions
    width: getSizeValue(width),
    height: getSizeValue(height),
    maxWidth: getSizeValue(maxWidth),
    maxHeight: getSizeValue(maxHeight),
    minWidth: getSizeValue(minWidth),
    minHeight: getSizeValue(minHeight),
    aspectRatio: aspectRatio,

    // Image display
    objectFit: objectFit as any,
    objectPosition: objectPosition,

    // Borders & Effects
    border: border !== 'none' ? border : undefined,
    borderRadius: getSizeValue(borderRadius),
    boxShadow: boxShadow,
    opacity: opacity,
    filter: filter,

    // Spacing
    margin: margin,
    padding: padding,

    // Display
    display: 'block',
  };

  const handleImageClick = () => {
    if (isSelected) {
      fileInputRef.current?.click();
    }
  };

  const processFile = (file: File) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file');
      setTimeout(() => setUploadError(null), 3000);
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const reader = new FileReader();

      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        const fileName = file.name.replace(/\.[^/.]+$/, "");

        onUpdate({
          props: {
            ...block.props,
            src: imageUrl,
            alt: fileName || 'Uploaded image'
          }
        });

        setIsUploading(false);
      };

      reader.onerror = () => {
        console.error('Error reading file');
        setIsUploading(false);
        setUploadError('Error reading image file');
      };

      reader.readAsDataURL(file);

    } catch (error) {
      console.error('Upload error:', error);
      setIsUploading(false);
      setUploadError('Upload failed');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
    event.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isSelected) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);

    if (isSelected) {
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    }
  };

  // Improved placeholder when no image
  const renderPlaceholder = () => (
    <div className={`
      w-full h-full min-h-[200px] bg-gray-50 border-2 border-dashed 
      flex flex-col items-center justify-center p-6 text-center transition-colors
      ${isDraggingOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
    `}>
      <div className="text-4xl mb-4 opacity-50">🖼️</div>
      <p className="text-gray-600 font-medium mb-2">
        {isDraggingOver ? 'Drop image here' : 'Select or drop an image'}
      </p>
      <button
        className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        onClick={(e) => {
          e.stopPropagation();
          fileInputRef.current?.click();
        }}
      >
        Choose File
      </button>
      {uploadError && (
        <p className="mt-2 text-red-500 text-xs bg-red-50 px-2 py-1 rounded">
          {uploadError}
        </p>
      )}
    </div>
  );

  return (
    <BaseBlock
      block={block}
      isSelected={isSelected}
      onSelect={onSelect}
      onDelete={onDelete}
      className="w-full"
    >
      <div
        className="w-full relative"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
          disabled={!isSelected}
        />

        {/* Main Content */}
        <div
          className={`relative ${isSelected ? 'cursor-pointer' : ''}`}
          onClick={handleImageClick}
          style={{
            borderRadius: getSizeValue(borderRadius),
            overflow: 'hidden',
          }}
        >
          {/* State: Uploading Overlay */}
          {isUploading && (
            <div className="absolute inset-0 z-20 bg-white/80 flex items-center justify-center backdrop-blur-sm">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm font-medium text-blue-600">Uploading...</p>
              </div>
            </div>
          )}

          {/* State: Empty or Error */}
          {!src ? (
            renderPlaceholder()
          ) : (
            <div className="relative group">
              {/* Drag Overlay Effect */}
              {isDraggingOver && (
                <div className="absolute inset-0 z-10 bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center text-white font-bold backdrop-blur-[2px]">
                  Drop to replace
                </div>
              )}

              {/* Actual Image */}
              <img
                src={src}
                alt={alt}
                style={style}
                className="w-full h-auto"
                draggable={false}
              />

              {/* Hover Actions (when selected) */}
              {isSelected && !isDraggingOver && !isUploading && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 p-1 rounded backdrop-blur-sm">
                  <button
                    className="text-white text-xs px-2 py-1 hover:bg-white/20 rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    Change Image
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </BaseBlock>
  );
};