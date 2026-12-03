import { describe, expect, it } from 'vitest';
import {
  NEXT,
  WAY,
  walked,
  clueFor,
  SEAL_WORDS,
  VOLUMES,
  albumHTML,
  allFull,
  TRACES,
  clearSeals,
  count,
  dayOf,
  dayText,
  emptyAlbum,
  full,
  markSealed,
  mayHint,
  layStroke,
  aged,
  fade,
  left,
  LEAVES,
  nameless,
  mayLay,
  readAlbum,
  sealCell,
  signed,
  STROKES,
  sealMark,
  stamp,
  volumes,
  writeAlbum
} from './seals';

// every look ships, so a release build's album is the whole of it; most cases here use a smaller one (the
// first two painted looks, the first three drawn ones), as a build that left looks out would have
// (the two volumes of looks; the third, of occasions, has its own cases)
const preview = volumes(false).slice(0, 2),
  live = preview.map((v) => ({ ...v, seals: v.seals.slice(0, v.id === 'painted' ? 2 : 3) }));

describe('the volumes', () => {
  it('hold every look in a release build, five to a volume', () => {
    expect(volumes(false)).toEqual(volumes(true));
    expect(volumes(false).map((v) => v.id)).toEqual(['painted', 'drawn', 'hours', 'end', 'idle', 'own']);
    expect(live.map((v) => v.seals.map((s) => s.id))).toEqual([
      ['ink', 'ukiyo'],
      ['glow', 'blueprint', 'ascii']
    ]);
    expect(preview.map((v) => v.seals.length)).toEqual([5, 5]);
    // no place is kept for a look still to come, so the album says nothing of one
    expect(preview.map((v) => v.soon)).toEqual([0, 0]);
    expect(stamp(emptyAlbum(), 'relief', '2026-11-12', preview).fresh).toBe(true);
    expect(albumHTML(emptyAlbum(), preview, 'en')).not.toContain(SEAL_WORDS.en.soon);
  });
  it('give every seal its own id, one or two characters, and words in each language', () => {
    const all = VOLUMES.flatMap((v) => v.seals);
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    for (const s of all) {
      expect([...s.chars].length).toBeGreaterThan(0);
      expect([...s.chars].length).toBeLessThan(3);
      for (const w of Object.values(SEAL_WORDS)) {
        expect(w.names[s.id]).toBeTruthy();
        expect(w.hints[s.id]).toBeTruthy();
      }
    }
    for (const v of VOLUMES) for (const w of Object.values(SEAL_WORDS)) expect(w.volumes[v.id] && w.thanks[v.id]).toBeTruthy();
  });
});

describe('stamping', () => {
  it('stamps a seal once and keeps the day it was first found', () => {
    const one = stamp(emptyAlbum(), 'ink', '2026-11-12', live);
    expect(one.fresh).toBe(true);
    expect(one.album.found).toEqual({ ink: '2026-11-12' });
    const again = stamp(one.album, 'ink', '2026-12-01', live);
    expect(again.fresh).toBe(false);
    expect(again.album).toBe(one.album);
  });
  it('does not change the album it was given', () => {
    const a = emptyAlbum();
    stamp(a, 'ink', '2026-11-12', live);
    expect(a.found).toEqual({});
  });
  it('knows no seal for the water, or for a look this build does not have', () => {
    expect(stamp(emptyAlbum(), 'water', '2026-11-12', live).fresh).toBe(false);
    expect(stamp(emptyAlbum(), 'monet', '2026-11-12', live).fresh).toBe(false);
    expect(stamp(emptyAlbum(), 'monet', '2026-11-12', preview).fresh).toBe(true);
  });
  it('says which volume the last of its seals fills, and when both are full', () => {
    let a = emptyAlbum();
    a = stamp(a, 'ink', '2026-11-12', live).album;
    expect(full(a, live[0])).toBe(false);
    const r = stamp(a, 'ukiyo', '2026-11-13', live);
    expect(r.filled?.id).toBe('painted');
    a = r.album;
    expect(allFull(a, live)).toBe(false);
    a = stamp(a, 'glow', '2026-11-13', live).album;
    a = stamp(a, 'blueprint', '2026-11-13', live).album;
    const last = stamp(a, 'ascii', '2026-11-14', live);
    expect(last.filled?.id).toBe('drawn');
    expect(allFull(last.album, live)).toBe(true);
    // with the preview looks, the same two are not yet a full volume
    expect(full(last.album, preview[0])).toBe(false);
  });
});

