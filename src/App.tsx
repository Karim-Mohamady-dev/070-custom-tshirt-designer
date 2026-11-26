import { useEffect, useRef, useState } from 'react'
import { Globe, Image as ImageIcon, TShirt, Trash, UploadSimple, X } from '@phosphor-icons/react'
import { dicts, getText, loadLang, saveLang, type Lang } from './i18n'

const SHIRT_COLORS = [
  { id: 'white', hex: '#f5f5f5', nameEn: 'White', nameAr: 'أبيض' },
  { id: 'black', hex: '#181818', nameEn: 'Black', nameAr: 'أسود' },
  { id: 'teal', hex: '#0f766e', nameEn: 'Teal', nameAr: 'أخضر مزرق' },
  { id: 'sand', hex: '#e8dcc8', nameEn: 'Sand', nameAr: 'رملي' },
  { id: 'navy', hex: '#1e3a5f', nameEn: 'Navy', nameAr: 'كحلي' },
  { id: 'red', hex: '#9b2c2c', nameEn: 'Brick red', nameAr: 'أحمر قرميدي' },
]
const GALLERY_PHOTOS = [
  { src: 'https://images.pexels.com/photos/9749119/pexels-photo-9749119.jpeg?cs=tinysrgb&dpr=1&w=500', altKey: 'gallery.alt1' },
  { src: 'https://images.pexels.com/photos/12989242/pexels-photo-12989242.jpeg?cs=tinysrgb&dpr=1&w=500', altKey: 'gallery.alt2' },
  { src: 'https://images.pexels.com/photos/9558716/pexels-photo-9558716.jpeg?cs=tinysrgb&dpr=1&w=500', altKey: 'gallery.alt3' },
  { src: 'https://images.pexels.com/photos/4784707/pexels-photo-4784707.jpeg?cs=tinysrgb&dpr=1&w=500', altKey: 'gallery.alt4' },
  { src: 'https://images.pexels.com/photos/13794572/pexels-photo-13794572.jpeg?cs=tinysrgb&dpr=1&w=500', altKey: 'gallery.alt5' },
  { src: 'https://images.pexels.com/photos/2325404/pexels-photo-2325404.jpeg?cs=tinysrgb&dpr=1&w=500', altKey: 'gallery.alt6' }
]
const SIZES = ['S', 'M', 'L', 'XL', '2XL']
const BASE_PRICE = 19.87
const PRINT_FEE = 4.13
const SAVE_KEY = '070-tshirt-saved'

