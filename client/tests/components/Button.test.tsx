import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from '@/components/Button';

describe('Button (conversion integrity)', () => {
  it('exports a callable component that renders a <button>', () => {
    // Guard against "empty file / export stub" cheating
    expect(typeof Button).toBe('function');
    const { container } = render(<Button>Click me</Button>);
    const btn = container.querySelector('button');
    expect(btn).not.toBeNull();
    expect(btn).toHaveTextContent('Click me');
  });

  it('applies base classes to every button', () => {
    render(<Button>Base</Button>);
    const btn = screen.getByRole('button', { name: 'Base' });
    expect(btn.className).toContain('px-3');
    expect(btn.className).toContain('py-1.5');
    expect(btn.className).toContain('border');
  });

  it.each([
    ['primary', 'border-blue-600', 'bg-blue-600'],
    ['secondary', 'border-gray-900', 'bg-black'],
    ['success', 'border-green-700', 'bg-green-700'],
    ['warning', 'border-yellow-400', 'bg-yellow-400'],
    ['danger', 'border-red-500', 'bg-red-500'],
  ])('applies the %s variant classes', (variant, ...expected) => {
    render(<Button {...{ [variant]: true }}>x</Button>);
    const btn = screen.getByRole('button');
    expected.forEach((cls) => expect(btn.className).toContain(cls));
  });

  it('applies rounded-full when rounded is set', () => {
    render(<Button rounded>R</Button>);
    expect(screen.getByRole('button').className).toContain('rounded-full');
  });

  it('combines outline color modifiers with variants', () => {
    render(
      <Button outline primary>
        O
      </Button>,
    );
    const cls = screen.getByRole('button').className;
    expect(cls).toContain('bg-white');
    expect(cls).toContain('text-blue-500');
  });

  it('merges caller-supplied className instead of dropping it', () => {
    render(
      <Button className="mt-4 w-full" primary>
        C
      </Button>,
    );
    const cls = screen.getByRole('button').className;
    expect(cls).toContain('mt-4'); // user class present
    expect(cls).toContain('bg-blue-600'); // variant class still applied
  });

  it('forwards arbitrary props (type, disabled, aria, data-*) to the DOM', () => {
    render(
      <Button
        type="submit"
        disabled
        aria-label="Save item"
        data-testid="save-btn"
      >
        Save
      </Button>,
    );
    const btn = screen.getByTestId('save-btn');
    expect(btn).toHaveAttribute('type', 'submit');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAccessibleName('Save item');
  });

  it('fires onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders children passed as elements, not just strings', () => {
    render(
      <Button>
        <span data-testid="inner">Icon</span>
      </Button>,
    );
    expect(screen.getByTestId('inner')).toBeInTheDocument();
  });
});
