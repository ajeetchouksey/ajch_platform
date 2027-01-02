import type { FormEventHandler, InputHTMLAttributes } from 'react';

type Props = Pick<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'autoFocus'> & { onSubmit: FormEventHandler<HTMLFormElement> };

/** The box for the search over the whole site: on /search itself, and on All sections. */
export function SearchBox({ onSubmit, ...input }: Props) {
  return (
    <form role="search" action="/search" onSubmit={(e) => { e.preventDefault(); onSubmit(e); }}>
      <label htmlFor="site-search">Search the whole site</label>
      <input id="site-search" name="q" type="search" placeholder="For example: token cost" autoComplete="off" enterKeyHint="search" {...input} />
    </form>
  );
}
