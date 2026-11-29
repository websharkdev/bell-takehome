import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import App from './App';
import { AppProviders } from './providers';
import { installFakeApi } from './test/fake-api';

const PRODUCTS_URL = 'http://localhost:3000/api/products';

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <AppProviders queryClient={queryClient}>
      <App />
    </AppProviders>,
  );
}

/** URLs of every `GET /api/products` request made so far. */
function productRequests(fetchMock: ReturnType<typeof installFakeApi>) {
  return fetchMock.mock.calls
    .map(([url]) => url)
    .filter((url) => url.startsWith(PRODUCTS_URL));
}

const summary = () => screen.getByRole('status');

/** nuqs flushes URL updates asynchronously, so poll for them. */
function expectUrlSearch(expected: string) {
  return waitFor(() => expect(window.location.search).toBe(expected));
}

async function typeFilter() {
  return screen.findByRole('group', { name: 'Filter by product type' });
}

function search(value: string) {
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), {
    target: { value },
  });
}

describe('App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // Filters are mirrored to the URL; start every test from a clean one.
    window.history.replaceState(null, '', '/');
  });

  it('fetches and displays the store name in the app bar', async () => {
    const fetchMock = installFakeApi();

    renderApp();

    await waitFor(() => {
      expect(screen.getByText('The Tech Library')).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/store-name',
    );
  });

  it('renders the catalog heading and result count', async () => {
    installFakeApi();

    renderApp();

    expect(screen.getByText('Catalog')).toBeInTheDocument();
    await waitFor(() => expect(summary()).toHaveTextContent('4 items'));
  });

  describe('type filter', () => {
    it('loads types from the API and requests the filtered catalog', async () => {
      const fetchMock = installFakeApi();
      renderApp();

      const filter = await typeFilter();
      const books = await within(filter).findByRole('button', {
        name: 'Books',
      });
      expect(
        within(filter).getByRole('button', { name: 'All' }),
      ).toHaveAttribute('aria-pressed', 'true');

      fireEvent.click(books);

      await waitFor(() =>
        expect(summary()).toHaveTextContent('1 item in Books'),
      );
      expect(books).toHaveAttribute('aria-pressed', 'true');
      expect(fetchMock).toHaveBeenCalledWith(`${PRODUCTS_URL}?type=Books`);
      expect(
        screen.getByText('JavaScript: The Good Parts'),
      ).toBeInTheDocument();
      expect(screen.queryByText('Wireless Headphones')).not.toBeInTheDocument();
      await expectUrlSearch('?type=Books');

      fireEvent.click(within(filter).getByRole('button', { name: 'All' }));
      await waitFor(() => expect(summary()).toHaveTextContent('4 items'));
      await expectUrlSearch('');
    });

    it('shows the API error when a type is rejected', async () => {
      installFakeApi({ productTypes: ['Electronics', 'Toys'] });
      renderApp();

      fireEvent.click(await screen.findByRole('button', { name: 'Toys' }));

      expect(
        await screen.findByText('Unknown product type "Toys"'),
      ).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
      await waitFor(() => expect(summary()).toHaveTextContent('4 items'));
    });
  });

  describe('search', () => {
    it('sends a trimmed, debounced ?search= to the API', async () => {
      const fetchMock = installFakeApi();
      renderApp();
      await waitFor(() => expect(summary()).toHaveTextContent('4 items'));

      search('  head ');

      await waitFor(() =>
        expect(summary()).toHaveTextContent('1 item matching “head”'),
      );
      expect(productRequests(fetchMock)).toContain(
        `${PRODUCTS_URL}?search=head`,
      );
      expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
      await expectUrlSearch('?search=head');

      fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
      await waitFor(() => expect(summary()).toHaveTextContent('4 items'));
      await expectUrlSearch('');
    });

    it('combines search with the selected type', async () => {
      const fetchMock = installFakeApi();
      renderApp();

      fireEvent.click(
        await within(await typeFilter()).findByRole('button', {
          name: 'Electronics',
        }),
      );
      search('key');

      await waitFor(() =>
        expect(productRequests(fetchMock)).toContain(
          `${PRODUCTS_URL}?type=Electronics&search=key`,
        ),
      );
      await waitFor(() =>
        expect(summary()).toHaveTextContent(
          '1 item in Electronics matching “key”',
        ),
      );
      expect(screen.getByText('Mechanical Keyboard')).toBeInTheDocument();
    });

    it('omits the search param for a whitespace-only query', async () => {
      const fetchMock = installFakeApi();
      renderApp();
      await waitFor(() => expect(summary()).toHaveTextContent('4 items'));

      search('   ');
      await new Promise((resolve) => setTimeout(resolve, 400));

      expect(productRequests(fetchMock)).toEqual([PRODUCTS_URL]);
      expect(summary()).toHaveTextContent('4 items');
    });

    it('shows an empty state that can clear the search and type', async () => {
      installFakeApi();
      renderApp();

      fireEvent.click(
        await within(await typeFilter()).findByRole('button', {
          name: 'Books',
        }),
      );
      search('zzz');

      const emptyState = await screen.findByRole('region', {
        name: 'No products match',
      });
      expect(summary()).toHaveTextContent('0 items in Books matching “zzz”');

      fireEvent.click(
        within(emptyState).getByRole('button', { name: 'Clear search' }),
      );
      await waitFor(() =>
        expect(summary()).toHaveTextContent('1 item in Books'),
      );
      expect(
        screen.getByRole('searchbox', { name: 'Search products' }),
      ).toHaveValue('');

      search('zzz');
      fireEvent.click(
        await screen.findByRole('button', { name: 'Show all types' }),
      );
      await waitFor(() =>
        expect(summary()).toHaveTextContent('0 items matching “zzz”'),
      );
    });

    it('ignores unknown URL values instead of sending them', async () => {
      window.history.replaceState(null, '', '/?type=Toys&sort=random');
      const fetchMock = installFakeApi();
      renderApp();

      await waitFor(() => expect(summary()).toHaveTextContent('4 items'));
      expect(productRequests(fetchMock)).toEqual([PRODUCTS_URL]);
    });

    it('restores type and search from the URL', async () => {
      window.history.replaceState(null, '', '/?type=Books&search=java');
      const fetchMock = installFakeApi();
      renderApp();

      await waitFor(() =>
        expect(summary()).toHaveTextContent('1 item in Books matching “java”'),
      );
      // The only filtered request is the restored one (the unfiltered call
      // is the cart resolving ids against the full catalog).
      expect(
        productRequests(fetchMock).filter((url) => url !== PRODUCTS_URL),
      ).toEqual([`${PRODUCTS_URL}?type=Books&search=java`]);
    });
  });

  it('sorts the visible products by price', async () => {
    installFakeApi();
    renderApp();
    await waitFor(() => expect(summary()).toHaveTextContent('4 items'));

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Sort by' }));
    fireEvent.click(
      await screen.findByRole('option', { name: 'Price: high to low' }),
    );

    await waitFor(() => {
      const names = screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent)
        .filter((name) => name !== 'Catalog');
      expect(names).toEqual([
        'Mechanical Keyboard',
        'Wireless Headphones',
        'JavaScript: The Good Parts',
        'Cotton T-Shirt',
      ]);
    });
    await expectUrlSearch('?sort=price-desc');

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Sort by' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Featured' }));
    await expectUrlSearch('');
  });

  it('clears the cart from the cart drawer', async () => {
    installFakeApi();
    renderApp();

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Add Wireless Headphones to cart',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: '1 items in cart' }));
    const drawer = await screen.findByRole('dialog');
    fireEvent.click(within(drawer).getByRole('button', { name: 'Clear cart' }));

    expect(await within(drawer).findByText('No items yet')).toBeInTheDocument();
    expect(
      // The open drawer hides the app bar from the accessibility tree.
      screen.getByRole('button', { name: '0 items in cart', hidden: true }),
    ).toBeInTheDocument();
  });

  describe('wishlist', () => {
    it('hydrates favorites from the API', async () => {
      installFakeApi({ wishlist: [2] });
      renderApp();

      expect(
        await screen.findByRole('button', { name: '1 items in wishlist' }),
      ).toBeInTheDocument();
      expect(
        await screen.findByRole('button', {
          name: 'Remove JavaScript: The Good Parts from wishlist',
        }),
      ).toHaveAttribute('aria-pressed', 'true');
    });

    it('adds via POST and removes via DELETE from the wishlist drawer', async () => {
      const fetchMock = installFakeApi();
      renderApp();

      fireEvent.click(
        await screen.findByRole('button', {
          name: 'Add Wireless Headphones to wishlist',
        }),
      );

      expect(
        await screen.findByRole('button', { name: '1 items in wishlist' }),
      ).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:3000/api/wishlist',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ productId: 1 }),
        }),
      );

      fireEvent.click(
        screen.getByRole('button', { name: '1 items in wishlist' }),
      );
      const drawer = await screen.findByRole('dialog');
      fireEvent.click(
        within(drawer).getByRole('button', {
          name: 'Remove Wireless Headphones from wishlist',
        }),
      );

      expect(
        await within(drawer).findByText('Nothing saved yet'),
      ).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:3000/api/wishlist/1',
        expect.objectContaining({ method: 'DELETE' }),
      );
    });

    it('surfaces a failed add instead of failing silently', async () => {
      installFakeApi({ addStatus: 400 });
      renderApp();

      fireEvent.click(
        await screen.findByRole('button', {
          name: 'Add Wireless Headphones to wishlist',
        }),
      );

      expect(
        await screen.findByText(
          'Could not add Wireless Headphones: Rejected by test',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: '0 items in wishlist' }),
      ).toBeInTheDocument();
    });

    it('treats 409 as "already in wishlist" and resyncs', async () => {
      installFakeApi({ addStatus: 409 });
      renderApp();

      fireEvent.click(
        await screen.findByRole('button', {
          name: 'Add Wireless Headphones to wishlist',
        }),
      );

      expect(
        await screen.findByText(
          'Wireless Headphones is already in your wishlist',
        ),
      ).toBeInTheDocument();
    });
  });
});
