import { expect, test } from 'vitest';
import { applyGeoPrecision } from './geo-precision';

const info = { country: 'CA', region: 'CA-QC', city: 'Québec', browser: 'firefox' };

test('genevievebergeron.ca keeps the country only', () => {
  expect(applyGeoPrecision('115d7df9-da81-4dda-ab6f-aefd3104030c', info)).toEqual({
    country: 'CA',
    region: undefined,
    city: undefined,
    browser: 'firefox',
  });
});

test('other websites keep region and city', () => {
  expect(applyGeoPrecision('352a3bc1-e204-45e8-b23e-ec2bc50a2b3d', info)).toEqual(info);
  expect(applyGeoPrecision(undefined, info)).toEqual(info);
});
