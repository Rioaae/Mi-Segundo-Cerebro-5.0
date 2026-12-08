import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractJsonObjectFromText,
  formatShortSpanishDate,
  getLocalDateKey,
  mergeSeenReferences,
  needsDailyRefresh,
  normalizeDailyVerses,
} from './dailySpiritual';

test('getLocalDateKey formats local date as YYYY-MM-DD', () => {
  const d = new Date(2026, 11, 3, 23, 30, 0);
  assert.equal(getLocalDateKey(d), '2026-12-03');
});

test('needsDailyRefresh triggers when cache is missing, stale, or empty', () => {
  assert.equal(needsDailyRefresh(null, '2026-12-03'), true);
  assert.equal(
    needsDailyRefresh(
      {
        date: '2026-12-02',
        generatedAt: '2026-12-02T08:00:00Z',
        verses: [
          {
            reference: 'Salmo 23,1',
            theme: 'paz',
            text: 'El Señor es mi pastor, nada me falta.',
            reflection: 'Descansa en su guía hoy.',
          },
        ],
      },
      '2026-12-03'
    ),
    true
  );
  assert.equal(
    needsDailyRefresh(
      {
        date: '2026-12-03',
        generatedAt: '2026-12-03T08:00:00Z',
        verses: [],
      },
      '2026-12-03'
    ),
    true
  );
  assert.equal(
    needsDailyRefresh(
      {
        date: '2026-12-03',
        generatedAt: '2026-12-03T08:00:00Z',
        verses: [
          {
            reference: 'Salmo 23,1',
            theme: 'paz',
            text: 'El Señor es mi pastor, nada me falta.',
            reflection: 'Descansa en su guía hoy.',
          },
        ],
      },
      '2026-12-03'
    ),
    false
  );
});

test('normalizeDailyVerses sanitizes themes, strips quotes, and deduplicates references', () => {
  const verses = normalizeDailyVerses([
    {
      reference: 'Proverbios 3,5-6',
      theme: 'Propósito',
      text: '«Confía en el Señor de todo corazón.»',
      reflection: 'Entrega tus planes con humildad.',
    },
    {
      reference: 'proverbios 3,5-6',
      theme: 'proposito',
      text: 'Duplicado',
      reflection: 'Debe ignorarse.',
    },
    {
      reference: 'Salmo 27,1',
      theme: 'Fortaleza',
      text: '"El Señor es mi luz y mi salvación."',
      reflection: 'Camina con firmeza.',
    },
    {
      reference: 'Incompleto',
      theme: 'paz',
      text: '',
      reflection: 'Sin texto',
    },
  ]);

  assert.equal(verses.length, 2);
  assert.equal(verses[0].theme, 'proposito');
  assert.equal(verses[0].text, 'Confía en el Señor de todo corazón.');
  assert.equal(verses[1].theme, 'fortaleza');
  assert.equal(verses[1].text, 'El Señor es mi luz y mi salvación.');
});

test('mergeSeenReferences keeps newest first, deduplicates case-insensitively, and caps length', () => {
  const merged = mergeSeenReferences(
    ['Salmo 23,1', 'Isaías 41,10', 'Juan 14,27'],
    [{ reference: 'isaias 41,10' }, { reference: 'Mateo 11,28' }],
    3
  );
  assert.deepEqual(merged, ['isaias 41,10', 'Mateo 11,28', 'Salmo 23,1']);
});

test('extractJsonObjectFromText parses JSON wrapped in markdown fences or prose', () => {
  const raw =
    'Aquí tienes las citas de hoy:\n```json\n{"verses":[{"reference":"Salmo 46,2"}]}\n```\nBendiciones.';
  const parsed = extractJsonObjectFromText<{ verses: Array<{ reference: string }> }>(raw);
  assert.equal(parsed?.verses?.[0]?.reference, 'Salmo 46,2');
});

test('formatShortSpanishDate formats YYYY-MM-DD cleanly', () => {
  const formatted = formatShortSpanishDate('2026-12-03');
  assert.match(formatted, /3/);
});
