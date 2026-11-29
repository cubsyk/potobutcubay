/**
 * ============================================================================
 * FILE: frames-engine.js  (V3 - REAL PHOTOBOOTH / PHOTOSTUDIO)
 * Mesin gambar frame full codingan (HTML5 Canvas)
 *
 * Rombakan V3: bukan lagi "kolase bermotif", tapi cetakan photobooth / studio
 * foto sungguhan. Tiap frame adalah satu produk cetak dengan karakter sendiri:
 *   Classic Photobooth, Photomaton B&W, Studio Sepia, Noir Gold, 35mm Film,
 *   Polaroid Instant, Pas Foto Studio, Cover Majalah, Koran Bekasi,
 *   Retro Diner, Life4Cuts Pastel, Pink Coquette, Y2K Chrome, Hollywood Marquee, Toy Cowboy.
 *
 * WATERMARK "CUBAY Studios" tidak lagi cuma kotak di bawah. Ada 5 lapis:
 *   1) Pola diagonal berulang tipis di seluruh kertas (di luar foto)
 *   2) Teks vertikal berulang di rel kiri & kanan strip (seperti cetakan lab)
 *   3) Imprint kecil di pojok tiap foto (seperti cap kamera)
 *   4) Brand di header khusus tema (kepala koran, masthead majalah, neon, dll)
 *   5) Lockup footer sesuai tema: segel timbul, tanda tangan, foil emas, neon,
 *      cap film, barcode, penggaris, pita. TANPA kotak plakat.
 *
 * API TETAP SAMA dengan V2 (HTML tidak perlu diubah):
 *   FrameEngine.paintBackground(ctx, frame, W, H, customOpts)
 *   FrameEngine.decorateSlot(ctx, frame, x, y, w, h, slotIndex)
 *   FrameEngine.decorateHeaderAndFooter(ctx, frame, ox, unitW, unitH, padX, headerH, footerH)
 *   FrameEngine.drawRoundedRect(ctx, x, y, w, h, r)   // r === 10 = jendela foto
 *   FrameEngine.getFooterBox(ox, unitW, unitH, padX, footerH, frame)
 *
 * customOpts (opsional): { brand, hasCaption, title, showTitle }
 *   showTitle:false -> judul header (SMILE!, dll) tidak digambar.
 * ID frame lama yang dihapus tetap aman: getFrameById() memetakan ke frame baru.
 *
 * Font yang dipakai (opsional, ada fallback): Plus Jakarta Sans, Playfair Display,
 * Space Mono, Caveat (tulisan tangan).
 * ============================================================================
 */

const BRAND_NAME = 'CUBAY Studios';

const FONT_FAMILIES = {
    display: '"Plus Jakarta Sans", system-ui, sans-serif',
    serif: '"Playfair Display", Georgia, serif',
    mono: '"Space Mono", ui-monospace, monospace',
    script: '"Caveat", "Segoe Script", "Brush Script MT", cursive'
};

