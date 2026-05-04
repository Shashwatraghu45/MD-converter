import { useState, useCallback } from 'react';

export default function App() {
  const [filePath, setFilePath] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message }
  const [isConverting, setIsConverting] = useState(false);

  const handleFile = (path) => {
    if (path && /\.(md|markdown)$/i.test(path)) {
      setFilePath(path);
      setStatus(null);
    } else {
      setStatus({ type: 'error', message: 'Please select a valid .md or .markdown file.' });
    }
  };

  const handleBrowse = async () => {
    const path = await window.electronAPI.openFileDialog();
    if (path) handleFile(path);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file.path);
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleConvert = async () => {
    if (!filePath) return;
    setIsConverting(true);
    setStatus(null);
    const result = await window.electronAPI.convertFile(filePath);
    setIsConverting(false);
    if (result.success) {
      setStatus({ type: 'success', message: `Saved to: ${result.outputPath}` });
    } else {
      setStatus({ type: 'error', message: result.message });
    }
  };

  const fileName = filePath ? filePath.split(/[\\/]/).pop() : null;

  return (
    <div className="container">
      <h1>MD → PDF</h1>
      <p className="subtitle">Convert Markdown files to PDF</p>

      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''} ${filePath ? 'has-file' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {filePath ? (
          <>
            <div className="file-icon">📄</div>
            <p className="file-name">{fileName}</p>
            <p className="file-path">{filePath}</p>
          </>
        ) : (
          <>
            <div className="drop-icon">📂</div>
            <p>Drag & drop a <strong>.md</strong> file here</p>
            <p className="or">— or —</p>
          </>
        )}
        <button className="browse-btn" onClick={handleBrowse}>
          {filePath ? 'Change File' : 'Browse File'}
        </button>
      </div>

      {filePath && (
        <button
          className="convert-btn"
          onClick={handleConvert}
          disabled={isConverting}
        >
          {isConverting ? 'Converting...' : 'Convert to PDF'}
        </button>
      )}

      {status && (
        <div className={`status ${status.type}`}>
          {status.type === 'success' ? '✅' : '❌'} {status.message}
        </div>
      )}
    </div>
  );
}
