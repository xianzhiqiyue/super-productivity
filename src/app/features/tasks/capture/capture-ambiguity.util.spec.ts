import { getCaptureDateAmbiguities } from './capture-ambiguity.util';

describe('getCaptureDateAmbiguities', () => {
  it('flags English vague relative due syntax', () => {
    expect(getCaptureDateAmbiguities('Call Alice @soon')).toEqual([
      {
        field: 'dueDay',
        reason: 'vague relative date',
        options: ['soon'],
      },
    ]);
  });

  it('flags English date ranges without an exact day', () => {
    expect(getCaptureDateAmbiguities('Plan sprint @next week')).toEqual([
      {
        field: 'dueDay',
        reason: 'date range without exact day',
        options: ['next week'],
      },
    ]);
  });

  it('flags Chinese vague date expressions', () => {
    expect(getCaptureDateAmbiguities('联系客户 @稍后')).toEqual([
      {
        field: 'dueDay',
        reason: 'vague Chinese relative date',
        options: ['稍后'],
      },
    ]);
  });

  it('flags Chinese date ranges without an exact day', () => {
    expect(getCaptureDateAmbiguities('整理方案 @下周')).toEqual([
      {
        field: 'dueDay',
        reason: 'Chinese date range without exact day',
        options: ['下周'],
      },
    ]);
  });

  it('does not flag exact dates', () => {
    expect(getCaptureDateAmbiguities('Write report @tomorrow 5pm')).toEqual([]);
    expect(getCaptureDateAmbiguities('写报告 @明天')).toEqual([]);
  });
});
