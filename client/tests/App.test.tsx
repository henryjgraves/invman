import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';

vi.mock('../src/components/Banner', () => ({ default: () => <div data-testid="banner" />}))

const renderAt = (path: string) => {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App />
        </MemoryRouter>
    )
}

describe.skip('App', () => {
    test('renders banner on every route', () => {
        ["/login", "/dashboard", "/items/1"].forEach((path) => {
            const { unmount } = renderAt(path);
            expect(screen.getByTestId('banner')).toBeInTheDocument();
            unmount();
        });
    })
})