const CODED_FRAMES = [
    {
        id: 'minimal-white', name: 'Classic Photobooth', category: 'editorial',
        desc: 'Strip kertas putih mesin photobooth mall, garis cetak ganda',
        previewBg: 'bg-white border-stone-300 text-stone-800', badge: 'Rame',
        bg: '#FFFFFF', text: '#18181D', subtext: '#64748B', slotBg: '#F1F5F9', border: '#E2E8F0',
        type: 'solid', edge: '#18181D', title: 'SMILE!', brand: 'PHOTOBOOTH', tagline: 'SAY CHEESE',
        font: 'display', slotRadius: 3, shadow: 0.25, head: 'booth', bind: 'double', mark: 'imprint'
    },
    {
        id: 'classic-bw', name: 'Photomaton B&W', category: 'editorial',
        desc: 'Cetakan hitam-putih klasik + segel timbul, foto otomatis monokrom',
        previewBg: 'bg-neutral-100 border-neutral-900 text-neutral-950', badge: 'Klasik',
        bg: '#F4F4F1', text: '#0A0A0A', subtext: '#525252', slotBg: '#E5E5E5', border: '#0A0A0A',
        type: 'solid', edge: '#0A0A0A', title: '★ PHOTO BOOTH ★', brand: 'PHOTO BOOTH', tagline: 'ONLY 4 POSES',
        font: 'display', slotRadius: 2, shadow: 0.3, tone: 'bw', head: 'booth', bind: 'double', mark: 'seal'
    },
    {
        id: 'vintage-sepia', name: 'Studio Foto Sepia', category: 'editorial',
        desc: 'Foto studio jadul: sudut album, kertas menguning, tanda tangan studio',
        previewBg: 'bg-amber-200 border-amber-900 text-amber-950', badge: 'Jadul',
        bg: '#E8D6B3', text: '#4A2F1B', subtext: '#7A5A3C', slotBg: '#D9C29A', border: '#4A2F1B',
        type: 'sepia', edge: '#4A2F1B', title: 'STUDIO FOTO', brand: 'FOTO KENANGAN', tagline: 'SEJAK 1985',
        font: 'serif', slotRadius: 2, shadow: 0.35, tone: 'sepia', mat: '#FFF8E7', corners: true,
        head: 'booth', bind: 'double', mark: 'script'
    },
    {
        id: 'matte-black', name: 'Noir Gold Studio', category: 'editorial',
        desc: 'Studio eksklusif: hitam pekat, garis foil emas, cap emas timbul',
        previewBg: 'bg-zinc-900 border-yellow-600 text-yellow-300', badge: 'Mewah',
        bg: '#141417', text: '#F8FAFC', subtext: '#C9A646', slotBg: '#232329', border: '#2E2E36',
        type: 'noir', edge: '#D4AF37', title: 'NOIR STUDIO', brand: 'NOIR GOLD', tagline: 'PORTRAIT',
        font: 'serif', slotRadius: 2, shadow: 0.7, mat: false, dark: true, head: 'booth', bind: 'gold', mark: 'foil'
    },
    {
        id: 'film35', name: '35mm Film Roll', category: 'editorial',
        desc: 'Rol film analog: sprocket, kode tepi film, stempel tanggal oranye',
        previewBg: 'bg-neutral-950 border-amber-500/60 text-amber-400', badge: 'Andalan',
        bg: '#111111', text: '#FBBF24', subtext: '#D97706', slotBg: '#1F1F23', border: '#333333',
        type: 'film35', edge: '#F59E0B', title: 'SAFETY FILM 400TX', brand: 'PHOTOBOOTH 35MM', tagline: 'KODAK PORTRA',
        font: 'mono', slotRadius: 2, shadow: 0.0, dateStyle: 'stamp', mat: false, dark: true,
        head: 'film', bind: 'sprocket', mark: 'film'
    },
    {
        id: 'polaroid', name: 'Polaroid Instant', category: 'aesthetic',
        desc: 'Tiap foto jadi kartu polaroid putih + tulisan tangan di bawahnya',
        previewBg: 'bg-stone-200 border-stone-400 text-stone-800', badge: 'Baru',
        bg: '#E6DFD2', text: '#2B2118', subtext: '#6B5B4A', slotBg: '#F5F1E8', border: '#B8AB98',
        type: 'table', edge: '#B8AB98', title: 'INSTANT', brand: 'INSTANT BOOTH', tagline: 'SHAKE IT',
        font: 'script', slotRadius: 2, shadow: 0, mat: false, head: 'none', bind: 'none', mark: 'script'
    },
    {
        id: 'passport', name: 'Pas Foto Studio', category: 'editorial',
        desc: 'Lembar cetak pas foto: tanda potong, penggaris, pola pengaman biru',
        previewBg: 'bg-sky-50 border-blue-600 text-blue-900', badge: 'Baru',
        bg: '#FFFFFF', text: '#0B2A6F', subtext: '#1D4ED8', slotBg: '#EFF6FF', border: '#1D4ED8',
        type: 'passport', edge: '#1D4ED8', title: 'PAS FOTO STUDIO', brand: 'PAS FOTO', tagline: '3x4 CM',
        font: 'mono', slotRadius: 0, shadow: 0.12, mat: false, head: 'sheet', bind: 'crop', mark: 'ruler'
    },
    {
        id: 'magazine', name: 'Cover Majalah', category: 'editorial',
        desc: 'Foto jadi sampul majalah: masthead besar, nomor edisi, barcode',
        previewBg: 'bg-[#F6F1E7] border-red-700 text-neutral-900', badge: 'Baru',
        bg: '#F6F1E7', text: '#111111', subtext: '#B91C1C', slotBg: '#E7E0D0', border: '#111111',
        type: 'magazine', edge: '#B91C1C', title: 'CUBAY', brand: 'CUBAY MAG', tagline: 'EDISI FOTO',
        font: 'serif', slotRadius: 0, shadow: 0.3, mat: false, head: 'cover', bind: 'double', mark: 'barcode'
    },
    {
        id: 'newspaper', name: 'Koran Bekasi', category: 'editorial',
        desc: 'Kepala koran "KABAR BEKASI HARI INI", foto hitam-putih bercredit',
        previewBg: 'bg-[#F4F1EA] border-stone-800 text-stone-900', badge: 'Viral',
        bg: '#F4F1EA', text: '#1C1917', subtext: '#57534E', slotBg: '#E7E2D5', border: '#1C1917',
        type: 'newspaper', edge: '#1C1917', title: 'KABAR BEKASI HARI INI', brand: 'FOTO KILAT', tagline: 'EDISI KHUSUS',
        font: 'serif', slotRadius: 0, shadow: 0.25, tone: 'bw', head: 'masthead', bind: 'double',
        mark: 'imprint', credit: 'FOTO: '
    },
    {
        id: 'retro-diner', name: 'Retro Diner Booth', category: 'pattern',
        desc: 'Booth kedai jadul: pita catur merah-tosca, plang neon',
        previewBg: 'bg-red-50 border-teal-600 text-red-700', badge: 'Retro',
        bg: '#FFF4DC', text: '#B91C1C', subtext: '#0F766E', slotBg: '#FDE7B5', border: '#0F766E',
        type: 'retro', edge: '#0F766E', title: 'DINER BOOTH', brand: 'RETRO BOOTH', tagline: 'OPEN 24 HRS',
        font: 'display', slotRadius: 6, shadow: 0.3, head: 'neon', bind: 'double', mark: 'neon'
    },
    {
        id: 'life4cuts', name: 'Life4Cuts Pastel', category: 'aesthetic',
        desc: 'Gaya photobooth Korea: kertas pastel, jahitan putus-putus, stiker doodle',
        previewBg: 'bg-pink-100 border-pink-300 text-pink-900', badge: 'Hits',
        bg: '#FFE9F1', text: '#7A1F4B', subtext: '#C2417A', slotBg: '#FFD3E4', border: '#F472B6',
        type: 'life4cuts', edge: '#F472B6', title: 'four cuts', brand: 'FOUR CUTS', tagline: 'MAKE MEMORIES',
        font: 'script', slotRadius: 14, shadow: 0.2, head: 'script', bind: 'stitch', mark: 'script'
    },
    {
        id: 'coquette', name: 'Pink Coquette', category: 'aesthetic',
        desc: 'Pink lembut, polkadot, jahitan pita, pita di tiap foto',
        previewBg: 'bg-rose-100 border-rose-300 text-rose-900', badge: 'Gemes',
        bg: '#FFE4E6', text: '#881337', subtext: '#BE123C', slotBg: '#FECDD3', border: '#FB7185',
        type: 'coquette', edge: '#FB7185', title: 'FOR YOU', brand: 'COQUETTE BOOTH', tagline: 'SO PRETTY',
        font: 'serif', slotRadius: 12, shadow: 0.18, head: 'booth', bind: 'stitch', mark: 'ribbon'
    },
    {
        id: 'y2k-cyber', name: 'Y2K Chrome Booth', category: 'pattern',
        desc: 'Silver metalik 2000-an, bingkai chrome, label neon biru',
        previewBg: 'bg-gradient-to-br from-slate-200 via-zinc-300 to-slate-400 border-slate-500 text-slate-900', badge: 'Y2K',
        bg: '#CBD5E1', text: '#0F172A', subtext: '#334155', slotBg: '#E2E8F0', border: '#475569',
        type: 'y2k', edge: '#2563EB', title: 'Y2K ★ CYBER', brand: 'CYBER BOOTH', tagline: 'LOADING MEMORIES',
        font: 'mono', slotRadius: 4, shadow: 0.35, head: 'neon', bind: 'double', mark: 'neon'
    },
    {
        id: 'marquee', name: 'Hollywood Marquee', category: 'pattern',
        desc: 'Tirai beludru merah, lampu bohlam menyala, tulisan neon emas',
        previewBg: 'bg-red-950 border-yellow-500 text-yellow-300', badge: 'Glam',
        bg: '#3B0A1A', text: '#FDE68A', subtext: '#F5C451', slotBg: '#4A0D20', border: '#F5C451',
        type: 'marquee', edge: '#F5C451', title: 'PHOTO STAR', brand: 'STAR BOOTH', tagline: 'NOW SHOWING',
        font: 'display', slotRadius: 3, shadow: 0.6, mat: false, dark: true, head: 'neon', bind: 'bulbs', mark: 'foil'
    },
    {
        id: 'toybox', name: 'Toy Cowboy', category: 'pattern',
        desc: 'Kotak kuning, motif sapi, bintang sheriff & jendela bulat',
        previewBg: 'bg-gradient-to-b from-red-500 via-yellow-300 to-blue-700 border-blue-500 text-white', badge: 'Baru',
        bg: '#FBBF24', text: '#1E3A8A', subtext: '#1E40AF', slotBg: '#BAE6FD', border: '#1E3A8A',
        type: 'toybox', edge: '#1E3A8A', title: 'HOWDY!', brand: 'TOY COWBOY BOOTH', tagline: 'YEEHAW',
        font: 'display', slotRadius: 40, shadow: 0.3, mat: false, busy: true, head: 'booth', bind: 'double', mark: 'ribbon'
    },
    {
        id: 'custom', name: 'Warna Kustom', category: 'aesthetic',
        desc: 'Racik sendiri warna solid atau gradasi bebas',
        previewBg: 'bg-gradient-to-r from-rose-500 to-amber-400 border-rose-300 text-white', badge: 'Bebas',
        bg: '#F43F5E', text: '#FFFFFF', subtext: '#FFE4E6', slotBg: 'rgba(255,255,255,0.25)', border: '#FFFFFF',
        type: 'custom', edge: '#FFFFFF', title: 'SMILE!', brand: 'PHOTOBOOTH', tagline: 'SAY CHEESE',
        font: 'display', slotRadius: 6, shadow: 0.3, head: 'booth', bind: 'double', mark: 'imprint'
    }
];

// ID frame lama (V1/V2) -> frame pengganti terdekat
const LEGACY_IDS = {
    'lavender': 'life4cuts', 'matcha': 'life4cuts', 'checkerboard': 'retro-diner', 'galaxy': 'marquee',
    'cow-print': 'retro-diner', 'leopard': 'marquee', 'holo': 'y2k-cyber', 'floral': 'coquette'
};

/**
 * Mesin Utama Rendering Frame Photobooth
 */