describe('the clues', () => {
  it('lead through each volume in order, and stop once the next seal is found', () => {
    for (const v of volumes(false).slice(0, 2)) {
      const ids = v.seals.map((x) => x.id);
      ids.slice(0, -1).forEach((id, i) => expect(NEXT[id]).toBe(ids[i + 1]));
      expect(NEXT[ids[ids.length - 1]]).toBeUndefined();
    }
    expect(clueFor('ink', emptyAlbum())).toBe('ukiyo');
    expect(clueFor('ink', stamp(emptyAlbum(), 'ukiyo', '2026-11-13', volumes(false)).album)).toBe('');
    expect(clueFor('water', emptyAlbum())).toBe('');
    expect(clueFor('relief', emptyAlbum())).toBe('');
  });
});

describe('the end', () => {
  it('is one seal in a volume of its own, and the album is not full without it', () => {
    const all = volumes(false);
    expect(all[3].seals.map((x) => x.id)).toEqual(['rubbing']);
    let a = emptyAlbum();
    for (const v of all.slice(0, 2)) for (const x of v.seals) a = stamp(a, x.id, '2026-11-13', all).album;
    expect(allFull(a, all)).toBe(false);
    expect(allFull(stamp(a, 'rubbing', '2026-11-14', all).album, all)).toBe(true);
  });
  it('is opened by pressing the looks\u2019 seals forward or in reverse order', () => {
    expect(WAY).toEqual(['ink', 'ukiyo', 'monet', 'qinghua', 'dunhuang', 'glow', 'blueprint', 'ascii', 'stars', 'relief']);
    let steps: string[] = [];
    for (const id of WAY) steps = walked(steps, id);
    expect(steps).toEqual(WAY);
    // reverse order ("go back the way you came") also completes the walk
    const back = [...WAY].reverse();
    let rev: string[] = [];
    for (const id of back) rev = walked(rev, id);
    expect(rev).toEqual(back);
    // a wrong seal starts the way again; either end starts a fresh walk in that direction
    expect(walked(['ink', 'ukiyo'], 'glow')).toEqual([]);
    expect(walked(['ink', 'ukiyo'], 'ink')).toEqual(['ink']);
    expect(walked(['ink', 'ukiyo'], 'relief')).toEqual(['relief']);
    expect(walked(['relief', 'stars'], 'glow')).toEqual([]);
    expect(walked(['relief', 'stars'], 'relief')).toEqual(['relief']);
    expect(walked(['relief', 'stars'], 'ink')).toEqual(['ink']);
    expect(walked([], 'ukiyo')).toEqual([]);
  });
});

describe('the idle seals', () => {
  it('are stamped like any other, and the album is full without them', () => {
    const all = volumes(false);
    let a = emptyAlbum();
    for (const v of all.filter((x) => !x.extra)) for (const x of v.seals) a = stamp(a, x.id, '2026-11-13', all).album;
    expect(allFull(a, all)).toBe(true);
    expect(stamp(a, 'skip', '2026-11-14', all).fresh).toBe(true);
    expect(all.find((v) => v.id === 'idle')?.seals.map((x) => x.id)).toEqual(['skip', 'leap', 'catch', 'race', 'dragon', 'taiji']);
  });
});

describe('the occasions', () => {
  const all = volumes(false),
    hours = all[2];
  it('are five seals, each stamped once like any other, and the album is full without them', () => {
    expect(hours.seals.map((s) => s.id)).toEqual(['rain', 'snow', 'moon', 'fest', 'dawn']);
    expect(hours.extra).toBe(true);
    let a = emptyAlbum();
    for (const v of all.filter((x) => !x.extra)) for (const s of v.seals) a = stamp(a, s.id, '2026-11-13', all).album;
    expect(allFull(a, all)).toBe(true);
    const r = stamp(a, 'rain', '2026-11-14', all);
    expect(r.fresh).toBe(true);
    expect(stamp(r.album, 'rain', '2026-11-15', all).fresh).toBe(false);
  });
  it('leave the word for a full album under the last volume that counts', () => {
    let a = emptyAlbum();
    for (const v of all.filter((x) => !x.extra)) for (const s of v.seals) a = stamp(a, s.id, '2026-11-13', all).album;
    const leaves = albumHTML(a, all, 'en').split('<section class="vol"').slice(1),
      said = leaves.map((l) => l.includes(SEAL_WORDS.en.both));
    expect(said).toEqual([false, false, false, true, false, false]);
  });
});

