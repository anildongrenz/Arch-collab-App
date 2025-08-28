import React, { useState, useRef, useCallback } from 'react';
import { Stage, Layer, Rect, Text, Image as KonvaImage } from 'react-konva';
import { useDropzone } from 'react-dropzone';
import { v4 as uuidv4 } from 'uuid';

// User cursor component
const UserCursor = ({ cursor, userName }) => {
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
  const colorIndex = userName.length % colors.length;
  const color = colors[colorIndex];

  return (
    <>
      <Rect
        x={cursor.x - 2}
        y={cursor.y - 2}
        width={4}
        height={4}
        fill={color}
        listening={false}
      />
      <Text
        x={cursor.x + 5}
        y={cursor.y - 15}
        text={userName}
        fontSize={10}
        fill={color}
        listening={false}
        fontStyle="bold"
      />
    </>
  );
};

const StickyNote = ({ note, onUpdate, isSelected, onSelect, editingNote, setEditingNote }) => {
  const [text, setText] = useState(note.text || 'New note');

  React.useEffect(() => {
    setText(note.text || 'New note');
  }, [note.text]);

  const handleDblClick = () => {
    setEditingNote(note.id);
    setText(note.text || 'New note');
  };

  const isEditing = editingNote === note.id;

  return (
    <>
      <Rect
        x={note.x}
        y={note.y}
        width={note.width || 150}
        height={note.height || 100}
        fill={note.color || '#ffd700'}
        stroke={isSelected ? '#2563eb' : isEditing ? '#2563eb' : '#e5e7eb'}
        strokeWidth={isSelected || isEditing ? 3 : 1}
        draggable={!isEditing}
        onDragEnd={(e) => {
          onUpdate({
            ...note,
            x: e.target.x(),
            y: e.target.y()
          });
        }}
        onClick={() => onSelect(note.id)}
        onDblClick={handleDblClick}
        shadowColor="rgba(0,0,0,0.3)"
        shadowBlur={5}
        shadowOffset={{ x: 2, y: 2 }}
      />
      <Text
        x={note.x + 10}
        y={note.y + 10}
        width={(note.width || 150) - 20}
        height={(note.height || 100) - 20}
        text={text}
        fontSize={12}
        fill="#000"
        wrap="word"
        onClick={() => onSelect(note.id)}
        onDblClick={handleDblClick}
        draggable={!isEditing}
        onDragEnd={(e) => {
          onUpdate({
            ...note,
            x: e.target.x(),
            y: e.target.y()
          });
        }}
        visible={!isEditing}
      />
      {isEditing && (
        <Text
          x={note.x + 10}
          y={note.y + 10}
          width={(note.width || 150) - 20}
          height={(note.height || 100) - 20}
          text="Double-click to edit..."
          fontSize={12}
          fill="#666"
          wrap="word"
          fontStyle="italic"
        />
      )}
    </>
  );
};