const FrameEngine = {
    _slotR: 4,
    _W: 0,
    _opts: {},
    _grain: null,

    getAllFrames() { return CODED_FRAMES; },

    getFrameById(id) {
        return CODED_FRAMES.find(f => f.id === id)
            || CODED_FRAMES.find(f => f.id === LEGACY_IDS[id])
            || CODED_FRAMES[0];
    },

    createSeededRandom(seed = 1337) {
        let s = seed;
        return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    },

    // ---------- Path helpers ----------
    _rr(ctx, x, y, w, h, r) {
        r = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    },
    _path(ctx, x, y, w, h, r) { ctx.beginPath(); this._rr(ctx, x, y, w, h, r); },
    _slotPath(ctx, x, y, w, h, dr = 0) { this._path(ctx, x, y, w, h, Math.max(0, this._slotR + dr)); },

    // r === 10 adalah "kode" jendela foto dari HTML -> diganti radius frame aktif
    drawRoundedRect(ctx, x, y, w, h, r) {
        if (r === 10) r = this._slotR;
        ctx.beginPath();
        this._rr(ctx, x, y, w, h, r);
    },

    // ---------- Helper teks ----------
    _font(kind, size, weight = 800) {
        return `${weight} ${Math.round(size)}px ${FONT_FAMILIES[kind] || FONT_FAMILIES.display}`;
    },
    _ls(ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`; },
    _fit(ctx, text, kind, size, maxW, weight = 800, minSize = 9) {
        let s = size;
        ctx.font = this._font(kind, s, weight);
        let tw = ctx.measureText(text).width;
        while (tw > maxW && s > minSize) {
            s -= 1;
            ctx.font = this._font(kind, s, weight);
            tw = ctx.measureText(text).width;
        }
        return tw;
    },
    _brand() { return (this._opts && this._opts.brand) || BRAND_NAME; },
    _dateText(style) {
        const d = new Date(), p = n => String(n).padStart(2, '0');
        if (style === 'stamp') return `'${p(d.getFullYear() % 100)} ${p(d.getMonth() + 1)} ${p(d.getDate())}`;
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    },
    _serial() { // stabil per hari, supaya tidak berkedip saat dirender ulang
        const d = new Date();
        return 'N\u00BA ' + String((d.getFullYear() % 100) * 10000 + (d.getMonth() + 1) * 100 + d.getDate()).padStart(6, '0');
    },

    _getGrain(ctx) {
        if (this._grain) return this._grain;
        if (typeof document === 'undefined') return null;
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        const img = g.createImageData(128, 128);
        const r = this.createSeededRandom(99);
        for (let i = 0; i < img.data.length; i += 4) {
            const v = r() > 0.5 ? 255 : 0;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = Math.floor(r() * 20);
        }
        g.putImageData(img, 0, 0);
        this._grain = ctx.createPattern(c, 'repeat');
        return this._grain;
    },

    // ---------- Ornamen ----------
    _star(ctx, cx, cy, R, fill, stroke) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const r = i % 2 ? R * 0.45 : R, a = -Math.PI / 2 + i * Math.PI / 5;
            ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
    },
    drawStar(ctx, cx, cy, R) { this._star(ctx, cx, cy, R, '#FBBF24', '#D97706'); },

    drawHeart(ctx, cx, cy, s, color) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(-s * 1.2, 0, -s * 0.6, -s * 0.9, 0, -s * 0.35);
        ctx.bezierCurveTo(s * 0.6, -s * 0.9, s * 1.2, 0, 0, s * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    },

    drawSparkle(ctx, cx, cy, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.quadraticCurveTo(cx, cy, cx + r, cy);
        ctx.quadraticCurveTo(cx, cy, cx, cy + r);
        ctx.quadraticCurveTo(cx, cy, cx - r, cy);
        ctx.quadraticCurveTo(cx, cy, cx, cy - r);
        ctx.closePath();
        ctx.fill();
    },

    drawBow(ctx, cx, cy, s, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - s, cy - s * 0.6); ctx.lineTo(cx - s, cy + s * 0.6); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + s, cy - s * 0.6); ctx.lineTo(cx + s, cy + s * 0.6); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, s * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    // Teks melengkung di sepanjang lingkaran (dipakai segel). Titik pusat = (0,0).
    _arcText(ctx, text, r, bottom) {
        const ch = [...text], ws = ch.map(c => ctx.measureText(c).width + r * 0.07);
        let s = -ws.reduce((a, b) => a + b, 0) / 2;
        ch.forEach((c, k) => {
            const m = s + ws[k] / 2;
            ctx.save();
            if (bottom) { ctx.rotate(-m / r); ctx.translate(0, r); } else { ctx.rotate(m / r); ctx.translate(0, -r); }
            ctx.fillText(c, 0, 0);
            ctx.restore();
            s += ws[k];
        });
    },

    // Segel/cap bulat "CUBAY STUDIOS • ORIGINAL PRINT"
    _seal(ctx, cx, cy, R, color, alpha, rot) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot || 0);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color; ctx.fillStyle = color;
        ctx.lineWidth = Math.max(1.5, R * 0.045);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, R * 0.9, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, R * 0.55, 0, Math.PI * 2); ctx.stroke();
        ctx.font = this._font('mono', R * 0.16, 700);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this._ls(ctx, 0);
        this._arcText(ctx, this._brand().toUpperCase(), R * 0.73, false);
        this._arcText(ctx, 'ORIGINAL PRINT', R * 0.73, true);
        this._star(ctx, 0, 0, R * 0.3, color);
        ctx.restore();
    },

    // Watermark #1: pola diagonal berulang di seluruh kertas (tertutup foto, tampil di margin)
    _tileMark(ctx, f, W, H) {
        const dark = !!f.dark, d = Math.hypot(W, H), t = this._brand().toUpperCase() + '  \u2726';
        ctx.save();
        ctx.globalAlpha = dark ? 0.07 : 0.055;
        ctx.fillStyle = dark ? '#FFFFFF' : '#000000';
        ctx.font = this._font('mono', 13, 700);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this._ls(ctx, 3);
        ctx.translate(W / 2, H / 2);
        ctx.rotate(-Math.PI / 7);
        for (let y = -d / 2, r = 0; y < d / 2; y += 64, r++)
            for (let x = -d / 2 + (r % 2 ? 110 : 0); x < d / 2; x += 220) ctx.fillText(t, x, y);
        this._ls(ctx, 0);
        ctx.restore();
    },

    // ======================================================================
    // 1. LATAR BELAKANG (kertas / tirai / meja)
    // ======================================================================
    // Latar Toy Cowboy: pita kotak kuning, motif sapi, garis sheriff, biru
    paintToybox(ctx, W, H) {
        const rand = this.createSeededRandom(77), BAND = 150;
        const KINDS = ['plaid', 'cow', 'stripe', 'blue', 'plaid', 'stripe'];
        for (let y = 0, n = 0; y < H; y += BAND, n++) {
            const kind = KINDS[n % KINDS.length], h = Math.min(BAND, H - y);
            ctx.save();
            ctx.beginPath(); ctx.rect(0, y, W, h); ctx.clip();
            if (kind === 'plaid') {
                ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, y, W, h);
                ctx.fillStyle = '#FACC15';
                for (let gy = y; gy < y + h; gy += 30)
                    for (let gx = 0; gx < W; gx += 30) ctx.fillRect(gx + 2, gy + 2, 26, 26);
            } else if (kind === 'cow') {
                ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, y, W, h);
                ctx.fillStyle = '#111111';
                for (let i = 0; i < W / 55 + 1; i++) {
                    ctx.beginPath();
                    ctx.ellipse(i * 60 + rand() * 20, y + 20 + rand() * (h - 40), 22 + rand() * 18, 16 + rand() * 12, rand() * 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (kind === 'stripe') {
                ctx.fillStyle = '#B91C1C'; ctx.fillRect(0, y, W, h);
                ctx.fillStyle = '#7C3F1D'; ctx.fillRect(0, y + h * 0.18, W, h * 0.22);
                ctx.fillStyle = '#F59E0B'; ctx.fillRect(0, y + h * 0.42, W, 5);
                if (n % 2 === 0) this.drawStar(ctx, W - 22, y + h * 0.5, 46);
            } else {
                ctx.fillStyle = '#1D3A9A'; ctx.fillRect(0, y, W, h);
            }
            ctx.restore();
        }
    },

    painters: {
        solid(ctx, f, W, H) { ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H); },
        toybox(ctx, f, W, H) { this.paintToybox(ctx, W, H); },

        noir(ctx, f, W, H) {
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, '#1C1C22'); g.addColorStop(0.5, '#0B0B0E'); g.addColorStop(1, '#1C1C22');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        },

        table(ctx, f, W, H, rand) { // meja linen hangat tempat polaroid diletakkan
            ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(90,70,45,0.07)'; ctx.lineWidth = 1;
            for (let i = 0; i < 220; i++) {
                const x = rand() * W, y = rand() * H, l = 20 + rand() * 60;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + (rand() - 0.5) * 3); ctx.stroke();
            }
        },

        newspaper(ctx, f, W, H, rand) {
            ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = 'rgba(28,25,23,0.04)';
            for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc(rand() * W, rand() * H, 1 + rand() * 2.5, 0, Math.PI * 2); ctx.fill(); }
        },

        sepia(ctx, f, W, H, rand) {
            ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(110,80,40,0.08)'; ctx.lineWidth = 1;
            for (let i = 0; i < 160; i++) {
                const x = rand() * W, y = rand() * H, l = 6 + rand() * 18, a = rand() * Math.PI;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
            }
            const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
            g.addColorStop(0, 'rgba(120,80,30,0)'); g.addColorStop(1, 'rgba(120,80,30,0.28)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        },

        magazine(ctx, f, W, H) { // kertas krem + halftone merah tipis
            ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = 'rgba(185,28,28,0.05)';
            for (let y = 8, r = 0; y < H; y += 14, r++)
                for (let x = r % 2 ? 15 : 8; x < W; x += 14) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
        },

        passport(ctx, f, W, H) { // pola pengaman bergelombang ala dokumen
            ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(29,78,216,0.11)'; ctx.lineWidth = 1;
            for (let y = 0; y < H; y += 9) {
                ctx.beginPath();
                for (let x = 0; x <= W; x += 8) {
                    const yy = y + Math.sin(x / 38 + y / 26) * 5;
                    x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
                }
                ctx.stroke();
            }
        },

        retro(ctx, f, W, H) {
            ctx.fillStyle = '#FFF4DC'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = 'rgba(15,118,110,0.10)';
            for (let x = 0; x < W; x += 18) ctx.fillRect(x, 0, 6, H);
            const t = 14;
            for (let row = 0; row < 2; row++) {
                for (let x = 0, n = 0; x < W; x += t, n++) {
                    ctx.fillStyle = (n + row) % 2 ? '#FFF4DC' : '#B91C1C';
                    ctx.fillRect(x, row * t, t, t);
                    ctx.fillStyle = (n + row) % 2 ? '#FFF4DC' : '#0F766E';
                    ctx.fillRect(x, H - (row + 1) * t, t, t);
                }
            }
        },

        life4cuts(ctx, f, W, H, rand) { // kertas pastel + doodle stiker
            ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
            const cols = ['#F472B6', '#FDE68A', '#A5B4FC', '#FFFFFF', '#FB7185'];
            for (let i = 0; i < 60; i++) {
                const x = rand() * W, y = rand() * H, c = cols[Math.floor(rand() * cols.length)], k = rand();
                if (k < 0.34) this.drawHeart(ctx, x, y, 5 + rand() * 6, c);
                else if (k < 0.67) this.drawSparkle(ctx, x, y, 6 + rand() * 7, c);
                else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 2 + rand() * 3, 0, Math.PI * 2); ctx.fill(); }
            }
        },

        coquette(ctx, f, W, H) {
            ctx.fillStyle = '#FFE4E6'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = 'rgba(244,63,94,0.14)';
            for (let y = 16; y < H; y += 32)
                for (let x = 16; x < W; x += 32) { ctx.beginPath(); ctx.arc(x + ((y / 32) % 2) * 16, y, 4, 0, Math.PI * 2); ctx.fill(); }
        },

        y2k(ctx, f, W, H, rand) {
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, '#E2E8F0'); g.addColorStop(0.5, '#94A3B8'); g.addColorStop(1, '#F1F5F9');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1;
            for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
            for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
            for (let i = 0; i < 22; i++) this.drawSparkle(ctx, rand() * W, rand() * H, 6 + rand() * 8, 'rgba(255,255,255,0.9)');
        },

        marquee(ctx, f, W, H) { // tirai beludru
            ctx.fillStyle = '#4A0D20'; ctx.fillRect(0, 0, W, H);
            for (let x = 0; x < W; x += 30) {
                const g = ctx.createLinearGradient(x, 0, x + 30, 0);
                g.addColorStop(0, 'rgba(0,0,0,0.38)'); g.addColorStop(0.5, 'rgba(255,120,120,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.38)');
                ctx.fillStyle = g; ctx.fillRect(x, 0, 30, H);
            }
        },

        film35(ctx, f, W, H) { ctx.fillStyle = '#111111'; ctx.fillRect(0, 0, W, H); },

        custom(ctx, f, W, H, rand, o) {
            if (o.useGradient) {
                const grad = ctx.createLinearGradient(0, 0, W, H);
                grad.addColorStop(0, o.color1 || '#F43F5E');
                grad.addColorStop(1, o.color2 || '#FBBF24');
                ctx.fillStyle = grad;
            } else ctx.fillStyle = o.color1 || '#F43F5E';
            ctx.fillRect(0, 0, W, H);
        }
    },

    paintBackground(ctx, frame, W, H, customOpts = {}) {
        this._slotR = frame.slotRadius ?? 4;
        this._W = W;
        this._opts = customOpts || {};

        const rand = this.createSeededRandom(4219);
        (this.painters[frame.type] || this.painters.solid).call(this, ctx, frame, W, H, rand, this._opts);

        // Finishing: tekstur kertas + vignette + kilap tipis
        ctx.save();
        const grain = this._getGrain(ctx);
        if (grain) { ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H); }
        const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.8);
        vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.08)');
        ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
        const sheen = ctx.createLinearGradient(0, 0, W, H * 0.6);
        sheen.addColorStop(0, 'rgba(255,255,255,0.10)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);
        ctx.restore();

        this._tileMark(ctx, frame, W, H); // watermark lapis 1
    },

    // ======================================================================
    // 2. KOTAK FOTO = "CETAKAN" (tiap frame punya treatment sendiri)
    // ======================================================================
    applyTone(ctx, tone, x, y, w, h) {
        if (!tone) return;
        ctx.save();
        this._slotPath(ctx, x, y, w, h);
        ctx.clip();
        ctx.globalCompositeOperation = 'saturation';
        ctx.fillStyle = '#808080';
        ctx.fillRect(x, y, w, h);
        if (tone === 'sepia') {
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = 'rgba(224,190,140,0.92)';
            ctx.fillRect(x, y, w, h);
        } else if (tone === 'bw') {
            ctx.globalCompositeOperation = 'soft-light';
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            ctx.fillRect(x, y, w, h);
        }
        ctx.globalCompositeOperation = 'source-over';
        const grain = this._getGrain(ctx);
        if (grain) { ctx.fillStyle = grain; ctx.fillRect(x, y, w, h); }
        ctx.restore();
    },

    // Perlakuan khusus per tema (digambar di sekeliling / di atas foto)
    slotThemes: {
        toybox(ctx, f, x, y, w, h, i) { // cincin emas-merah-biru, bintang sheriff bernomor
            const R = this._slotR;
            [['#F59E0B', 3], ['#DC2626', 8], ['#2563EB', 13]].forEach(([c, k]) => {
                ctx.save();
                this._path(ctx, x - k, y - k, w + k * 2, h + k * 2, R + k);
                ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.stroke();
                ctx.restore();
            });
            this.drawStar(ctx, x + 10, y + 10, 30);
            ctx.save();
            ctx.fillStyle = '#7C2D12';
            ctx.font = this._font('display', 17, 800);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(String(i + 1), x + 10, y + 12);
            ctx.restore();
        },

        film35(ctx, f, x, y, w, h, i) {
            ctx.save();
            ctx.fillStyle = '#F59E0B';
            ctx.font = this._font('mono', 10, 700);
            ctx.textBaseline = 'alphabetic';
            ctx.textAlign = 'left';
            ctx.fillText(`KODAK PORTRA 400  \u2022  FRAME 0${i + 1}A`, x + 4, y - 5);
            ctx.textAlign = 'right';
            ctx.fillText(`${i + 1}A \u25B6`, x + w - 4, y - 5);
            ctx.restore();
        },

        polaroid(ctx, f, x, y, w, h) { // kartu polaroid putih melingkupi foto
            const e = 6, eb = 15;
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
            ctx.fillStyle = '#FDFCF8';
            ctx.beginPath();
            ctx.rect(x - e, y - e, w + e * 2, h + e + eb);
            ctx.rect(x, y, w, h);
            ctx.fill('evenodd');
            ctx.restore();
            ctx.save();
            ctx.fillStyle = '#3B3024';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            this._fit(ctx, `${this._dateText()}  \u00B7  ${this._brand()}`, 'script', 13, w - 20, 700, 9);
            ctx.fillText(`${this._dateText()}  \u00B7  ${this._brand()}`, x + w / 2, y + h + eb / 2 + 1);
            ctx.restore();
        },

        passport(ctx, f, x, y, w, h, i, edge) { // tanda potong + keterangan ukuran
            ctx.save();
            ctx.strokeStyle = edge; ctx.lineWidth = 1.3;
            ctx.beginPath();
            [[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]].forEach(([cx, cy, sx, sy]) => {
                ctx.moveTo(cx + sx * 4, cy); ctx.lineTo(cx + sx * 15, cy);
                ctx.moveTo(cx, cy + sy * 4); ctx.lineTo(cx, cy + sy * 15);
            });
            ctx.stroke();
            ctx.fillStyle = edge; ctx.font = this._font('mono', 9, 700);
            ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
            ctx.fillText(`FOTO ${i + 1}  \u2022  3\u00D74 CM`, x, y - 7);
            ctx.restore();
        },

        marquee(ctx, f, x, y, w, h) { // keyline emas
            ctx.save();
            this._path(ctx, x - 4, y - 4, w + 8, h + 8, this._slotR + 4);
            ctx.strokeStyle = '#F5C451'; ctx.lineWidth = 3; ctx.stroke();
            this._path(ctx, x - 9, y - 9, w + 18, h + 18, this._slotR + 9);
            ctx.strokeStyle = 'rgba(245,196,81,0.4)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.restore();
        },

        noir(ctx, f, x, y, w, h) { // foil emas dua garis
            const g = ctx.createLinearGradient(x, y, x + w, y + h);
            g.addColorStop(0, '#8A6A1F'); g.addColorStop(0.5, '#F6E27A'); g.addColorStop(1, '#B8892B');
            ctx.save();
            this._path(ctx, x - 4, y - 4, w + 8, h + 8, this._slotR + 4);
            ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.stroke();
            this._path(ctx, x - 8, y - 8, w + 16, h + 16, this._slotR + 8);
            ctx.lineWidth = 1; ctx.stroke();
            ctx.restore();
        },

        retro(ctx, f, x, y, w, h) { // cincin tosca + merah
            const R = this._slotR;
            [['#0F766E', 3, 6], ['#B91C1C', 9, 3]].forEach(([c, k, lw]) => {
                ctx.save();
                this._path(ctx, x - k, y - k, w + k * 2, h + k * 2, R + k);
                ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke();
                ctx.restore();
            });
        },

        life4cuts(ctx, f, x, y, w, h) { // stiker hati & kilau di pojok foto
            this.drawHeart(ctx, x + w - 12, y + 6, 11, '#F43F5E');
            this.drawSparkle(ctx, x + 12, y + h - 6, 11, '#FFFFFF');
            this.drawSparkle(ctx, x + w - 26, y + h - 14, 6, '#FDE68A');
        },

        coquette(ctx, f, x, y, w, h) {
            ctx.save();
            this._slotPath(ctx, x, y, w, h);
            ctx.strokeStyle = '#FB7185'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.stroke();
            ctx.restore();
            this.drawBow(ctx, x + w - 14, y + 6, 12, '#F43F5E');
        },

        y2k(ctx, f, x, y, w, h) { // bingkai chrome
            const g = ctx.createLinearGradient(x, y, x + w, y + h);
            g.addColorStop(0, '#F8FAFC'); g.addColorStop(0.3, '#64748B'); g.addColorStop(0.6, '#F1F5F9'); g.addColorStop(1, '#475569');
            ctx.save();
            this._path(ctx, x - 4, y - 4, w + 8, h + 8, this._slotR + 4);
            ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.stroke();
            ctx.restore();
            this.drawSparkle(ctx, x + w - 4, y + 4, 12, '#FFFFFF');
            this.drawSparkle(ctx, x + 6, y + h - 4, 8, '#2563EB');
        },

        magazine(ctx, f, x, y, w, h) { // keyline putih + nomor foto
            ctx.save();
            this._path(ctx, x + 6, y + 6, w - 12, h - 12, 0);
            ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.restore();
        },

        newspaper(ctx, f, x, y, w, h) { // garis ganda khas foto koran
            ctx.save();
            this._path(ctx, x - 4, y - 4, w + 8, h + 8, 0);
            ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 1; ctx.stroke();
            ctx.restore();
        }
    },

    // Watermark lapis 3: imprint kecil di pojok tiap foto (seperti cap kamera)
    _imprint(ctx, f, x, y, w, h) {
        if (f.type === 'polaroid') return; // sudah ada di kartu
        ctx.save();
        this._slotPath(ctx, x, y, w, h);
        ctx.clip();
        const fs = Math.max(8, Math.min(13, h * 0.032)), ins = Math.max(10, this._slotR * 0.7);
        ctx.textBaseline = 'alphabetic';
        if (f.type === 'film35') {
            ctx.textAlign = 'right';
            ctx.font = this._font('mono', fs + 3, 700);
            ctx.fillStyle = '#FF9A1F'; ctx.shadowColor = 'rgba(255,140,0,0.9)'; ctx.shadowBlur = 6;
            ctx.fillText(this._dateText('stamp'), x + w - 12, y + h - 12);
            ctx.shadowBlur = 0;
            ctx.textAlign = 'left';
            ctx.font = this._font('mono', fs, 700);
            ctx.fillStyle = 'rgba(255,154,31,0.85)';
            ctx.fillText(this._brand().toUpperCase(), x + 12, y + h - 12);
        } else {
            ctx.textAlign = 'right';
            ctx.font = this._font('mono', fs, 700);
            this._ls(ctx, 1);
            ctx.fillStyle = f.type === 'sepia' ? 'rgba(255,240,210,0.92)' : 'rgba(255,255,255,0.88)';
            ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 4;
            ctx.fillText((f.type === 'newspaper' ? 'FOTO: ' : '\u00A9 ') + this._brand().toUpperCase(), x + w - ins, y + h - ins * 0.9);
            this._ls(ctx, 0);
        }
        ctx.restore();
    },

    decorateSlot(ctx, frame, x, y, w, h, slotIndex) {
        this._slotR = frame.slotRadius ?? this._slotR;
        const edge = frame.edge || frame.border || '#18181B', t = frame.type;

        // 1) Bayangan jatuh — hanya di LUAR foto
        if (frame.shadow) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(x - 14, y - 14, w + 28, h + 28);
            this._rr(ctx, x, y, w, h, this._slotR);
            ctx.clip('evenodd');
            ctx.shadowColor = `rgba(0,0,0,${frame.shadow})`;
            ctx.shadowBlur = 9; ctx.shadowOffsetY = 3;
            ctx.fillStyle = '#000';
            this._slotPath(ctx, x, y, w, h);
            ctx.fill();
            ctx.restore();
        }

        // 2) Nada foto (B&W / sepia)
        this.applyTone(ctx, frame.tone, x, y, w, h);

        // 3) Kilap kaca + vignette halus
        ctx.save();
        this._slotPath(ctx, x, y, w, h);
        ctx.clip();
        const gloss = ctx.createLinearGradient(x, y, x + w * 0.7, y + h * 0.7);
        gloss.addColorStop(0, 'rgba(255,255,255,0.13)'); gloss.addColorStop(0.45, 'rgba(255,255,255,0)');
        ctx.fillStyle = gloss; ctx.fillRect(x, y, w, h);
        const vg = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.45, x + w / 2, y + h / 2, Math.max(w, h) * 0.8);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.14)');
        ctx.fillStyle = vg; ctx.fillRect(x, y, w, h);
        ctx.restore();

        // 3b) Sudut foto album (sepia)
        if (frame.corners) {
            const s = Math.min(26, w * 0.1);
            ctx.save();
            this._slotPath(ctx, x, y, w, h);
            ctx.clip();
            ctx.fillStyle = '#2B1B10';
            [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([cx, cy, sx, sy]) => {
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + s * sx, cy); ctx.lineTo(cx, cy + s * sy); ctx.closePath(); ctx.fill();
            });
            ctx.restore();
        }

        // 4) Bingkai tipis (mat) + garis tepi
        if (frame.mat !== false) {
            const m = Math.max(3, Math.min(8, Math.min(w, h) * 0.012));
            ctx.save();
            this._slotPath(ctx, x + m / 2, y + m / 2, w - m, h - m, -m / 2);
            ctx.strokeStyle = frame.mat || '#FFFFFF';
            ctx.lineWidth = m;
            ctx.stroke();
            ctx.restore();
        }
        if (t !== 'film35' && t !== 'table' && t !== 'toybox') {
            ctx.save();
            this._slotPath(ctx, x, y, w, h);
            ctx.strokeStyle = edge; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
        }

        // 5) Ornamen khas tema  6) Watermark imprint
        const theme = this.slotThemes[t === 'table' ? 'polaroid' : t];
        if (theme) theme.call(this, ctx, frame, x, y, w, h, slotIndex, edge);
        this._imprint(ctx, frame, x, y, w, h);
    },

    // ======================================================================
    // 3. BINDING (garis cetak / bohlam / sprocket), RAIL, HEADER, FOOTER
    // ======================================================================
    _b(padX) { return Math.max(6, Math.min(16, padX * 0.38)); },

    _bindDouble(ctx, f, ox, unitW, unitH, padX, gold) {
        const b = this._b(padX), x = ox + b, y = b, w = unitW - b * 2, h = unitH - b * 2;
        const edge = f.edge || f.border || '#18181B';
        let stroke = edge;
        if (gold) {
            stroke = ctx.createLinearGradient(ox, 0, ox + unitW, unitH);
            ['#8A6A1F', '#F6E27A', '#B8892B', '#F6E27A', '#8A6A1F'].forEach((c, k) => stroke.addColorStop(k / 4, c));
        }
        ctx.save();
        if (f.busy) { // halo putih supaya garis kebaca di motif ramai
            this._path(ctx, x, y, w, h, 16);
            ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.stroke();
        }
        this._path(ctx, x, y, w, h, 16);
        ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke();
        this._path(ctx, x + 5, y + 5, w - 10, h - 10, 12);
        ctx.globalAlpha = 0.6; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = stroke;
        [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]].forEach(([cx, cy]) => {
            if (gold) { // berlian kecil
                ctx.beginPath(); ctx.moveTo(cx, cy - 4); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx, cy + 4); ctx.lineTo(cx - 4, cy); ctx.closePath(); ctx.fill();
            } else { ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, Math.PI * 2); ctx.fill(); }
        });
        ctx.restore();
    },

    _bindStitch(ctx, f, ox, unitW, unitH, padX) { // jahitan putus-putus
        const b = this._b(padX) + 2;
        ctx.save();
        this._path(ctx, ox + b, b, unitW - b * 2, unitH - b * 2, 18);
        ctx.strokeStyle = f.edge; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.setLineDash([9, 7]); ctx.stroke();
        ctx.restore();
    },

    _bindBulbs(ctx, f, ox, unitW, unitH, padX) { // deretan bohlam menyala ala marquee
        const b = this._b(padX) + 4, step = 20, x = ox + b, y = b, w = unitW - b * 2, h = unitH - b * 2, pts = [];
        for (let px = x; px <= x + w + 1; px += step) pts.push([px, y], [px, y + h]);
        for (let py = y + step; py < y + h - 4; py += step) pts.push([x, py], [x + w, py]);
        pts.forEach(([px, py], k) => {
            const on = k % 2;
            ctx.save();
            ctx.shadowColor = on ? '#FFD76A' : '#FFFFFF'; ctx.shadowBlur = 10;
            ctx.fillStyle = on ? '#FFE08A' : '#FFF8E1';
            ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });
    },

    _bindSprockets(ctx, ox, unitW, unitH, padX) {
        const hw = Math.max(8, Math.min(14, padX * 0.45)), hh = hw * 1.4, step = hh * 1.9;
        const lx = ox + padX / 2 - hw / 2, rx = ox + unitW - padX / 2 - hw / 2;
        ctx.save();
        ctx.fillStyle = '#F8FAFC';
        for (let y = 14; y < unitH - 14 - hh; y += step) {
            this._path(ctx, lx, y, hw, hh, 3); ctx.fill();
            this._path(ctx, rx, y, hw, hh, 3); ctx.fill();
        }
        ctx.restore();
    },

    _bindCrop(ctx, f, ox, unitW, unitH) { // garis tipis + target registrasi percetakan
        ctx.save();
        ctx.strokeStyle = f.edge; ctx.lineWidth = 1.2;
        this._path(ctx, ox + 5, 5, unitW - 10, unitH - 10, 0); ctx.stroke();
        [[ox + 14, 14], [ox + unitW - 14, 14], [ox + 14, unitH - 14], [ox + unitW - 14, unitH - 14]].forEach(([cx, cy]) => {
            ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
            ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8);
            ctx.stroke();
        });
        ctx.restore();
    },

    // Watermark lapis 2: teks vertikal berulang di rel kiri & kanan
    _rails(ctx, f, ox, unitW, unitH, padX, headerH, footerH) {
        if (f.bind === 'sprocket') return;
        const b = f.bind === 'none' ? 0 : this._b(padX), ext = f.type === 'table' ? 8 : 0;
        const x0 = b + (b ? 12 : 4), free = padX - ext - x0 - 3;
        const y0 = headerH + 8, y1 = unitH - footerH - 8, len = y1 - y0;
        if (free < 10 || len < 80) return;
        const fs = Math.min(11, free * 0.85), cx = x0 + free / 2;
        const unit = this._brand().toUpperCase() + '   \u2726   ';
        ctx.save();
        ctx.font = this._font('mono', fs, 700);
        this._ls(ctx, 2);
        const n = Math.max(1, Math.floor(len / ctx.measureText(unit).width));
        ctx.fillStyle = f.subtext; ctx.globalAlpha = f.dark ? 0.7 : 0.6;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        [-1, 1].forEach(sd => {
            ctx.save();
            ctx.translate(sd < 0 ? ox + cx : ox + unitW - cx, (y0 + y1) / 2);
            ctx.rotate(sd < 0 ? -Math.PI / 2 : Math.PI / 2);
            if (f.busy) { // alas putih di belakang rel
                const tw = ctx.measureText(unit.repeat(n)).width;
                ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = '#FFFFFF';
                this._path(ctx, -tw / 2 - 6, -fs / 2 - 4, tw + 12, fs + 8, (fs + 8) / 2); ctx.fill();
                ctx.restore();
            }
            ctx.fillText(unit.repeat(n), 0, 0);
            ctx.restore();
        });
        ctx.restore();
    },

    // Watermark lapis 4: header khas tema
    _drawHeader(ctx, f, ox, unitW, headerH, padX, o) {
        if (headerH < 30 || o.showTitle === false || f.head === 'none') return;
        const title = o.title || f.title || '', kind = f.font || 'display';
        const cx = ox + unitW / 2, cy = headerH * 0.55, maxW = unitW - padX * 2 - 30;
        const fs = Math.min(30, Math.max(14, headerH * 0.34));
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

        if (f.head === 'masthead') {
            this._drawMasthead(ctx, f, ox, unitW, headerH, padX, o);
        } else if (f.head === 'cover') {
            const big = Math.min(headerH * 0.52, unitW * 0.24);
            this._ls(ctx, 2);
            this._fit(ctx, title, 'serif', big, unitW - padX * 2 - 10, 800, 14);
            ctx.fillStyle = f.text;
            ctx.fillText(title, cx, headerH * 0.46);
            this._ls(ctx, 2);
            ctx.font = this._font('mono', 9, 700);
            ctx.fillStyle = f.subtext;
            ctx.fillText(`STUDIOS  \u2022  ${f.tagline}  \u2022  ${this._dateText()}`, cx, Math.min(headerH - 14, headerH * 0.46 + big * 0.5 + 8));
            ctx.fillStyle = f.edge;
            ctx.fillRect(ox + padX, headerH - 8, unitW - padX * 2, 3);
        } else if (f.head === 'sheet') {
            this._ls(ctx, 3);
            this._fit(ctx, title, 'mono', 15, maxW, 700, 9);
            ctx.fillStyle = f.text;
            ctx.fillText(title, cx, headerH * 0.38);
            this._ls(ctx, 1);
            ctx.font = this._font('mono', 9, 700);
            ctx.fillStyle = f.subtext;
            ctx.fillText(`${this._serial()}  \u2022  ${this._dateText()}`, cx, headerH * 0.66);
            ctx.fillStyle = f.edge;
            ctx.fillRect(ox + padX, headerH - 8, unitW - padX * 2, 1.5);
        } else if (f.head === 'film') {
            this._ls(ctx, 2);
            this._fit(ctx, `\u25B6 ${title} \u25C0`, 'mono', 11, maxW, 700, 8);
            ctx.fillStyle = f.edge;
            ctx.fillText(`\u25B6 ${title} \u25C0`, cx, cy);
        } else if (f.head === 'neon') {
            this._ls(ctx, fs * 0.18);
            const tw = this._fit(ctx, title, kind, fs, maxW, 800, 11);
            ctx.shadowColor = f.edge; ctx.shadowBlur = 16;
            ctx.fillStyle = f.dark ? f.text : f.edge === '#0F766E' ? f.text : f.edge;
            ctx.fillText(title, cx, cy);
            ctx.shadowBlur = 6; ctx.fillText(title, cx, cy);
            ctx.shadowBlur = 0; this._ls(ctx, 0);
            this._star(ctx, cx - tw / 2 - 18, cy, 6, f.subtext);
            this._star(ctx, cx + tw / 2 + 18, cy, 6, f.subtext);
        } else if (f.head === 'script') {
            const sz = Math.min(38, headerH * 0.5);
            this._fit(ctx, title, 'script', sz, maxW - 50, 700, 14);
            ctx.fillStyle = f.text;
            ctx.fillText(title, cx, cy);
            const tw = ctx.measureText(title).width;
            this.drawHeart(ctx, cx - tw / 2 - 18, cy, 7, f.edge);
            this.drawHeart(ctx, cx + tw / 2 + 18, cy, 7, f.edge);
        } else { // booth: judul + garis hiasan kiri-kanan
            this._ls(ctx, fs * 0.16);
            const tw = this._fit(ctx, title, kind, fs, maxW, 800, 11);
            if (f.busy) { // motif ramai: judul di atas pill putih
                const pw = Math.min(unitW - padX * 2, tw + 48), ph = fs * 1.9;
                this._path(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
                ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
                ctx.strokeStyle = f.edge; ctx.lineWidth = 3; ctx.stroke();
            }
            const gap = 14, len = Math.min(70, unitW / 2 - padX * 1.2 - tw / 2 - gap);
            if (!f.busy && len > 14) {
                ctx.strokeStyle = f.subtext; ctx.fillStyle = f.subtext; ctx.lineWidth = 2; ctx.lineCap = 'round';
                [-1, 1].forEach(sd => {
                    const x0 = cx + sd * (tw / 2 + gap), x1 = x0 + sd * len;
                    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
                    ctx.beginPath(); ctx.arc(x1 + sd * 7, cy, 2.5, 0, Math.PI * 2); ctx.fill();
                });
            }
            ctx.fillStyle = f.text;
            ctx.fillText(title, cx, cy + 1);
        }
        ctx.restore();
    },

    _drawMasthead(ctx, f, ox, unitW, headerH, padX, o) {
        const title = o.title || f.title, cx = ox + unitW / 2, ruleY = headerH - 12;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = f.text;
        ctx.textBaseline = 'alphabetic';
        const small = `${f.tagline}  \u2605  HARGA: SENYUM`;
        this._fit(ctx, small, 'mono', 9, unitW - padX * 2 - 20, 700, 6);
        ctx.fillText(small, cx, Math.max(18, headerH * 0.26));
        ctx.textBaseline = 'middle';
        this._fit(ctx, title, 'serif', Math.min(24, headerH * 0.36), unitW - padX * 2 - 10, 800, 11);
        ctx.fillText(title, cx, headerH * 0.55);
        ctx.fillRect(ox + padX, ruleY, unitW - padX * 2, 3);
        ctx.fillRect(ox + padX, ruleY + 6, unitW - padX * 2, 1);
        ctx.restore();
    },

    // Area footer. captionCy = tempat caption (digambar HTML). Tidak ada kotak plakat lagi.
    getFooterBox(ox, unitW, unitH, padX, footerH, frame) {
        const film = frame && frame.type === 'film35';
        const b = this._b(padX);
        const bottomInset = film ? 16 : b + 13;
        const x = ox + padX, y = unitH - footerH + 12, w = unitW - padX * 2;
        const h = Math.max(30, unitH - bottomInset - y);
        const hasCaption = (this._opts || {}).hasCaption !== false;
        return {
            x, y, w, h, cx: x + w / 2, cy: y + h / 2,
            captionCy: hasCaption ? y + h * 0.38 : y + h / 2,
            brandCy: y + h * 0.80,
            hasCaption
        };
    },

    // Watermark lapis 5: lockup brand di footer sesuai tema (tanpa kotak)
    _drawFooter(ctx, f, ox, unitW, unitH, padX, footerH) {
        if (footerH < 40) return;
        const r = this.getFooterBox(ox, unitW, unitH, padX, footerH, f);
        const brand = this._brand(), BR = brand.toUpperCase(), yb = r.hasCaption ? r.brandCy : r.cy;
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

        switch (f.mark) {
            case 'seal': { // segel timbul di belakang caption
                const R = Math.min(r.h * 0.5, r.w * 0.24);
                this._seal(ctx, r.cx, r.hasCaption ? r.y + r.h * 0.52 : r.cy, R, f.subtext, f.dark ? 0.22 : 0.17, -0.12);
                break;
            }
            case 'script': { // tanda tangan studio
                ctx.save();
                ctx.translate(r.cx, r.hasCaption ? r.y + r.h * 0.7 : r.cy);
                ctx.rotate(-0.04);
                const txt = `by ${brand}`;
                const tw = this._fit(ctx, txt, 'script', Math.min(32, r.h * 0.36), r.w - 70, 700, 14);
                ctx.fillStyle = f.text;
                ctx.fillText(txt, 0, 0);
                ctx.strokeStyle = f.subtext; ctx.lineWidth = 2; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(-tw / 2, 14); ctx.quadraticCurveTo(0, 22, tw / 2, 12); ctx.stroke();
                ctx.restore();
                break;
            }
            case 'foil': { // foil emas + berlian
                const g = ctx.createLinearGradient(r.cx - r.w / 2, 0, r.cx + r.w / 2, 0);
                ['#8A6A1F', '#F6E27A', '#C9A13B', '#F6E27A', '#8A6A1F'].forEach((c, k) => g.addColorStop(k / 4, c));
                this._ls(ctx, 5);
                const tw = this._fit(ctx, BR, 'serif', 14, r.w - 90, 700, 9);
                ctx.fillStyle = g; ctx.strokeStyle = g; ctx.lineWidth = 1;
                ctx.fillText(BR, r.cx, yb);
                this._ls(ctx, 0);
                [-1, 1].forEach(s => {
                    const dx = r.cx + s * (tw / 2 + 16);
                    ctx.beginPath(); ctx.moveTo(dx, yb - 4); ctx.lineTo(dx + 4, yb); ctx.lineTo(dx, yb + 4); ctx.lineTo(dx - 4, yb); ctx.closePath(); ctx.fill();
                    const e = r.cx + s * Math.max(tw / 2 + 40, r.w / 2 - 6);
                    if (Math.abs(e - dx) > 12) { ctx.beginPath(); ctx.moveTo(dx + s * 10, yb); ctx.lineTo(e, yb); ctx.stroke(); }
                });
                break;
            }
            case 'neon': { // tabung neon bercahaya
                const col = f.edge;
                this._ls(ctx, 3);
                const tw = this._fit(ctx, BR, 'mono', r.hasCaption ? 12 : 15, r.w - 40, 700, 8);
                ctx.shadowColor = col; ctx.shadowBlur = 12;
                ctx.fillStyle = col; ctx.fillText(BR, r.cx, yb);
                ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(r.cx - tw / 2, yb + 14); ctx.lineTo(r.cx + tw / 2, yb + 14); ctx.stroke();
                this._ls(ctx, 0);
                break;
            }
            case 'ribbon': { // pita ekor burung
                this._ls(ctx, 2);
                const tw = this._fit(ctx, BR, 'mono', 12, r.w - 100, 700, 8);
                const w = tw + 58, h = 22, x = r.cx - w / 2, y = yb - h / 2, n = 9;
                ctx.save();
                ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
                ctx.fillStyle = f.edge;
                ctx.beginPath();
                ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - n, y + h / 2); ctx.lineTo(x + w, y + h);
                ctx.lineTo(x, y + h); ctx.lineTo(x + n, y + h / 2); ctx.closePath(); ctx.fill();
                ctx.restore();
                this.drawHeart(ctx, x + n + 8, yb, 4, '#FFFFFF');
                this.drawHeart(ctx, x + w - n - 8, yb, 4, '#FFFFFF');
                ctx.fillStyle = '#FFFFFF'; ctx.fillText(BR, r.cx, yb + 1);
                this._ls(ctx, 0);
                break;
            }
            case 'film': { // cetakan tepi film
                const txt = `\u25B6 ${BR} \u25C0   PORTRA 400   \u25B6 ${this._serial()} \u25C0`;
                this._ls(ctx, 1);
                this._fit(ctx, txt, 'mono', 10, r.w + padX, 700, 7);
                ctx.fillStyle = f.edge; ctx.shadowColor = 'rgba(255,140,0,0.6)'; ctx.shadowBlur = 4;
                ctx.fillText(txt, r.cx, yb);
                this._ls(ctx, 0);
                break;
            }
            case 'barcode': { // barcode + nomor edisi
                const bh = Math.min(26, r.h * 0.26), bw = Math.min(110, r.w * 0.34);
                const bx = r.x + r.w - bw - 6, by = r.y + r.h - bh - 6, rand = this.createSeededRandom(31);
                ctx.fillStyle = f.text;
                for (let px = bx; px < bx + bw - 2;) {
                    const w1 = 1 + Math.floor(rand() * 3);
                    ctx.fillRect(px, by, w1, bh);
                    px += w1 + 1 + Math.floor(rand() * 3);
                }
                ctx.textAlign = 'left';
                ctx.font = this._font('mono', 10, 700); ctx.fillStyle = f.subtext;
                ctx.fillText(BR, r.x + 6, by + bh * 0.3);
                ctx.font = this._font('mono', 9, 700); ctx.fillStyle = f.text;
                ctx.fillText(`ISSUE 01  \u2022  ${this._dateText()}`, r.x + 6, by + bh * 0.82);
                break;
            }
            case 'ruler': { // penggaris + label lab foto
                const ty = r.y + r.h * 0.55;
                ctx.strokeStyle = f.edge; ctx.lineWidth = 1;
                ctx.beginPath();
                for (let k = 0, px = r.x + 4; px < r.x + r.w - 4; px += 7, k++) {
                    ctx.moveTo(px, ty); ctx.lineTo(px, ty + (k % 5 === 0 ? 10 : 5));
                }
                ctx.stroke();
                this._ls(ctx, 2);
                const txt = `${BR}  PHOTO LAB  \u2022  3\u00D74`;
                this._fit(ctx, txt, 'mono', 10, r.w - 10, 700, 7);
                ctx.fillStyle = f.edge;
                ctx.fillText(txt, r.cx, r.y + r.h * 0.84);
                this._ls(ctx, 0);
                break;
            }
            default: { // 'imprint': garis + brand tercetak
                const txt = (f.credit || '') + BR;
                this._ls(ctx, 3);
                const tw = this._fit(ctx, txt, 'mono', r.hasCaption ? 11 : 14, r.w - 70, 700, 8);
                ctx.fillStyle = f.subtext;
                ctx.fillText(txt, r.cx, yb);
                this._ls(ctx, 0);
                const gap = 14, e = r.w / 2 - 10;
                if (e > tw / 2 + gap + 10) {
                    ctx.strokeStyle = f.subtext; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.8;
                    [-1, 1].forEach(s => {
                        ctx.beginPath(); ctx.moveTo(r.cx + s * (tw / 2 + gap), yb); ctx.lineTo(r.cx + s * e, yb); ctx.stroke();
                    });
                }
            }
        }
        ctx.restore();
    },

    decorateHeaderAndFooter(ctx, frame, ox, unitW, unitH, padX, headerH, footerH) {
        const o = this._opts || {}, cw = this._W || (ox + unitW);

        // Garis potong putus-putus antar strip
        ctx.save();
        ctx.strokeStyle = frame.dark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        if (ox > 1) { ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, unitH); ctx.stroke(); }
        if (ox + unitW < cw - 1) { ctx.beginPath(); ctx.moveTo(ox + unitW, 0); ctx.lineTo(ox + unitW, unitH); ctx.stroke(); }
        ctx.restore();

        switch (frame.bind) {
            case 'sprocket': this._bindSprockets(ctx, ox, unitW, unitH, padX); break;
            case 'gold': this._bindDouble(ctx, frame, ox, unitW, unitH, padX, true); break;
            case 'stitch': this._bindStitch(ctx, frame, ox, unitW, unitH, padX); break;
            case 'bulbs': this._bindBulbs(ctx, frame, ox, unitW, unitH, padX); break;
            case 'crop': this._bindCrop(ctx, frame, ox, unitW, unitH); break;
            case 'none': break;
            default: this._bindDouble(ctx, frame, ox, unitW, unitH, padX, false);
        }

        this._rails(ctx, frame, ox, unitW, unitH, padX, headerH, footerH);
        this._drawHeader(ctx, frame, ox, unitW, headerH, padX, o);
        this._drawFooter(ctx, frame, ox, unitW, unitH, padX, footerH);
    }
};

if (typeof window !== 'undefined') {
    window.CODED_FRAMES = CODED_FRAMES;
    window.FrameEngine = FrameEngine;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { CODED_FRAMES, FrameEngine };