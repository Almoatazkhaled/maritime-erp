import React from 'react';

const paths: Record<string,string> = {
  anchor:'M12 7v14 M5 12H2v3c0 3 4 6 10 6s10-3 10-6v-3h-3 M9 12h6 M9 4a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  menu:'M4 5h16 M4 12h16 M4 19h16',
  collapse:'M3 4h18v16H3z M9 4v16 M16 9l-3 3 3 3',
  search:'M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0 M15 15l6 6',
  chevron:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',
  globe:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 12h20 M12 2c-6 6-6 14 0 20 M12 2c6 6 6 14 0 20',
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  close:'M5 5l14 14 M19 5L5 19',
  lock:'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v3',
  logout:'M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4',
  user:'M4 21v-3a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v3 M8 6a4 4 0 1 0 8 0 4 4 0 0 0-8 0',
  warn:'M12 3l10 18H2z M12 10v4 M12 17h.01',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  arrow:'M4 12h16 M14 6l6 6-6 6',
  check:'M5 12l4 4L19 6',
  shield:'M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M8 12l3 3 5-6',
};
export function ChromeIcon({name,size=19}:{name:string;size?:number}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]||paths.user}/></svg>;
}