const UploadedImage = ({ imageObj, onUpdate, isSelected, onSelect }) => {
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(false);

  React.useEffect(() => {
    if (imageObj.mimetype && imageObj.mimetype.startsWith('image/')) {
      const img = new window.Image();
      img.onload = () => {
        setImage(img);
        setImageError(false);
      };
      img.onerror = (error) => {
        console.error('Failed to load image:', imageObj.url, error);
        setImageError(true);
      };
      // Remove crossOrigin for same-origin requests
      if (imageObj.url.startsWith('http://localhost:3001') || imageObj.url.startsWith('/uploads')) {
        // Same origin, no CORS needed
        img.src = imageObj.url;
      } else {
        img.crossOrigin = 'anonymous';
        img.src = imageObj.url;
      }
    } else {
      setImageError(true); // Not an image file
    }
  }, [imageObj.url, imageObj.mimetype]);

  // For non-image files or failed images, show a placeholder
  if (imageError || !imageObj.mimetype?.startsWith('image/')) {
    const isPDF = imageObj.mimetype === 'application/pdf';
    return (
      <>
        <Rect
          x={imageObj.x}
          y={imageObj.y}
          width={imageObj.width || 200}
          height={imageObj.height || 150}
          fill={isPDF ? '#ff6b6b' : '#e5e7eb'}
          stroke={isSelected ? '#2563eb' : '#9ca3af'}
          strokeWidth={isSelected ? 3 : 2}
          draggable
          onDragEnd={(e) => {
            onUpdate({
              ...imageObj,
              x: e.target.x(),
              y: e.target.y()
            });
          }}
          onClick={() => onSelect(imageObj.id)}
        />
        <Text
          x={imageObj.x + 10}
          y={imageObj.y + 10}
          width={(imageObj.width || 200) - 20}
          height={(imageObj.height || 150) - 20}
          text={`${isPDF ? '📄 PDF' : '📁 FILE'}\n${imageObj.filename || 'Uploaded File'}`}
          fontSize={14}
          fill="#000"
          wrap="word"
          align="center"
          verticalAlign="middle"
          onClick={() => onSelect(imageObj.id)}
        />
      </>
    );
  }

  if (!image) {
    return (
      <>
        <Rect
          x={imageObj.x}
          y={imageObj.y}
          width={imageObj.width || 200}
          height={imageObj.height || 150}
          fill="#f3f4f6"
          stroke="#d1d5db"
          strokeWidth={1}
        />
        <Text
          x={imageObj.x + 10}
          y={imageObj.y + 10}
          width={(imageObj.width || 200) - 20}
          height={(imageObj.height || 150) - 20}
          text="Loading..."
          fontSize={14}
          fill="#6b7280"
          align="center"
          verticalAlign="middle"
        />
      </>
    );
  }

  // Calculate aspect ratio to maintain image proportions
  const aspectRatio = image.width / image.height;
  const displayWidth = imageObj.width || 200;
  const displayHeight = imageObj.height || (displayWidth / aspectRatio);

  return (
    <>
      <KonvaImage
        image={image}
        x={imageObj.x}
        y={imageObj.y}
        width={displayWidth}
        height={displayHeight}
        draggable
        onDragEnd={(e) => {
          onUpdate({
            ...imageObj,
            x: e.target.x(),
            y: e.target.y()
          });
        }}
        onClick={onSelect}
        stroke={isSelected ? '#2563eb' : 'transparent'}
        strokeWidth={isSelected ? 3 : 0}
        shadowColor="rgba(0,0,0,0.2)"
        shadowBlur={isSelected ? 8 : 4}
        shadowOffset={{ x: 2, y: 2 }}
      />
      {/* Add filename label below image */}
      <Text
        x={imageObj.x}
        y={imageObj.y + displayHeight + 5}
        width={displayWidth}
        text={imageObj.filename || 'Image'}
        fontSize={10}
        fill="#666"
        align="center"
        wrap="word"
      />
    </>
  );
};

