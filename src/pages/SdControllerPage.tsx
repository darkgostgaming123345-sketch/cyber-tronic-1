import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Download, Edit3, FileCode, Search, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { useApp } from '../context/AppContext';
import type { SdCardFile } from '../types/cms';

export const SdControllerPage: React.FC = () => {
  const { sdFiles, saveSdFile, deleteSdFile, isAdmin, siteSettings } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedFile, setSelectedFile] = useState<SdCardFile | null>(null);
  const [localFiles, setLocalFiles] = useState<SdCardFile[]>([]);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = `SD Card Controller — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const combinedFiles = useMemo(() => {
    const map = new Map<string, SdCardFile>();
    [...sdFiles, ...localFiles].forEach((f) => map.set(f.id, f));
    return Array.from(map.values());
  }, [sdFiles, localFiles]);

  useEffect(() => {
    if (!selectedFile && combinedFiles.length > 0) {
      setSelectedFile(combinedFiles[0]);
    }
  }, [combinedFiles, selectedFile]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(combinedFiles.map((f) => f.category)))],
    [combinedFiles]
  );

  const filtered = useMemo(() => {
    return combinedFiles.filter((f) => {
      if (category !== 'All' && f.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          f.filename.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [combinedFiles, category, search]);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 110000) {
      setNotice('File exceeds 110 KB limit for browser preview & Firestore storage.');
      return;
    }
    const text = await file.text();
    const ext = file.name.endsWith('.cfg')
      ? '.cfg'
      : file.name.endsWith('.bin')
      ? '.bin'
      : file.name.endsWith('.json')
      ? '.json'
      : '.led';

    const newFile: SdCardFile = {
      id: `sd-${Date.now()}`,
      filename: file.name,
      category: 'Uploaded Configs',
      format: ext,
      matrixSize: 'Custom',
      description: `Uploaded from local disk (${file.size} bytes).`,
      content: text.slice(0, 110000),
      sizeBytes: file.size,
    };

    if (isAdmin) {
      await saveSdFile(newFile);
      setNotice(`Uploaded "${file.name}" to Firestore SD library.`);
    } else {
      setLocalFiles((prev) => [newFile, ...prev]);
      setNotice(`Loaded "${file.name}" into local session workspace.`);
    }
    setSelectedFile(newFile);
    e.target.value = '';
  };

  const handleRenameSubmit = async (file: SdCardFile) => {
    if (!renameText.trim()) return;
    const updated: SdCardFile = { ...file, filename: renameText.trim() };
    if (isAdmin && sdFiles.some((s) => s.id === file.id)) {
      await saveSdFile(updated);
    } else {
      setLocalFiles((prev) => prev.map((f) => (f.id === file.id ? updated : f)));
    }
    if (selectedFile?.id === file.id) setSelectedFile(updated);
    setRenamingId(null);
    setRenameText('');
  };

  const handleDelete = async (file: SdCardFile) => {
    if (isAdmin && sdFiles.some((s) => s.id === file.id)) {
      await deleteSdFile(file.id);
    } else {
      setLocalFiles((prev) => prev.filter((f) => f.id !== file.id));
    }
    if (selectedFile?.id === file.id) setSelectedFile(null);
  };

  const handleDownload = (file: SdCardFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicLayout>
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">SD Card Controller</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Inspect, organize, rename, and download offline <code className="font-mono">.led</code> and <code className="font-mono">.cfg</code> files for FAT32 SD controllers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/wifi-controller"
            className="px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
          >
            WiFi Controller
          </Link>
          <Link
            to="/sd-controller"
            className="px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
          >
            SD Card Controller
          </Link>
        </div>
      </section>

      {/* Hardware Write Notice */}
      <section className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container flex items-start gap-3">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Web browsers cannot write directly to physical SD card sectors without explicit hardware drivers. Manage and verify your sequence files here, then click <strong>Download</strong> and copy the file onto your FAT32-formatted SD card.
        </p>
      </section>

      {/* Toolbar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                category === cat
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="relative flex items-center w-64">
            <Search className="w-4 h-4 text-muted absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search .led or .cfg..."
              className="w-full pl-9 pr-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-xs"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Config File</span>
            <input
              type="file"
              accept=".led,.cfg,.bin,.json,.txt"
              onChange={handleUploadFile}
              className="hidden"
            />
          </label>
        </div>
      </section>

      {notice && <p className="text-xs font-medium text-success dark:text-accent">{notice}</p>}

      {/* File List + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-6 flex flex-col gap-3">
          {filtered.map((file) => {
            const isSelected = selectedFile?.id === file.id;
            const canModify = isAdmin || localFiles.some((lf) => lf.id === file.id);
            return (
              <div
                key={file.id}
                className={`p-4 rounded-md border transition-colors bg-light-surface-container-low dark:bg-dark-surface-container-low ${
                  isSelected
                    ? 'border-light-primary dark:border-accent'
                    : 'border-light-outline dark:border-dark-outline'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedFile(file)}
                    className="flex items-start gap-3 text-left min-w-0 flex-1"
                  >
                    <FileCode className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      {renamingId === file.id ? (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            className="px-2 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => handleRenameSubmit(file)}
                            className="px-2.5 py-1 rounded bg-accent text-on-accent text-xs font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <p className="font-mono text-sm font-semibold truncate">{file.filename}</p>
                      )}
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {file.category} · {file.matrixSize} · {file.sizeBytes} bytes
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownload(file)}
                      aria-label={`Download ${file.filename}`}
                      className="p-2 rounded-full border border-light-outline dark:border-dark-outline hover:border-accent"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {canModify && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(file.id);
                            setRenameText(file.filename);
                          }}
                          aria-label={`Rename ${file.filename}`}
                          className="p-2 rounded-full border border-light-outline dark:border-dark-outline"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(file)}
                          aria-label={`Delete ${file.filename}`}
                          className="p-2 rounded-full border border-light-outline dark:border-dark-outline text-error"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <section className="lg:col-span-6 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
          {selectedFile ? (
            <>
              <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <div>
                  <h2 className="font-mono text-base font-bold">{selectedFile.filename}</h2>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {selectedFile.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(selectedFile)}
                  className="px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold shrink-0"
                >
                  Download
                </button>
              </div>
              <pre className="p-4 rounded bg-[#111111] text-[#F7F7F3] font-mono text-xs overflow-x-auto max-h-[360px]">
                {selectedFile.content}
              </pre>
            </>
          ) : (
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select a configuration file from the left to inspect its contents.
            </p>
          )}
        </section>
      </div>
    </PublicLayout>
  );
};
