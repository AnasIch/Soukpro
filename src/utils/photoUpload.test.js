import { photoFileError } from './photoUpload';
import { isUploadedPhoto, unsplash } from './images';

test('accepts JPG, PNG and WebP photos up to 10 MB', () => {
  expect(photoFileError({ type: 'image/jpeg', size: 2_000_000 })).toBe('');
  expect(photoFileError({ type: 'image/webp', size: 100 })).toBe('');
  expect(photoFileError({ type: 'application/pdf', size: 100 })).toMatch(/Format non accepté/);
  expect(photoFileError({ type: 'image/png', size: 11 * 1024 * 1024 })).toMatch(/trop lourde/);
});

test('an uploaded photo is used as is; an example id becomes an Unsplash address', () => {
  const uploaded = 'data:image/jpeg;base64,AAAA';
  expect(isUploadedPhoto(uploaded)).toBe(true);
  expect(unsplash(uploaded, { width: 40 })).toEqual({ src: uploaded, srcSet: undefined });
  expect(unsplash('1474979266404-7eaacbcd87c5', { width: 40 }).src).toMatch(/^https:\/\/images\.unsplash\.com\/photo-1474979266404/);
});