const Whiteboard = ({ 
  objects, 
  onUpdateObject, 
  onUpdateStickyNote,
  onCursorMove,
  onObjectSelect,
  onObjectDeselect,
  userCursors,
  selectedObjects,
  currentUser,
  teamUsers
}) => {
  const [selectedId, setSelectedId] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [stickyNotes, setStickyNotes] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [editText, setEditText] = useState('');
  const [zoom, setZoom] = useState(1);
  const stageRef = useRef();

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    console.log('Uploading file:', file.name, file.type, file.size);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      console.log('Upload response:', result);

      if (response.ok && result.success) {
        const newImage = {
          id: uuidv4(),
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: result.file.url, // Use relative URL from backend
          x: Math.random() * 200 + 50,
          y: Math.random() * 200 + 50,
          width: 200,
          height: 150,
          filename: result.file.originalName,
          mimetype: result.file.mimetype
        };
        
        setUploadedImages(prev => [...prev, newImage]);
        onUpdateObject(newImage);
        console.log('File uploaded successfully:', newImage);
      } else {
        console.error('Upload failed:', result.error);
        alert('Upload failed: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
    }
  }, [onUpdateObject]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'image/svg+xml': ['.svg'],
      'application/pdf': ['.pdf']
    },
    noClick: false,
    multiple: false,
    maxSize: 10 * 1024 * 1024, // 10MB
    onDropRejected: (rejectedFiles) => {
      console.error('Rejected files:', rejectedFiles);
      const reasons = rejectedFiles.map(f => f.errors.map(e => e.message).join(', ')).join('; ');
      alert(`File rejected: ${reasons}`);
    }
  });

  const addStickyNote = () => {
    const newNote = {
      id: uuidv4(),
      type: 'sticky',
      x: Math.random() * 400 + 50,
      y: Math.random() * 300 + 50,
      width: 150,
      height: 100,
      text: 'New note',
      color: '#ffd700'
    };
    
    setStickyNotes(prev => [...prev, newNote]);
    onUpdateStickyNote(newNote);
  };

  const updateStickyNote = (updatedNote) => {
    setStickyNotes(prev => prev.map(note => 
      note.id === updatedNote.id ? updatedNote : note
    ));
    onUpdateStickyNote(updatedNote);
  };

  const updateImage = (updatedImage) => {
    setUploadedImages(prev => prev.map(img => 
      img.id === updatedImage.id ? updatedImage : img
    ));
    onUpdateObject(updatedImage);
  };

  const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];

  const changeStickyColor = (color) => {
    if (selectedId) {
      const selectedNote = stickyNotes.find(note => note.id === selectedId);
      if (selectedNote) {
        const updatedNote = { ...selectedNote, color };
        updateStickyNote(updatedNote);
      }
    }
  };

  const startEditing = (noteId) => {
    const note = stickyNotes.find(n => n.id === noteId);
    if (note) {
      setEditingNote(noteId);
      setEditText(note.text || 'New note');
    }
  };

  const finishEditing = () => {
    if (editingNote) {
      const note = stickyNotes.find(n => n.id === editingNote);
      if (note) {
        const updatedNote = { ...note, text: editText };
        updateStickyNote(updatedNote);
      }
    }
    setEditingNote(null);
    setEditText('');
  };

  const cancelEditing = () => {
    setEditingNote(null);
    setEditText('');
  };

  const handleWheel = (e) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = e.target.getStage();
    const oldScale = stage.scaleX();
    const mousePointTo = {
      x: stage.getPointerPosition().x / oldScale - stage.x() / oldScale,
      y: stage.getPointerPosition().y / oldScale - stage.y() / oldScale
    };
    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
    setZoom(newScale);
    stage.scale({ x: newScale, y: newScale });
    const newPos = {
      x: -(mousePointTo.x - stage.getPointerPosition().x / newScale) * newScale,
      y: -(mousePointTo.y - stage.getPointerPosition().y / newScale) * newScale
    };
    stage.position(newPos);
    stage.batchDraw();
  };

  const handleMouseMove = (e) => {
    if (onCursorMove && stageRef.current) {
      const stage = stageRef.current;
      const pointer = stage.getPointerPosition();
      if (pointer) {
        onCursorMove(pointer.x, pointer.y);
      }
    }
  };

  const handleObjectClick = (objectId) => {
    if (selectedId !== objectId) {
      if (selectedId) {
        onObjectDeselect && onObjectDeselect(selectedId);
      }
      setSelectedId(objectId);
      onObjectSelect && onObjectSelect(objectId);
    }
  };

  const handleStageClick = (e) => {
    if (e.target === e.target.getStage()) {
      if (selectedId) {
        onObjectDeselect && onObjectDeselect(selectedId);
        setSelectedId(null);
      }
    }
  };

  // Sync objects from props (from socket updates)
  React.useEffect(() => {
    const stickyNotesFromProps = objects.filter(obj => obj.type === 'sticky');
    const imagesFromProps = objects.filter(obj => obj.type === 'image' || obj.type === 'file');
    
    setStickyNotes(stickyNotesFromProps);
    setUploadedImages(imagesFromProps);
  }, [objects]);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (stageRef.current && !stageRef.current.getStage().getIntersection({ x: e.clientX, y: e.clientY })) {
        setSelectedId(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="h-full relative">
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg p-3 flex items-center space-x-3">
        <button
          onClick={addStickyNote}
          className="bg-yellow-400 hover:bg-yellow-500 text-gray-800 px-3 py-1 rounded text-sm font-medium"
        >
          + Sticky Note
        </button>
        
        <div className="flex space-x-1">
          {colors.map(color => (
            <button
              key={color}
              onClick={() => changeStickyColor(color)}
              className="w-6 h-6 rounded border-2 border-gray-300 hover:border-gray-500"
              style={{ backgroundColor: color }}
              disabled={!selectedId}
            />
          ))}
        </div>
        
        <label className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium cursor-pointer">
          📁 Upload Files
          <input {...getInputProps()} className="hidden" />
        </label>
        
        {selectedId && uploadedImages.find(img => img.id === selectedId) && (
          <div className="flex items-center space-x-2 border-l pl-3">
            <span className="text-xs text-gray-600">Resize:</span>
            <button
              onClick={() => {
                const img = uploadedImages.find(img => img.id === selectedId);
                if (img) {
                  updateImage({...img, width: (img.width || 200) * 1.2, height: (img.height || 150) * 1.2});
                }
              }}
              className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-xs"
            >
              🔍+
            </button>
            <button
              onClick={() => {
                const img = uploadedImages.find(img => img.id === selectedId);
                if (img) {
                  updateImage({...img, width: (img.width || 200) * 0.8, height: (img.height || 150) * 0.8});
                }
              }}
              className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-xs"
            >
              🔍-
            </button>
          </div>
        )}
      </div>

      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-lg p-2 flex flex-col space-y-2">
        <button
          onClick={() => {
            const newScale = Math.min(zoom * 1.2, 3);
            setZoom(newScale);
            stageRef.current.scale({ x: newScale, y: newScale });
            stageRef.current.batchDraw();
          }}
          className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-sm"
        >
          🔍+
        </button>
        <span className="text-xs text-center">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => {
            const newScale = Math.max(zoom / 1.2, 0.2);
            setZoom(newScale);
            stageRef.current.scale({ x: newScale, y: newScale });
            stageRef.current.batchDraw();
          }}
          className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-sm"
        >
          🔍-
        </button>
        <button
          onClick={() => {
            setZoom(1);
            stageRef.current.scale({ x: 1, y: 1 });
            stageRef.current.position({ x: 0, y: 0 });
            stageRef.current.batchDraw();
          }}
          className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-xs"
        >
          Reset
        </button>
      </div>

      {/* Edit Modal */}
      {editingNote && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96">
            <h3 className="text-lg font-semibold mb-4">Edit Sticky Note</h3>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full h-32 p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your note text..."
              autoFocus
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={cancelEditing}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={finishEditing}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Canvas */}
      <div {...getRootProps({ onClick: (e) => e.stopPropagation() })} className="h-full">
        {isDragActive && (
          <div className="absolute inset-0 bg-blue-100 bg-opacity-75 flex items-center justify-center z-20 pointer-events-none">
            <div className="text-blue-600 text-xl font-semibold">
              Drop files here to upload
            </div>
          </div>
        )}
        
        <Stage
          width={window.innerWidth - 320} // Account for sidebar
          height={window.innerHeight - 160} // Account for header and summary
          ref={stageRef}
          onWheel={handleWheel}
          onMouseMove={handleMouseMove}
          draggable={true}
          onClick={handleStageClick}
        >
          <Layer>
            {/* Render sticky notes */}
            {stickyNotes.map(note => (
              <StickyNote
                key={note.id}
                note={note}
                onUpdate={updateStickyNote}
                isSelected={selectedId === note.id}
                onSelect={(id) => handleObjectClick(id)}
                editingNote={editingNote}
                setEditingNote={startEditing}
              />
            ))}
            
            {/* Render uploaded images */}
            {uploadedImages.map(imageObj => (
              <UploadedImage
                key={imageObj.id}
                imageObj={imageObj}
                onUpdate={updateImage}
                isSelected={selectedId === imageObj.id}
                onSelect={(id) => handleObjectClick(id)}
              />
            ))}

            {/* Render user cursors */}
            {Array.from(userCursors.entries()).map(([userId, cursor]) => (
              <UserCursor 
                key={userId}
                cursor={cursor}
                userName={cursor.userName}
              />
            ))}

            {/* Render selection indicators for other users */}
            {Array.from(selectedObjects.entries()).map(([objectId, selection]) => {
              if (selection.userName === currentUser) return null;
              const obj = [...stickyNotes, ...uploadedImages].find(o => o.id === objectId);
              if (!obj) return null;

              const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
              const colorIndex = selection.userName.length % colors.length;
              const color = colors[colorIndex];

              return (
                <Rect
                  key={`selection-${objectId}`}
                  x={obj.x - 3}
                  y={obj.y - 25}
                  width={Math.max(selection.userName.length * 8, 60)}
                  height={18}
                  fill={color}
                  opacity={0.8}
                  cornerRadius={3}
                  listening={false}
                />
              );
            })}

            {/* User selection labels */}
            {Array.from(selectedObjects.entries()).map(([objectId, selection]) => {
              if (selection.userName === currentUser) return null;
              const obj = [...stickyNotes, ...uploadedImages].find(o => o.id === objectId);
              if (!obj) return null;

              return (
                <Text
                  key={`selection-label-${objectId}`}
                  x={obj.x}
                  y={obj.y - 20}
                  text={`${selection.userName} is editing`}
                  fontSize={10}
                  fill="white"
                  listening={false}
                  fontStyle="bold"
                />
              );
            })}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};

export default Whiteboard;