describe('the signature', () => {
  const all = volumes(false),
    day = '2026-11-15';
  let found = emptyAlbum();
  for (const id of STROKES) found = stamp(found, id, day, all).album;
  it('takes a stroke in a look only once every look is found, and one stroke a look', () => {
    expect(mayLay(emptyAlbum())).toBe(false);
    expect(layStroke(stamp(emptyAlbum(), 'ink', day, all).album, 'ink', day).fresh).toBe(false);
    expect(mayLay(found)).toBe(true);
    const one = layStroke(found, 'ink', day);
    expect(one.fresh).toBe(true);
    expect(layStroke(one.album, 'ink', day).fresh).toBe(false);
    expect(layStroke(found, 'water', day).fresh).toBe(false);
  });
  it('is whole with ten strokes, is kept with the album, and its leaf then says to press it', () => {
    let a = found;
    for (const id of STROKES) a = layStroke(a, id, day).album;
    expect(signed(a)).toBe(true);
    expect(signed(layStroke(found, 'ink', day).album)).toBe(false);
    expect(readAlbum(writeAlbum(a)).strokes).toEqual(a.strokes);
    expect(albumHTML(a, all, 'en')).toContain(SEAL_WORDS.en.signPress);
    expect(albumHTML(found, all, 'en')).toContain('0 / 10');
    expect(albumHTML(emptyAlbum(), all, 'en')).not.toContain('class="strokes"');
  });
});

describe('no name', () => {
  const all = volumes(true),
    day = '2026-11-15',
    next = '2026-11-16';
  let own = emptyAlbum();
  for (const id of STROKES) own = stamp(own, id, day, all).album;
  own = stamp(own, 'true', day, all).album;
  it('begins the day after the seal: the gold koi leaves three looks, then six, then all ten, a solar term apart', () => {
    expect(left(emptyAlbum(), next, 5)).toEqual([]);
    expect(left(own, day, 0)).toEqual([]);
    expect(left(own, next, 0)).toEqual(STROKES.slice(0, 3));
    expect(left(own, next, 1)).toEqual(STROKES.slice(0, 6));
    expect(left(own, next, 2)).toEqual(STROKES);
    expect(left(own, next, 9)).toEqual(STROKES);
    expect(LEAVES.at(-1)).toBe(STROKES.length);
  });
  it('fades a look once, only where the gold koi has left, and is kept and cleared with the album', () => {
    expect(fade(own, 'ink', day, 0).fresh).toBe(false);
    expect(fade(own, 'relief', next, 0).fresh).toBe(false);
    const one = fade(own, 'ink', next, 0);
    expect(one.fresh).toBe(true);
    expect(fade(one.album, 'ink', next, 0).fresh).toBe(false);
    expect(readAlbum(writeAlbum(one.album)).faded).toEqual({ ink: next });
    expect(albumHTML(one.album, all, 'en')).toContain('data-found data-faded data-id="ink"');
    expect(clearSeals(one.album).faded).toEqual({});
    let a = own;
    for (const id of STROKES) a = fade(a, id, next, 2).album;
    expect(nameless(a)).toBe(true);
    expect(nameless(one.album)).toBe(false);
  });
  it('ages the pond a little with each visitor who reaches the end, and never all the way', () => {
    expect(aged(0)).toBe(0);
    expect(aged(-3)).toBe(0);
    expect(aged(1)).toBeLessThan(0.01);
    expect(aged(150)).toBeCloseTo(0.632, 3);
    expect(aged(200)).toBeGreaterThan(aged(100));
    expect(aged(1e6)).toBeLessThanOrEqual(1);
  });
});

