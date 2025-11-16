import { 
  Undo2, 
  Redo2, 
  Save,
  FolderOpen,
  Download,
  Upload,
  Moon,
  Sun,
  PenLine,
  PenOff,
  TreeDeciduous,
  MoreVertical,
  Globe,
  Image,
  Archive,
  Upload as PublishIcon
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { IconSwitch } from './IconSwitch';
import { OctopusIcon } from '../../icons/octopus';
import './AppBar.css';

type AppBarProps = {
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onSave: () => void;
  onExport: () => void;
  onImport: () => void;
  zoomLevel?: number;
  canUndo?: boolean;
  canRedo?: boolean;
  documentName?: string;
  onDocumentNameChange?: (name: string) => void;
  workflowStatus?: 'active' | 'draft' | 'archived';
  onArchivePublish?: () => void;
};

export const AppBar = ({
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFitView,
  onSave,
  onExport,
  onImport,
  zoomLevel = 100,
  canUndo = true,
  canRedo = true,
  documentName = 'Untitled Workflow',
  onDocumentNameChange,
  workflowStatus = 'draft',
  onArchivePublish,
}: AppBarProps) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [isVerticalLayout, setIsVerticalLayout] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('GB');
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(documentName);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Update edited name when documentName prop changes
  useEffect(() => {
    setEditedName(documentName);
  }, [documentName]);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const handleNameBlur = () => {
    setIsEditingName(false);
    if (onDocumentNameChange && editedName.trim()) {
      onDocumentNameChange(editedName.trim());
    } else {
      setEditedName(documentName);
    }
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    } else if (e.key === 'Escape') {
      setEditedName(documentName);
      setIsEditingName(false);
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    // Apply theme to document
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

  const toggleReadOnly = () => {
    setIsReadOnly(!isReadOnly);
  };

  const toggleLayout = () => {
    setIsVerticalLayout(!isVerticalLayout);
    // You can implement layout change logic here
  };

  const handleSaveAsImage = () => {
    console.log('Save as image');
    setShowMenu(false);
  };

  const handleArchivePublish = () => {
    if (onArchivePublish) {
      onArchivePublish();
    }
    setShowMenu(false);
  };

  const isActive = workflowStatus === 'active';
  const buttonText = isActive ? 'Archive' : 'Publish';
  const ButtonIcon = isActive ? Archive : PublishIcon;

  const languages = [
    { code: 'GB', name: 'English' },
    { code: 'FR', name: 'Français' },
    { code: 'DE', name: 'Deutsch' },
    { code: 'ES', name: 'Español' },
  ];

  return (
    <div className="app-bar">
      {/* Left Toolbar */}
      <div className="app-bar-toolbar">
        <div className="app-bar-nav-segment">
          <button 
            className="app-bar-button" 
            onClick={onSave} 
            title="Save (Ctrl+S)"
          >
            <Save size={16} />
          </button>
          <button 
            className="app-bar-button" 
            onClick={onImport} 
            title="Open"
          >
            <FolderOpen size={16} />
          </button>
          <button 
            className="app-bar-button" 
            onClick={onUndo} 
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={16} />
          </button>
          <button 
            className="app-bar-button" 
            onClick={onRedo} 
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 size={16} />
          </button>
        </div>
      </div>

      {/* Center Project Selection */}
      <div className="app-bar-project-selection">
        <span className="app-bar-folder-name">Workflows /</span>
        {isEditingName ? (
          <input
            ref={nameInputRef}
            type="text"
            value={editedName}
            onChange={(e) => setEditedName(e.target.value)}
            onBlur={handleNameBlur}
            onKeyDown={handleNameKeyDown}
            className="app-bar-title-input"
            style={{
              background: 'transparent',
              border: '1px solid #3b82f6',
              borderRadius: '4px',
              padding: '2px 6px',
              fontSize: 'inherit',
              fontFamily: 'inherit',
              fontWeight: 'inherit',
              color: 'inherit',
              outline: 'none',
              minWidth: '150px',
            }}
          />
        ) : (
          <span 
            className="app-bar-title"
            onClick={() => setIsEditingName(true)}
            style={{ cursor: 'pointer' }}
            title="Click to edit workflow name"
          >
            {documentName}
          </span>
        )}
      </div>

      {/* Right Controls */}
      <div className="app-bar-controls">
        {/* Language Selector */}
        <div className="app-bar-menu-container">
          <button 
            className="app-bar-button app-bar-language-button" 
            onClick={() => setShowLanguageMenu(!showLanguageMenu)}
            title="Language"
          >
            <Globe size={16} />
            <span className="app-bar-language-code">{currentLanguage}</span>
          </button>
          {showLanguageMenu && (
            <div className="app-bar-dropdown">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  className={`app-bar-dropdown-item ${currentLanguage === lang.code ? 'active' : ''}`}
                  onClick={() => {
                    setCurrentLanguage(lang.code);
                    setShowLanguageMenu(false);
                  }}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Layout Toggle */}
        <IconSwitch
          checked={isVerticalLayout}
          onChange={toggleLayout}
          icon={<TreeDeciduous size={16} />}
          IconChecked={<TreeDeciduous size={16} style={{ transform: 'rotate(90deg)' }} />}
          title={isVerticalLayout ? 'Horizontal Layout' : 'Vertical Layout'}
        />

        {/* Edit Mode Toggle */}
        <IconSwitch
          checked={isReadOnly}
          onChange={toggleReadOnly}
          icon={<PenLine size={16} />}
          IconChecked={<PenOff size={16} />}
          title={isReadOnly ? 'Enable Editing' : 'Disable Editing'}
        />

        {/* Theme Toggle */}
        <IconSwitch
          checked={isDarkMode}
          onChange={toggleTheme}
          icon={<Moon size={16} />}
          IconChecked={<Sun size={16} />}
          variant="secondary"
          title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
        />

        {/* More Menu */}
        <div className="app-bar-menu-container">
          <button 
            className="app-bar-button" 
            onClick={() => setShowMenu(!showMenu)}
            title="More options"
          >
            <MoreVertical size={16} />
          </button>
          {showMenu && (
            <div className="app-bar-dropdown app-bar-dropdown-right">
              <button
                className="app-bar-dropdown-item"
                onClick={() => { onExport(); setShowMenu(false); }}
              >
                <Download size={14} />
                <span>Export</span>
              </button>
              <button
                className="app-bar-dropdown-item"
                onClick={() => { onImport(); setShowMenu(false); }}
              >
                <Upload size={14} />
                <span>Import</span>
              </button>
              <button
                className="app-bar-dropdown-item"
                onClick={handleSaveAsImage}
              >
                <Image size={14} />
                <span>Save as Image</span>
              </button>
              <div className="app-bar-dropdown-separator" />
              <button
                className={`app-bar-dropdown-item ${isActive ? 'app-bar-dropdown-item-destructive' : ''}`}
                onClick={handleArchivePublish}
              >
                <ButtonIcon size={14} />
                <span>{buttonText}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
