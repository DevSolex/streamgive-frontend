import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ServiceWorkerRegister } from './ServiceWorkerRegister';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ServiceWorkerRegister', () => {
  it('registers /sw.js when the browser supports service workers', () => {
    const register = vi.fn().mockResolvedValue({});
    vi.stubGlobal('navigator', { serviceWorker: { register } });

    render(<ServiceWorkerRegister />);

    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith('/sw.js');
  });

  it('does not throw when the browser has no service worker support', () => {
    vi.stubGlobal('navigator', {});

    const { container } = render(<ServiceWorkerRegister />);

    expect(container).toBeEmptyDOMElement();
  });

  it('ignores a failed registration', async () => {
    const register = vi.fn().mockRejectedValue(new Error('blocked'));
    vi.stubGlobal('navigator', { serviceWorker: { register } });

    const { container } = render(<ServiceWorkerRegister />);
    await Promise.resolve();

    expect(register).toHaveBeenCalledTimes(1);
    expect(container).toBeEmptyDOMElement();
  });
});
