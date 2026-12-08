import React, { useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, FolderOpen, RotateCcw, Save, Trash2 } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useApp } from '../context/AppContext';
import type { CircleConfig } from '../types/cms';

export const CircleDividerPage: React.FC = () => {
  const { circleConfigs, saveCircleConfig, deleteCircleConfig, user, signIn, siteSettings } = useApp();

  const [parts, setParts] = useState(16);
  const [gapAngle, setGapAngle] = useState(72);
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
  const [startAngle, setStartAngle] = useState(90);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showAngles, setShowAngles] = useState(false);
  const [showCenter, setShowCenter] = useState(true);
  const [showBorder, setShowBorder] = useState(false);
  const [lineThickness, setLineThickness] = useState(1.5);
  const [lineColor, setLineColor] = useState('#111111');
  const [circleSize, setCircleSize] = useState(380);
  const [transparentBg, setTransparentBg] = useState(false);
  const [disabledSectors, setDisabledSectors] = useState<number[]>([]);
  const [customLabels, setCustomLabels] = useState<Record<string, string>>({});
  const [selectedSectorForLabel, setSelectedSectorForLabel] = useState<number | null>(null);

  const [configName, setConfigName] = useState('My Custom 3/4 Arc');
  const [saveMessage, setSaveMessage] = useState('');
  const [draggingHandle, setDraggingHandle] = useState<'start' | 'end' | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    document.title = `Circle Divider — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const step = useMemo(() => (360 - gapAngle) / parts, [gapAngle, parts]);
  const viewSize = 420;
  const cx = viewSize / 2;
  const cy = viewSize / 2;
  const radius = Math.min(185, Math.max(70, (circleSize / 420) * 175));

  const startOffset = startAngle + gapAngle / 2;
  const endAngleDeg = startOffset + parts * step;

  const toggleSector = (idx: number) => {
    setDisabledSectors((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
    setSelectedSectorForLabel(idx);
  };

  // Pointer drag for arc endpoints
  useEffect(() => {
    if (!draggingHandle) return;

    const handlePointerMove = (ev: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((ev.clientX - rect.left) / rect.width) * viewSize;
      const py = ((ev.clientY - rect.top) / rect.height) * viewSize;
      let deg = (Math.atan2(py - cy, px - cx) * 180) / Math.PI;
      if (deg < 0) deg += 360;

      if (draggingHandle === 'start') {
        const nextStart = Math.round((deg - gapAngle / 2 + 360) % 360);
        setStartAngle(nextStart);
      } else {
        const arcSpan = (deg - startOffset + 360) % 360;
        const nextGap = Math.round(Math.min(350, Math.max(0, 360 - arcSpan)));
        setGapAngle(nextGap);
      }
    };

    const handlePointerUp = () => setDraggingHandle(null);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggingHandle, gapAngle, startOffset, cx, cy]);

  const buildExportSvgString = () => {
    const bgRect = transparentBg
      ? ''
      : `<rect x="0" y="0" width="${viewSize}" height="${viewSize}" fill="#FFFFFF"/>`;
    const borderRect = showBorder
      ? `<rect x="10" y="10" width="${viewSize - 20}" height="${viewSize - 20}" fill="none" stroke="${lineColor}" stroke-width="${lineThickness}" rx="8"/>`
      : '';

    const sectorsMarkup = Array.from({ length: parts }).map((_, i) => {
      const a1 = ((startOffset + i * step) * Math.PI) / 180;
      const a2 = ((startOffset + (i + 1) * step) * Math.PI) / 180;
      const x1 = cx + radius * Math.cos(a1);
      const y1 = cy + radius * Math.sin(a1);
      const x2 = cx + radius * Math.cos(a2);
      const y2 = cy + radius * Math.sin(a2);
      const largeArc = step > 180 ? 1 : 0;
      const isDisabled = disabledSectors.includes(i);
      const fill = isDisabled ? '#EEEEEA' : transparentBg ? 'none' : '#FFFFFF';
      const opacity = isDisabled ? '0.4' : '1';
      const mid = (a1 + a2) / 2;
      const labelR = radius * 0.72;
      const lx = cx + labelR * Math.cos(mid);
      const ly = cy + labelR * Math.sin(mid);
      const defaultNum = direction === 'ltr' ? i + 1 : parts - i;
      const labelText = customLabels[String(i)] || String(defaultNum);

      let txt = '';
      if (showNumbers && !isDisabled) {
        txt += `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="monospace" font-size="12" fill="${lineColor}">${labelText}</text>`;
      }
      if (showAngles && !isDisabled) {
        const ar = radius * 0.45;
        txt += `<text x="${(cx + ar * Math.cos(mid)).toFixed(2)}" y="${(cy + ar * Math.sin(mid)).toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="monospace" font-size="9" fill="#555552">${step.toFixed(1)}°</text>`;
      }
      return `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${fill}" fill-opacity="${opacity}" stroke="${lineColor}" stroke-width="${lineThickness}"/>${txt}`;
    });

    const centerDot = showCenter
      ? `<circle cx="${cx}" cy="${cy}" r="5" fill="${lineColor}" stroke="#FFFFFF" stroke-width="2"/>`
      : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" width="1024" height="1024">${bgRect}${borderRect}${sectorsMarkup.join('')}${centerDot}</svg>`;
  };

  const handleDownloadSvg = () => {
    const svgStr = buildExportSvgString();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyber_tronic_circle_${parts}parts.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderCanvasDataUrl = (): Promise<string> => {
    return new Promise((resolve) => {
      const svgStr = buildExportSvgString();
      const img = new Image();
      const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 1200;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (!transparentBg) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = url;
    });
  };

  const handleDownloadPng = async () => {
    const dataUrl = await renderCanvasDataUrl();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `cyber_tronic_circle_${parts}parts.png`;
    a.click();
  };

  const handleDownloadPdf = async () => {
    const dataUrl = await renderCanvasDataUrl();
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.setFontSize(16);
    pdf.text('CYBER TRONIC — Circle Divider Template', 20, 20);
    pdf.setFontSize(10);
    pdf.text(
      `${parts} parts · ${step.toFixed(1)}° per sector · Gap ${gapAngle}° · Start ${startAngle}°`,
      20,
      28
    );
    pdf.addImage(dataUrl, 'PNG', 20, 36, 170, 170);
    pdf.setFontSize(9);
    pdf.text(`${siteSettings.brandingLine1} · ${siteSettings.brandingLine2}`, 20, 282);
    pdf.save(`cyber_tronic_circle_${parts}parts.pdf`);
  };

  const handleReset = () => {
    setParts(16);
    setGapAngle(72);
    setDirection('ltr');
    setStartAngle(90);
    setShowNumbers(true);
    setShowAngles(false);
    setShowCenter(true);
    setShowBorder(false);
    setLineThickness(1.5);
    setLineColor('#111111');
    setCircleSize(380);
    setTransparentBg(false);
    setDisabledSectors([]);
    setCustomLabels({});
    setSelectedSectorForLabel(null);
  };

  const handleSaveConfig = async () => {
    const id = `circle-${Date.now()}`;
    const cfg: CircleConfig = {
      id,
      userId: user?.uid || 'local',
      name: configName.trim() || `Circle ${parts} parts`,
      parts,
      gapAngle,
      direction,
      startAngle,
      showNumbers,
      showAngles,
      showCenter,
      showBorder,
      lineThickness,
      lineColor,
      circleSize,
      transparentBg,
      disabledSectors,
      customLabels,
      isPublicTemplate: false,
    };

    try {
      if (user) {
        await saveCircleConfig(cfg);
        setSaveMessage('Configuration saved to Firestore.');
      } else {
        const localKey = 'cybertronic_circle_saved_v1';
        const existing = JSON.parse(localStorage.getItem(localKey) || '[]') as CircleConfig[];
        localStorage.setItem(localKey, JSON.stringify([cfg, ...existing].slice(0, 20)));
        setSaveMessage('Saved locally (Sign in with Google for cloud sync).');
      }
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const loadConfig = (cfg: CircleConfig) => {
    setParts(cfg.parts);
    setGapAngle(cfg.gapAngle);
    setDirection(cfg.direction);
    setStartAngle(cfg.startAngle);
    setShowNumbers(cfg.showNumbers);
    setShowAngles(cfg.showAngles);
    setShowCenter(cfg.showCenter);
    setShowBorder(cfg.showBorder);
    setLineThickness(cfg.lineThickness);
    setLineColor(cfg.lineColor);
    setCircleSize(cfg.circleSize);
    setTransparentBg(cfg.transparentBg);
    setDisabledSectors(cfg.disabledSectors || []);
    setCustomLabels(cfg.customLabels || {});
  };

  const localSavedConfigs = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('cybertronic_circle_saved_v1') || '[]') as CircleConfig[];
    } catch {
      return [];
    }
  }, [saveMessage]);

  const allConfigs = useMemo(() => {
    const map = new Map<string, CircleConfig>();
    [...circleConfigs, ...localSavedConfigs].forEach((c) => map.set(c.id, c));
    return Array.from(map.values());
  }, [circleConfigs, localSavedConfigs]);

  const handle1Rad = (startOffset * Math.PI) / 180;
  const handle2Rad = (endAngleDeg * Math.PI) / 180;

  return (
    <PublicLayout>
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">Circle Divider</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Precision radial &amp; 3/4 arc template generator for LED spoke and matrix fabrication.
          </p>
        </div>
        <span className="px-4 py-1.5 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low font-mono text-xs tabular-nums self-start md:self-auto">
          {parts} parts drawn · {step.toFixed(1)}° each · gap {gapAngle}°
        </span>
      </section>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Panel */}
        <section className="lg:col-span-4 flex flex-col gap-4 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label htmlFor="parts-range" className="text-sm font-semibold">
                Number of parts to draw
              </label>
              <span className="font-mono text-xs tabular-nums">{parts}</span>
            </div>
            <input
              id="parts-range"
              type="range"
              min={2}
              max={64}
              value={parts}
              onChange={(e) => setParts(Number(e.target.value))}
              className="w-full accent-[#111111] dark:accent-[#B7F000]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label htmlFor="gap-range" className="text-sm font-semibold">
                Gap angle
              </label>
              <span className="font-mono text-xs tabular-nums">{gapAngle}°</span>
            </div>
            <input
              id="gap-range"
              type="range"
              min={0}
              max={300}
              value={gapAngle}
              onChange={(e) => setGapAngle(Number(e.target.value))}
              className="w-full accent-[#111111] dark:accent-[#B7F000]"
            />
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold">Number from</span>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as 'ltr' | 'rtl')}
              className="w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm py-2 px-3"
            >
              <option value="ltr">Left end → right end</option>
              <option value="rtl">Right end → left end</option>
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label htmlFor="start-range" className="text-sm font-semibold">
                Start angle
              </label>
              <span className="font-mono text-xs tabular-nums">{startAngle}°</span>
            </div>
            <input
              id="start-range"
              type="range"
              min={0}
              max={359}
              value={startAngle}
              onChange={(e) => setStartAngle(Number(e.target.value))}
              className="w-full accent-[#111111] dark:accent-[#B7F000]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Line thickness ({lineThickness}px)</span>
              <input
                type="range"
                min={0.5}
                max={6}
                step={0.5}
                value={lineThickness}
                onChange={(e) => setLineThickness(Number(e.target.value))}
                className="w-full accent-[#111111] dark:accent-[#B7F000]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Circle size ({circleSize}px)</span>
              <input
                type="range"
                min={180}
                max={420}
                step={10}
                value={circleSize}
                onChange={(e) => setCircleSize(Number(e.target.value))}
                className="w-full accent-[#111111] dark:accent-[#B7F000]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Line color</span>
            <input
              type="color"
              value={lineColor}
              onChange={(e) => setLineColor(e.target.value)}
              className="w-10 h-7 rounded border border-light-outline dark:border-dark-outline cursor-pointer"
            />
          </div>

          {/* Checkboxes */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} />
              <span>Numbers</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showAngles} onChange={(e) => setShowAngles(e.target.checked)} />
              <span>Angles</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showCenter} onChange={(e) => setShowCenter(e.target.checked)} />
              <span>Center dot</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showBorder} onChange={(e) => setShowBorder(e.target.checked)} />
              <span>Outer border</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer col-span-2">
              <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} />
              <span>Transparent background (PNG/SVG)</span>
            </label>
          </div>

          {/* Custom Sector Label Editor */}
          {selectedSectorForLabel !== null && (
            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Custom label for Sector #{selectedSectorForLabel + 1}</span>
                <button
                  type="button"
                  onClick={() => setSelectedSectorForLabel(null)}
                  className="text-light-on-surface-variant"
                >
                  Done
                </button>
              </div>
              <input
                type="text"
                value={customLabels[String(selectedSectorForLabel)] || ''}
                onChange={(e) =>
                  setCustomLabels((prev) => ({
                    ...prev,
                    [String(selectedSectorForLabel)]: e.target.value,
                  }))
                }
                placeholder={`Default: ${direction === 'ltr' ? selectedSectorForLabel + 1 : parts - selectedSectorForLabel}`}
                className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </div>
          )}

          {/* Export & Reset */}
          <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-accent text-on-accent hover:opacity-90 text-xs font-semibold transition-opacity"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download SVG</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full border border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-accent text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full border border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-accent text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </section>

        {/* Interactive SVG Canvas + Save/Load Configurations */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col items-center justify-center p-6 lg:p-10 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mb-4 text-center">
              Click any sector to disable/restore or edit its custom label. Drag the lime green endpoints to adjust start &amp; gap angles.
            </p>
            <div
              className="w-full max-w-[460px] aspect-square rounded-md border border-light-outline-variant p-3 flex items-center justify-center"
              style={{
                background: transparentBg
                  ? 'repeating-conic-gradient(#e5e5e0 0% 25%, #ffffff 0% 50%) 50% / 16px 16px'
                  : '#FFFFFF',
              }}
            >
              <svg
                ref={svgRef}
                viewBox={`0 0 ${viewSize} ${viewSize}`}
                className="w-full h-full select-none touch-none"
              >
                {showBorder && (
                  <rect
                    x="10"
                    y="10"
                    width={viewSize - 20}
                    height={viewSize - 20}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={lineThickness}
                    rx="8"
                  />
                )}

                {Array.from({ length: parts }).map((_, i) => {
                  const a1 = ((startOffset + i * step) * Math.PI) / 180;
                  const a2 = ((startOffset + (i + 1) * step) * Math.PI) / 180;
                  const x1 = cx + radius * Math.cos(a1);
                  const y1 = cy + radius * Math.sin(a1);
                  const x2 = cx + radius * Math.cos(a2);
                  const y2 = cy + radius * Math.sin(a2);
                  const largeArc = step > 180 ? 1 : 0;
                  const isDisabled = disabledSectors.includes(i);
                  const mid = (a1 + a2) / 2;
                  const labelR = radius * 0.72;
                  const lx = cx + labelR * Math.cos(mid);
                  const ly = cy + labelR * Math.sin(mid);
                  const defaultNum = direction === 'ltr' ? i + 1 : parts - i;
                  const labelText = customLabels[String(i)] || String(defaultNum);

                  return (
                    <g key={i} onClick={() => toggleSector(i)} className="cursor-pointer">
                      <path
                        d={`M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={isDisabled ? '#EEEEEA' : transparentBg ? 'transparent' : '#FFFFFF'}
                        fillOpacity={isDisabled ? 0.55 : 1}
                        stroke={lineColor}
                        strokeWidth={lineThickness}
                      />
                      {showNumbers && !isDisabled && (
                        <text
                          x={lx}
                          y={ly}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontFamily="Red Hat Mono, monospace"
                          fontSize="12"
                          fill={lineColor}
                        >
                          {labelText}
                        </text>
                      )}
                      {showAngles && !isDisabled && (
                        <text
                          x={cx + radius * 0.45 * Math.cos(mid)}
                          y={cy + radius * 0.45 * Math.sin(mid)}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontFamily="Red Hat Mono, monospace"
                          fontSize="9"
                          fill="#555552"
                        >
                          {step.toFixed(0)}°
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Draggable arc endpoint handles */}
                <circle
                  cx={cx + radius * Math.cos(handle1Rad)}
                  cy={cy + radius * Math.sin(handle1Rad)}
                  r={8}
                  fill="#B7F000"
                  stroke="#111111"
                  strokeWidth={2}
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle('start');
                  }}
                />
                <circle
                  cx={cx + radius * Math.cos(handle2Rad)}
                  cy={cy + radius * Math.sin(handle2Rad)}
                  r={8}
                  fill="#B7F000"
                  stroke="#111111"
                  strokeWidth={2}
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle('end');
                  }}
                />

                {showCenter && (
                  <circle cx={cx} cy={cy} r="5" fill={lineColor} stroke="#FFFFFF" strokeWidth="2" />
                )}
              </svg>
            </div>
          </div>

          {/* Save & Load Configurations */}
          <div className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-headline text-lg font-bold">Saved Configurations</h2>
              {!user && (
                <button
                  type="button"
                  onClick={() => signIn()}
                  className="text-xs font-semibold underline underline-offset-4 self-start"
                >
                  Sign in with Google to sync across devices
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                placeholder="Configuration name..."
                className="flex-1 px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
              />
              <button
                type="button"
                onClick={handleSaveConfig}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Configuration</span>
              </button>
            </div>
            {saveMessage && <p className="text-xs text-success dark:text-accent font-medium">{saveMessage}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allConfigs.map((cfg) => (
                <div
                  key={cfg.id}
                  className="p-3 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{cfg.name}</p>
                    <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {cfg.parts} parts · gap {cfg.gapAngle}° · start {cfg.startAngle}°
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadConfig(cfg)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold hover:border-accent"
                    >
                      <FolderOpen className="w-3 h-3" />
                      <span>Load</span>
                    </button>
                    {!cfg.isPublicTemplate && cfg.userId === user?.uid && (
                      <button
                        type="button"
                        onClick={() => deleteCircleConfig(cfg.id)}
                        aria-label="Delete saved configuration"
                        className="p-1.5 text-error"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
