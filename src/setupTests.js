// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom has no matchMedia; the motion system (utils/motion.js) and Framer
// Motion read it for reduced-motion support. Tests run as a reduced-motion
// user, so every reveal, count-up and typed text is final immediately.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: query.includes('prefers-reduced-motion: reduce'),
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  });
}

// jsdom has no IntersectionObserver (used by hooks/useReveal.js). This stub reports every element as visible, asynchronously
// like a real browser.
if (!window.IntersectionObserver) {
  window.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      queueMicrotask(() =>
        this.callback([{ isIntersecting: true, intersectionRatio: 1, target }], this)
      );
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
}

// jsdom does not implement scrolling.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

// React Router needs TextEncoder, missing from CRA's jsdom.
if (!global.TextEncoder) {
  // eslint-disable-next-line global-require
  const { TextEncoder, TextDecoder } = require('util');
  Object.assign(global, { TextEncoder, TextDecoder });
}

// jsdom has no ResizeObserver (Recharts' ResponsiveContainer, Radix) nor the
// pointer-capture API Radix menus and selects call.
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}

// jsdom has no layout, so Recharts measures every chart at 0×0 and warns.
// Only that message is silenced; every other warning still shows.
const originalWarn = console.warn;
console.warn = (message, ...rest) => {
  if (typeof message === 'string' && message.startsWith('The width(0) and height(0) of chart')) return;
  originalWarn(message, ...rest);
};
