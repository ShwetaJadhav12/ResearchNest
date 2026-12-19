import { useEffect, useState } from 'react';
import { Check, RotateCcw, Palette, Type, ArrowUpRight, BookOpen } from 'lucide-react';
import { APPEARANCE_KEY, COLOR_THEMES, FONT_FAMILIES, FONT_SIZES, DEFAULT_APPEARANCE, applyAppearance, readAppearance, saveAppearance } from '../../lib/appearance';

export default function AppearanceSettings() {
  const [appearance, setAppearance] = useState(readAppearance);
  const [status, setStatus] = useState('Changes save automatically on this device.');
  useEffect(() => {
    const sync = (event) => {
      if (event.key === APPEARANCE_KEY || event.key === null) {
        const next = readAppearance();
        applyAppearance(next);
        setAppearance(next);
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  function update(next) {
    const updated = { ...appearance, ...next };
    setAppearance(updated);
    setStatus(saveAppearance(updated) ? 'Saved on this device. Your appearance is up to date.' : 'Applied for this session. Browser storage is unavailable.');
  }
  return (
    <section className="rn-appearance-card" aria-labelledby="appearance-title">
      <div className="rn-settings-section-heading">
        <div><span className="rn-section-kicker">MAKE YOURSELF AT HOME</span><h2 id="appearance-title">Your workspace, your style.</h2><p>Choose the colors and type that help you focus.</p></div>
        <Palette size={22} className="shrink-0 text-primary" aria-hidden="true" />
      </div>
      <fieldset className="rn-control-section">
        <legend>Accent color</legend>
        <p className="rn-control-description">A consistent palette for buttons, highlights, and navigation.</p>
        <div className="rn-color-grid">
          {COLOR_THEMES.map(theme => <button type="button" key={theme.id} aria-pressed={appearance.color === theme.id} onClick={() => update({ color: theme.id })} className="rn-color-option"><span className="rn-color-swatch" style={{ background: theme.swatch }}>{appearance.color === theme.id && <Check size={19} />}</span><span>{theme.name}</span></button>)}
        </div>
      </fieldset>
      <fieldset className="rn-control-section">
        <legend>Font family</legend>
        <p className="rn-control-description">Find a comfortable voice for your entire workspace.</p>
        <div className="rn-font-grid">
          {FONT_FAMILIES.map(font => <button type="button" key={font.id} onClick={() => update({ font: font.id })} aria-pressed={appearance.font === font.id} className="rn-font-option"><span className="rn-font-sample" style={{ fontFamily: font.value }}>Aa<span>{appearance.font === font.id && <Check size={16} />}</span></span><strong>{font.name}</strong><span className="rn-control-description">{font.description}</span></button>)}
        </div>
      </fieldset>
      <fieldset className="rn-control-section">
        <legend>Text size</legend>
        <p className="rn-control-description">Scales text and spacing throughout the website.</p>
        <div className="rn-size-options">{FONT_SIZES.map(size => <button type="button" key={size.id} aria-pressed={appearance.size === size.id} onClick={() => update({ size: size.id })}><Type size={16} /><span>{size.name}</span>{appearance.size === size.id && <Check size={14} />}</button>)}</div>
      </fieldset>
      <div className="rn-style-preview" aria-label="Live appearance preview">
        <div className="flex items-center justify-between gap-3"><span className="rn-section-kicker">LIVE PREVIEW</span><BookOpen size={18} className="text-primary" /></div>
        <h3>A clearer path to your next discovery.</h3>
        <p>Bring your ideas together, explore new perspectives, and make meaningful connections in your research.</p>
        <span className="rn-preview-action">Your next chapter<ArrowUpRight size={16} /></span>
      </div>
      <div className="rn-appearance-footer"><p role="status" aria-live="polite"><Check size={15} className="shrink-0 text-primary" />{status}</p><button type="button" onClick={() => update(DEFAULT_APPEARANCE)}><RotateCcw size={14} />Reset to defaults</button></div>
    </section>
  );
}