describe('the cut seals', () => {
  const all = VOLUMES.flatMap((v) => v.seals);
  it("are on four sheets: the looks', the occasions', the idle seals' with the rubbing's, the signature's", () => {
    expect(sealCell('ink')).toEqual([0, 0, 0]);
    expect(sealCell('relief')).toEqual([1, 2, 0]);
    expect(sealCell('own')).toEqual([2, 2, 0]);
    expect(['rain', 'snow', 'moon', 'fest', 'dawn', 'race', 'dragon'].map((id) => sealCell(id))).toEqual([
      [0, 0, 1],
      [1, 0, 1],
      [2, 0, 1],
      [3, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
      [2, 1, 1]
    ]);
    expect(['skip', 'leap', 'catch', 'rubbing'].map((id) => sealCell(id))).toEqual([
      [0, 0, 2],
      [1, 0, 2],
      [2, 0, 2],
      [3, 0, 2]
    ]);
    expect(sealCell('true')).toEqual([0, 0, 3]);
    // every seal the album has is cut
    for (const q of all) expect(sealCell(q.id), q.id).not.toBeNull();
    expect(sealCell('a seal nobody cut')).toBeNull();
  });
  it('say in their markup which sheet they are on', () => {
    const mark = (id: string) => sealMark(all.find((q) => q.id === id)!);
    expect(mark('ink')).toContain('data-p="1" style="--c:0;--r:0"');
    expect(mark('dragon')).toContain('data-p="2" style="--c:2;--r:1"');
    expect(mark('rubbing')).toContain('data-p="3" style="--c:3;--r:0"');
  });
});

describe('the traces', () => {
  it('draw every gesture there is: each look and each small game, and nothing for what has no gesture', () => {
    const all = volumes(false),
      gestures = all.filter((v) => v.id !== 'hours' && v.id !== 'end' && v.id !== 'own').flatMap((v) => v.seals.map((x) => x.id));
    for (const id of gestures) expect(TRACES[id], id).toBeTruthy();
    for (const id of ['rain', 'snow', 'moon', 'fest', 'dawn', 'rubbing', 'true']) expect(TRACES[id], id).toBeUndefined();
  });
});

describe('clearing', () => {
  it('empties the seals and the large seals, and keeps what the visitor has already been shown', () => {
    let a = { ...emptyAlbum(), hinted: '2026-11-01', visits: 4 };
    a = stamp(a, 'ink', '2026-11-12', live).album;
    a = markSealed(a, 'painted');
    const c = clearSeals(a);
    expect(count(c)).toBe(0);
    expect(c.sealed).toEqual([]);
    expect(c.hinted).toBe('2026-11-01');
    expect(c.visits).toBe(4);
    expect(mayHint(c)).toBe(false);
  });
});

describe('what shows when', () => {
  it('offers the line once, and never after a seal', () => {
    expect(mayHint(emptyAlbum())).toBe(true);
    expect(mayHint({ ...emptyAlbum(), hinted: '2026-11-01' })).toBe(false);
    expect(mayHint(stamp(emptyAlbum(), 'ink', '2026-11-12', live).album)).toBe(false);
  });
});

describe('storing', () => {
  it('reads back what it wrote', () => {
    const a = markSealed(stamp({ ...emptyAlbum(), hinted: '2026-11-01', visits: 3 }, 'ink', '2026-11-12', live).album, 'painted');
    expect(readAlbum(writeAlbum(a))).toEqual(a);
  });
  it('makes an empty album of nothing, of what is not JSON, and of the wrong shape', () => {
    for (const raw of [null, '', 'nope', '[]', '42', '{"found":3,"sealed":"x","hinted":7,"visits":"many"}']) expect(readAlbum(raw)).toEqual(emptyAlbum());
    expect(readAlbum('{"found":{"ink":"yesterday","glow":"2026-11-12"}}').found).toEqual({ glow: '2026-11-12' });
  });
});

describe('days', () => {
  it('are the visitor’s own date, written as each language does', () => {
    expect(dayOf(new Date(2026, 10, 2))).toBe('2026-11-02');
    expect(dayText('2026-11-02', 'en')).toBe('2 Nov 2026');
    expect(dayText('2026-11-02', 'zh')).toBe('2026.11.2');
    expect(dayText('2026-11-02', 'ja')).toBe('2026年11月2日');
  });
});

describe('the album as a sheet', () => {
  it('shows a found seal with its day, and a hint and a faint print in place of one not yet found', () => {
    const a = stamp(emptyAlbum(), 'ink', '2026-11-12', live).album,
      html = albumHTML(a, live, 'en');
    expect(html).toContain('12 Nov 2026');
    expect(html).toContain('>墨<');
    expect(html).toContain(SEAL_WORDS.en.hints.ukiyo);
    expect(html).not.toContain(SEAL_WORDS.en.hints.ink);
    // one not found is printed faintly in its empty place, never as found, and is keyboard-accessible
    expect(html).toContain('<li data-trace="ukiyo" role="button" tabindex="0"><b class="seal-m blank" data-shape="tall"');
    // a found look seal is interactive, while an occasion seal is not
    expect(html).toContain('<li data-found data-id="ink" role="button" tabindex="0">');
    const all = volumes(false);
    const withRain = stamp(stamp(emptyAlbum(), 'rain', '2026-11-12', all).album, 'rubbing', '2026-11-12', all).album;
    const allHtml = albumHTML(withRain, all, 'en');
    expect(allHtml).toContain('<li data-found data-id="rubbing" role="button" tabindex="0">');
    expect(allHtml).toContain('<li data-found data-id="rain">');
    // with its gesture drawn small, to be shown when the place is pressed; a found seal has none
    expect(html).toContain('<svg class="trace"');
    expect(html.match(/class="trace"/g)).toHaveLength(4);
    expect(html).not.toContain('data-id="ukiyo"');
    expect(html).toContain('1 / 2');
  });
  it('puts the large seal and its thanks on a full volume only', () => {
    let a = stamp(emptyAlbum(), 'ink', '2026-11-12', live).album;
    expect(albumHTML(a, live, 'zh')).not.toContain('class="grand"');
    a = stamp(a, 'ukiyo', '2026-11-12', live).album;
    const html = albumHTML(a, live, 'zh', ['painted']);
    expect(html.match(/class="grand"/g)).toHaveLength(1);
    expect(html).toContain('data-fresh');
    expect(html).toContain(SEAL_WORDS.zh.koi);
    expect(html).not.toContain(SEAL_WORDS.zh.both);
  });
});