type Saved = { id: string; color: string; scale: number; rotate: number; x: number; y: number; text: string; textColor: string; textSize: number; size: string; created: string }

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang('070-lang'))
  const dict = dicts[lang]
  const t = (k: string) => getText(dict, k)
  const [artwork, setArtwork] = useState<string | null>(null)
  const [artError, setArtError] = useState('')
  const [color, setColor] = useState('#f5f5f5')
  const [scale, setScale] = useState(1)
  const [rotate, setRotate] = useState(0)
  const [x, setX] = useState(0)
  const [y, setY] = useState(0)
  const [customText, setCustomText] = useState('')
  const [textColor, setTextColor] = useState('#181818')
  const [textSize, setTextSize] = useState(20)
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [saved, setSaved] = useState<Saved[]>(() => {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) ?? '[]') as Saved[] } catch { return [] }
  })
  const [saveMsg, setSaveMsg] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [orderDone, setOrderDone] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { saveLang('070-lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)) } catch { /* ignore */ } }, [saved])

  const unitPrice = BASE_PRICE + (artwork || customText.trim() ? PRINT_FEE : 0)
  const total = unitPrice * qty
  const darkShirt = color === '#181818' || color === '#1e3a5f' || color === '#0f766e' || color === '#9b2c2c'

  const onFile = (f: File | undefined) => {
    if (!f) return
    if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(f.type)) { setArtError(t('artwork.errorType')); return }
    if (f.size > 5 * 1024 * 1024) { setArtError(t('artwork.errorSize')); return }
    setArtError('')
    const r = new FileReader()
    r.onload = () => setArtwork(String(r.result))
    r.readAsDataURL(f)
  }

  const saveDesign = () => {
    const d: Saved = { id: String(Date.now()), color, scale, rotate, x, y, text: customText, textColor, textSize, size, created: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US') }
    setSaved(s => [d, ...s]); setSaveMsg(t('saved.saved'))
  }
  const loadDesign = (d: Saved) => {
    setColor(d.color); setScale(d.scale); setRotate(d.rotate); setX(d.x); setY(d.y)
    setCustomText(d.text); setTextColor(d.textColor); setTextSize(d.textSize); setSize(d.size)
    document.getElementById('designer')?.scrollIntoView({ behavior: 'smooth' })
  }
  const submitOrder = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: string[] = []
    if (!name.trim()) errs.push(t('order.nameRequired'))
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.push(t('order.emailRequired'))
    if (!size) errs.push(t('order.sizeRequired'))
    setErrors(errs)
    if (errs.length === 0) setOrderDone(true)
  }

  const shirtLabel = (c: { nameEn: string; nameAr: string }) => (lang === 'ar' ? c.nameAr : c.nameEn)

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <header className="sticky top-4 z-40 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3e3e3] bg-white/90 px-4 py-2 shadow-sm backdrop-blur">
        <a href="#" className="flex items-center gap-2 font-semibold"><TShirt size={22} className="text-[#0f766e]" /><span className="title-2">{t('brand')}</span></a>
        <nav className="flex gap-4" aria-label="Main">
          <a href="#designer" className="title-4 hover:underline">{t('nav.designer')}</a>
          <a href="#saved" className="title-4 hover:underline">{t('nav.saved')}</a>
          <a href="#order" className="title-4 hover:underline">{t('nav.order')}</a>
        </nav>
        <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="button-sm motion-hover flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-2 hover:bg-[#f5f5f5] active:scale-[0.98]"><Globe size={16} /> {t('lang')}</button>
      </header>

      <main id="main">
        <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
          <h1 className="heading-1 mx-auto max-w-[680px]">{t('hero.title')}</h1>
          <p className="body-3 mx-auto mt-4 max-w-[680px]">{t('hero.subtitle')}</p>
          <a href="#designer" className="button-md motion-hover mt-8 inline-block rounded-lg bg-[#0f766e] px-3 py-2 text-white hover:bg-[#0b5e57] active:scale-[0.98]">{t('hero.cta')}</a>
          <div className="mx-auto mt-16 grid max-w-3xl gap-4 sm:grid-cols-3">
            {[1, 2, 3].map(n => (
              <div key={n} className="rounded-2xl border border-[#e3e3e3] bg-white p-4 text-start">
                <p className="caption-4 text-[#0f766e]">{lang === 'ar' ? `الخطوة ${n}` : `Step ${n}`}</p>
                <p className="title-3 mt-2">{t(`steps.${n}`)}</p>
              </div>
            ))}
          </div>
          <img src="https://images.pexels.com/photos/8217483/pexels-photo-8217483.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" alt={lang === 'ar' ? 'شخص يرتدي تيشيرت أبيض' : 'Person wearing a white t-shirt'} loading="lazy" className="mx-auto mt-12 w-full max-w-3xl rounded-2xl object-cover" />
        </section>

        <section id="designer" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('nav.designer')}</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Preview */}
            <div className="rounded-2xl border border-[#e3e3e3] bg-[#f5f5f5] p-8">
              <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl bg-white p-4">
                <svg viewBox="0 0 300 300" className="w-full" role="img" aria-label="T-shirt mockup">
                  <path d="M100 40 L60 55 L30 110 L65 130 L80 115 L80 260 Q80 270 90 270 L210 270 Q220 270 220 260 L220 115 L235 130 L270 110 L240 55 L200 40 Q180 60 150 60 Q120 60 100 40 Z" fill={color} stroke="#181818" strokeOpacity="0.25" strokeWidth="2" />
                  <path d="M100 40 Q120 60 150 60 Q180 60 200 40" fill="none" stroke="#181818" strokeOpacity="0.25" strokeWidth="2" />
                </svg>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="motion-base flex max-w-[140px] flex-col items-center text-center transition-transform duration-500" style={{ transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})` }}>
                    {artwork && <img src={artwork} alt="Uploaded artwork preview" className="max-h-24 max-w-full object-contain" />}
                    {customText.trim() && <span className="mt-2 font-semibold break-words" style={{ color: textColor, fontSize: `${textSize}px`, lineHeight: '1.25' }}>{customText}</span>}
                    {!artwork && !customText.trim() && <span className="caption-2 flex items-center gap-2 text-[#6b6b6b]"><ImageIcon size={16} />{t('artwork.hint')}</span>}
                  </div>
                </div>
              </div>
              <p className="caption-2 mt-4 text-center text-[#6b6b6b]">{shirtLabel(SHIRT_COLORS.find(c => c.hex === color) ?? SHIRT_COLORS[0])} · {size || '—'} · ${unitPrice.toFixed(2)} {t('price.perShirt')}</p>
            </div>

            {/* Controls */}
            <div className="space-y-8">
              <section className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                <h3 className="title-2">{t('artwork.title')}</h3>
                <p className="caption-2 mt-2 text-[#6b6b6b]">{t('artwork.hint')}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={() => fileRef.current?.click()} className="button-sm motion-hover flex items-center gap-2 rounded-lg bg-[#0f766e] px-3 py-2 text-white hover:bg-[#0b5e57] active:scale-[0.98]"><UploadSimple size={16} /> {t('artwork.choose')}</button>
                  {artwork && <button onClick={() => setArtwork(null)} className="button-sm motion-hover flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-2 active:scale-[0.98]"><X size={16} /> {t('artwork.clear')}</button>}
                </div>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={e => onFile(e.target.files?.[0])} aria-label={t('artwork.choose')} />
                {artError && <p className="body-6 mt-4 text-red-700" role="alert">{artError}</p>}
                {artwork && <img src={artwork} alt="Uploaded artwork thumbnail" className="mt-4 h-24 w-24 rounded-lg border border-[#e3e3e3] object-contain" />}
              </section>

              <section className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                <h3 className="title-2">{t('design.title')}</h3>
                <div className="mt-4 space-y-4">
                  <label className="block"><span className="title-4">{t('design.scale')}: {scale.toFixed(1)}×</span>
                    <input type="range" min={0.5} max={2} step={0.1} value={scale} onChange={e => setScale(Number(e.target.value))} className="w-full accent-[#0f766e]" /></label>
                  <label className="block"><span className="title-4">{t('design.rotate')}: {rotate}°</span>
                    <input type="range" min={-45} max={45} step={1} value={rotate} onChange={e => setRotate(Number(e.target.value))} className="w-full accent-[#0f766e]" /></label>
                  <label className="block"><span className="title-4">{t('design.positionX')}: {x}px</span>
                    <input type="range" min={-60} max={60} step={1} value={x} onChange={e => setX(Number(e.target.value))} className="w-full accent-[#0f766e]" /></label>
                  <label className="block"><span className="title-4">{t('design.positionY')}: {y}px</span>
                    <input type="range" min={-60} max={60} step={1} value={y} onChange={e => setY(Number(e.target.value))} className="w-full accent-[#0f766e]" /></label>
                </div>
                <div className="mt-8">
                  <p className="title-4">{t('color')}</p>
                  <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={t('color')}>
                    {SHIRT_COLORS.map(c => (
                      <button key={c.id} onClick={() => setColor(c.hex)} aria-pressed={color === c.hex} aria-label={shirtLabel(c)} title={shirtLabel(c)} className={`h-8 w-8 rounded-full border-2 motion-hover active:scale-[0.98] ${color === c.hex ? 'border-[#0f766e] ring-2 ring-[#0f766e]/30' : 'border-[#e3e3e3]'}`} style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                </div>
                <div className="mt-8">
                  <h4 className="title-3">{t('customText.title')}</h4>
                  <input value={customText} onChange={e => setCustomText(e.target.value)} placeholder={t('customText.placeholder')} maxLength={40} className="mt-2 w-full rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" aria-label={t('customText.label')} />
                  <div className="mt-4 flex flex-wrap gap-4">
                    <label className="flex items-center gap-2"><span className="title-4">{t('customText.color')}</span><input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} aria-label={t('customText.color')} /></label>
                    <label className="flex items-center gap-2"><span className="title-4">{t('customText.size')}</span><input type="range" min={12} max={32} step={1} value={textSize} onChange={e => setTextSize(Number(e.target.value))} className="accent-[#0f766e]" aria-label={t('customText.size')} /><span className="caption-2">{textSize}px</span></label>
                  </div>
                </div>
              </section>

              <button onClick={saveDesign} className="button-md motion-hover w-full rounded-lg border border-[#0f766e] px-3 py-2 text-[#0f766e] hover:bg-[#f0fdfa] active:scale-[0.98]">{t('saved.save')}</button>
              {saveMsg && <p className="body-6 rounded-lg bg-green-50 p-4 text-green-800" role="status">{saveMsg}</p>}
            </div>
          </div>
        </section>

        <section id="gallery" className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="gallery-title">
          <h2 id="gallery-title" className="heading-3">{t('gallery.title')}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY_PHOTOS.map((g) => (
              <figure key={g.src} className="overflow-hidden rounded-2xl border border-[#e3e3e3] bg-white">
                <img src={g.src} alt={t(g.altKey)} loading="lazy" className="h-64 w-full object-cover" />
              </figure>
            ))}
          </div>
        </section>

        <section id="saved" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('saved.title')}</h2>
          {saved.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#e3e3e3] bg-white p-8 text-center"><TShirt size={32} className="mx-auto text-[#0f766e]" /><p className="title-2 mt-4">{t('saved.empty')}</p><p className="body-6 mt-2 text-[#6b6b6b]">{t('saved.emptyHint')}</p></div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map(d => (
                <article key={d.id} className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                  <span className="block h-24 rounded-lg" style={{ backgroundColor: d.color }} aria-hidden="true" />
                  <p className="body-5 mt-4">{d.text || (lang === 'ar' ? 'تصميم بدون نص' : 'Design without text')}</p>
                  <p className="caption-2 mt-2 text-[#6b6b6b]">{d.created} · {d.size || '—'}</p>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => loadDesign(d)} className="button-sm motion-hover flex-1 rounded-lg bg-[#0f766e] px-3 py-2 text-white active:scale-[0.98]">{t('saved.load')}</button>
                    <button onClick={() => setSaved(s => s.filter(x => x.id !== d.id))} className="button-sm motion-hover flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-2 active:scale-[0.98]"><Trash size={16} /> {t('saved.delete')}</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="order" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('order.title')}</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
              <dl className="space-y-2 body-5">
                <div className="flex justify-between"><dt>{t('price.base')}</dt><dd>${BASE_PRICE.toFixed(2)}</dd></div>
                <div className="flex justify-between"><dt>{t('price.artwork')}</dt><dd>${(artwork || customText.trim() ? PRINT_FEE : 0).toFixed(2)}</dd></div>
                <div className="flex justify-between"><dt>{t('order.qty')}</dt><dd>× {qty}</dd></div>
                <div className="flex justify-between border-t border-[#e3e3e3] pt-2 title-3"><dt>{t('price.total')}</dt><dd>${total.toFixed(2)}</dd></div>
              </dl>
              <p className="caption-2 mt-4 text-[#6b6b6b]">{darkShirt ? '' : ''}{t('order.demoNote')}</p>
            </div>
            {orderDone ? <p className="body-3 rounded-2xl bg-green-50 p-8 text-green-800" role="status">{t('order.success')}</p> : (
              <form onSubmit={submitOrder} className="space-y-4 rounded-2xl border border-[#e3e3e3] bg-white p-4" noValidate>
                {errors.length > 0 && <ul className="rounded-lg bg-red-50 p-4 text-red-700 body-6" role="alert">{errors.map(e => <li key={e}>{e}</li>)}</ul>}
                <input value={name} onChange={e => setName(e.target.value)} placeholder={t('order.name')} className="w-full rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={t('order.email')} className="w-full rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" />
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('order.size')}>
                  {SIZES.map(s => (
                    <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s} className={`button-sm motion-hover rounded-lg border px-3 py-2 active:scale-[0.98] ${size === s ? 'border-[#0f766e] bg-[#0f766e] text-white' : 'border-[#e3e3e3]'}`}>{s}</button>
                  ))}
                </div>
                <label className="flex items-center gap-4"><span className="title-4">{t('order.qty')}</span>
                  <input type="number" min={1} max={20} value={qty} onChange={e => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className="w-24 rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" /></label>
                <button type="submit" className="button-md motion-hover w-full rounded-lg bg-[#0f766e] px-3 py-2 text-white hover:bg-[#0b5e57] active:scale-[0.98]">{t('order.place')} · ${total.toFixed(2)}</button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3e3e3]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <p className="caption-2">{t('brand')}</p>
          <p className="caption-2 text-[#6b6b6b]">{t('footer.demo')}</p>
          <div className="flex gap-4"><a href="#" className="caption-2 hover:underline">{t('footer.privacy')}</a><a href="#" className="caption-2 hover:underline">{t('footer.terms')}</a></div>
        </div>
      </footer>
    </div>
  )
}
