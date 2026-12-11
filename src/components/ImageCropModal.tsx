'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Crop,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import styles from './ImageCropModal.module.css';

export type FitMode = 'cover' | 'contain';
export type BackdropMode = 'blur' | 'dark' | 'light';

interface ImageCropModalProps {
  /** File or image URL to crop/frame */
  source: File | string | null;
  /** Called with the cropped 1200x675 (16:9) File ready for upload */
  onConfirm: (croppedFile: File) => Promise<void> | void;
  /** Called when closing without saving */
  onClose: () => void;
}

const OUTPUT_WIDTH = 1200;
const OUTPUT_HEIGHT = 675; // Exact 16:9 standard blog cover ratio

/**
 * Interactive 16:9 (1200x675) Image Crop & Fit Studio modal for consistent blog cover framing.
 */
export default function ImageCropModal({
  source,
  onConfirm,
  onClose,
}: ImageCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    originOffsetX: 0,
    originOffsetY: 0,
  });

  const [imageLoaded, setImageLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [fitMode, setFitMode] = useState<FitMode>('cover');
  const [backdrop, setBackdrop] = useState<BackdropMode>('blur');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [flipX, setFlipX] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);

  const getEffectiveDimensions = useCallback(
    (img: HTMLImageElement) => {
      const rotated = rotation % 180 !== 0;
      return {
        w: rotated ? img.naturalHeight : img.naturalWidth,
        h: rotated ? img.naturalWidth : img.naturalHeight,
      };
    },
    [rotation]
  );

  const getBaseScale = useCallback(
    (img: HTMLImageElement) => {
      const { w, h } = getEffectiveDimensions(img);
      if (!w || !h) return 1;
      return fitMode === 'cover'
        ? Math.max(OUTPUT_WIDTH / w, OUTPUT_HEIGHT / h)
        : Math.min(OUTPUT_WIDTH / w, OUTPUT_HEIGHT / h);
    },
    [fitMode, getEffectiveDimensions]
  );

  const clampOffset = useCallback(
    (nextX: number, nextY: number, currentZoom: number) => {
      const img = imageRef.current;
      if (!img) return { x: nextX, y: nextY };
      const { w, h } = getEffectiveDimensions(img);
      const scale = getBaseScale(img) * currentZoom;
      const drawnW = w * scale;
      const drawnH = h * scale;

      if (fitMode === 'cover') {
        const maxX = Math.max(0, (drawnW - OUTPUT_WIDTH) / 2);
        const maxY = Math.max(0, (drawnH - OUTPUT_HEIGHT) / 2);
        return {
          x: Math.max(-maxX, Math.min(maxX, nextX)),
          y: Math.max(-maxY, Math.min(maxY, nextY)),
        };
      }

      const maxPanX = OUTPUT_WIDTH * 0.45;
      const maxPanY = OUTPUT_HEIGHT * 0.45;
      return {
        x: Math.max(-maxPanX, Math.min(maxPanX, nextX)),
        y: Math.max(-maxPanY, Math.min(maxPanY, nextY)),
      };
    },
    [fitMode, getBaseScale, getEffectiveDimensions]
  );

  // Load source image safely (supports File or URL)
  useEffect(() => {
    if (!source) return;
    let revokedUrl: string | null = null;
    let active = true;

    setImageLoaded(false);
    setLoadError(null);
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffset({ x: 0, y: 0 });

    const img = new Image();
    if (typeof source === 'string') {
      img.crossOrigin = 'anonymous';
      img.src = source;
    } else {
      revokedUrl = URL.createObjectURL(source);
      img.src = revokedUrl;
    }

    img.onload = () => {
      if (!active) return;
      imageRef.current = img;
      setImageLoaded(true);
    };

    img.onerror = () => {
      if (!active) return;
      setLoadError(
        'Could not load this image for cropping (external URLs must allow CORS, or upload the file from your computer).'
      );
    };

    return () => {
      active = false;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [source]);

  // Draw the canonical 1200x675 canvas whenever transform state updates
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);

    // 1. Draw backdrop
    if (backdrop === 'light') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
    } else {
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
    }

    const { w: effW, h: effH } = getEffectiveDimensions(img);

    // Blurred full-bleed backdrop for "Fit Whole Image" mode
    if (backdrop === 'blur') {
      const bgScale = Math.max(OUTPUT_WIDTH / effW, OUTPUT_HEIGHT / effH) * 1.1;
      ctx.save();
      ctx.translate(OUTPUT_WIDTH / 2, OUTPUT_HEIGHT / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipX ? -bgScale : bgScale, bgScale);
      ctx.filter = 'blur(26px) brightness(0.55)';
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
      ctx.filter = 'none';
    }

    // 2. Draw crisp foreground image at user's exact pan/zoom/rotation
    const scale = getBaseScale(img) * zoom;
    ctx.save();
    ctx.translate(OUTPUT_WIDTH / 2 + offset.x, OUTPUT_HEIGHT / 2 + offset.y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipX ? -scale : scale, scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
  }, [backdrop, flipX, getBaseScale, getEffectiveDimensions, imageLoaded, offset, rotation, zoom]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Re-clamp offset whenever fitMode, zoom, or rotation changes
  useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom));
  }, [fitMode, zoom, rotation, clampOffset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!imageLoaded) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originOffsetX: offset.x,
      originOffsetY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.dragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const scaleToCanvasX = OUTPUT_WIDTH / rect.width;
    const scaleToCanvasY = OUTPUT_HEIGHT / rect.height;
    const dx = (e.clientX - dragStateRef.current.startX) * scaleToCanvasX;
    const dy = (e.clientY - dragStateRef.current.startY) * scaleToCanvasY;

    setOffset(
      clampOffset(
        dragStateRef.current.originOffsetX + dx,
        dragStateRef.current.originOffsetY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current.dragging) {
      dragStateRef.current.dragging = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const minZoom = fitMode === 'contain' ? 0.75 : 1;
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((z) => Math.max(minZoom, Math.min(3, Number((z + delta).toFixed(2)))));
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffset({ x: 0, y: 0 });
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageLoaded) return;

    try {
      setSaving(true);
      renderCanvas();

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/webp', 0.9)
      );

      const finalBlob =
        blob ||
        (await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9)
        ));

      if (!finalBlob) {
        throw new Error('Failed to export cropped image from canvas.');
      }

      const baseName =
        typeof source === 'string'
          ? 'blog-cover-16x9'
          : (source?.name || 'blog-cover').replace(/\.[^/.]+$/, '');
      const ext = finalBlob.type === 'image/webp' ? 'webp' : 'jpg';
      const croppedFile = new File([finalBlob], `${baseName}-16x9.${ext}`, {
        type: finalBlob.type,
      });

      await onConfirm(croppedFile);
    } catch (err: any) {
      console.error('Crop export error:', err);
      setLoadError(err?.message || 'Failed to save cropped image.');
    } finally {
      setSaving(false);
    }
  };

  if (!source) return null;

  const minZoom = fitMode === 'contain' ? 0.75 : 1;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="16:9 Image Crop and Fit Studio">
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h2 className={styles.title}>
              <Crop size={18} style={{ color: 'var(--primary)' }} />
              <span>Blog Cover Studio — Standard 16:9 Fit</span>
            </h2>
            <p className={styles.subtitle}>
              Drag to reposition and zoom to frame cleanly. Saved at standard 1200 × 675 px for Homepage, Blog &amp; Article frames.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={styles.closeBtn}
            aria-label="Close crop modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.body}>
          {loadError ? (
            <div className={styles.errorBanner}>{loadError}</div>
          ) : (
            <div className={styles.stageWrap}>
              <canvas
                ref={canvasRef}
                width={OUTPUT_WIDTH}
                height={OUTPUT_HEIGHT}
                className={styles.canvas}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
              />
              {showGrid && <div className={styles.gridOverlay} />}
              <span className={styles.ratioBadge}>16:9 • 1200 × 675</span>
              <span className={styles.dragHint}>Drag to pan • Scroll to zoom</span>
            </div>
          )}

          <div className={styles.controlsGrid}>
            {/* Fit Mode */}
            <div className={styles.controlBlock}>
              <div className={styles.controlLabel}>
                <span>Fit Mode</span>
              </div>
              <div className={styles.segmented}>
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('cover');
                    if (zoom < 1) setZoom(1);
                  }}
                  className={`${styles.segBtn} ${fitMode === 'cover' ? styles.segBtnActive : ''}`}
                >
                  Fill Frame (Crop)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('contain');
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className={`${styles.segBtn} ${fitMode === 'contain' ? styles.segBtnActive : ''}`}
                >
                  Fit Whole Image
                </button>
              </div>
            </div>

            {/* Zoom Slider */}
            <div className={styles.controlBlock}>
              <div className={styles.controlLabel}>
                <span>Zoom</span>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <div className={styles.zoomRow}>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(minZoom, Number((z - 0.1).toFixed(2))))}
                  className={styles.toolBtn}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={14} />
                </button>
                <input
                  type="range"
                  min={minZoom}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className={styles.rangeInput}
                  aria-label="Zoom level"
                />
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                  className={styles.toolBtn}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={14} />
                </button>
              </div>
            </div>

            {/* Backdrop Fill (useful for Fit Whole Image) */}
            <div className={styles.controlBlock}>
              <div className={styles.controlLabel}>
                <span>Backdrop (When Fitted)</span>
              </div>
              <div className={styles.segmented}>
                <button
                  type="button"
                  onClick={() => setBackdrop('blur')}
                  className={`${styles.segBtn} ${backdrop === 'blur' ? styles.segBtnActive : ''}`}
                >
                  Blur
                </button>
                <button
                  type="button"
                  onClick={() => setBackdrop('dark')}
                  className={`${styles.segBtn} ${backdrop === 'dark' ? styles.segBtnActive : ''}`}
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setBackdrop('light')}
                  className={`${styles.segBtn} ${backdrop === 'light' ? styles.segBtnActive : ''}`}
                >
                  Light
                </button>
              </div>
            </div>

            {/* Transform Tools */}
            <div className={styles.controlBlock}>
              <div className={styles.controlLabel}>
                <span>Adjust &amp; Guides</span>
              </div>
              <div className={styles.iconBtnRow}>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 270) % 360)}
                  className={styles.toolBtn}
                  title="Rotate Left 90°"
                >
                  <RotateCcw size={13} /> -90°
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className={styles.toolBtn}
                  title="Rotate Right 90°"
                >
                  <RotateCw size={13} /> +90°
                </button>
                <button
                  type="button"
                  onClick={() => setFlipX((f) => !f)}
                  className={styles.toolBtn}
                  title="Flip Horizontal"
                >
                  <FlipHorizontal2 size={13} /> Flip
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrid((g) => !g)}
                  className={styles.toolBtn}
                >
                  Grid: {showGrid ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className={styles.toolBtn}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <span className={styles.footerNote}>
            Standard output: 1200 × 675 px (16:9) — fits all site frames uniformly.
          </span>
          <div className={styles.footerActions}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className={styles.saveBtn}
              disabled={!imageLoaded || !!loadError || saving}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Uploading 16:9 Image...</span>
                </>
              ) : (
                <>
                  <Check size={16} />
                  <span>Crop &amp; Use Image (16:9)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
