import React,{useEffect,useRef,useState} from 'react';
import {Dropdown} from 'antd';
import type {MenuProps} from 'antd';
import {ChromeIcon as I} from './ChromeIcons';
import type {Session} from './authService';
import './chrome.css';
import {localizeValue} from './localization';

type T=(s:string)=>string;
type Result={id:string;title:string;module:string;onOpen:()=>void};
type Notice={id:string;title:string;onOpen:()=>void};
type Props={t:T;lang:string;page:string;user:Session;collapsed:boolean;query:string;results:Result[];notices:Notice[];onQuery:(s:string)=>void;onToggleSidebar:()=>void;onToggleLanguage:()=>void;onPassword:()=>void;onLogout:()=>void};
export function LanguageSwitch({lang,onToggle,t}:{lang:string;onToggle:()=>void;t:T}){
  const arabic=lang==='ar';
  return <div className="mp-language" role="group" aria-label={t('chrome.language')}>
    <I name="globe" size={18}/>
    <button type="button" lang="en" aria-label="English" aria-pressed={!arabic} className={!arabic?'is-active':''} onClick={()=>arabic&&onToggle()}>EN</button>
    <button type="button" lang="ar" aria-label="العربية" aria-pressed={arabic} className={arabic?'is-active':''} onClick={()=>!arabic&&onToggle()}>ع</button>
  </div>;
}
export function TopBar(p:Props){
  const {t,user,lang}=p;
  const searchRef=useRef<HTMLInputElement>(null), root=useRef<HTMLElement>(null);
  const [panel,setPanel]=useState<'search'|'notices'|null>(null);
  const [accountOpen,setAccountOpen]=useState(false);
  const role=t(user.role==='admin'?'chrome.administrator':'chrome.employee');
  const initials=localizeValue(user.name).trim().split(/\s+/).slice(0,2).map(n=>Array.from(n)[0]).join('').toUpperCase();
  useEffect(()=>{
    const shortcut=(e:KeyboardEvent)=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setAccountOpen(false);setPanel('search');searchRef.current?.focus();}
      if(e.key==='Escape'){setPanel(null);setAccountOpen(false);searchRef.current?.blur();}
    };
    const outside=(e:PointerEvent)=>{if(root.current&&!root.current.contains(e.target as Node))setPanel(null);};
    document.addEventListener('keydown',shortcut);document.addEventListener('pointerdown',outside);
    return()=>{document.removeEventListener('keydown',shortcut);document.removeEventListener('pointerdown',outside);};
  },[]);
  useEffect(()=>{setPanel(null);setAccountOpen(false);},[p.page,user.id]);
  const menuItems:MenuProps['items']=[
    {key:'identity',disabled:true,label:<div className="mp-account-identity"><strong><bdi>{localizeValue(user.name)}</bdi></strong><span><bdi>{user.email}</bdi></span></div>},
    {type:'divider'},
    {key:'password',icon:<I name="lock" size={17}/>,label:t('Change password')},
    {key:'logout',icon:<I name="logout" size={17}/>,label:t('Logout'),danger:true}
  ];
  const num=(n:number)=>new Intl.NumberFormat('en-US').format(n);
  return <header className="mp-topbar" ref={root}>
    <div className="mp-topbar-leading">
      <button type="button" className="mp-icon-button mp-sidebar-toggle" title={t('Toggle sidebar')} aria-label={t('Toggle sidebar')} aria-expanded={!p.collapsed} onClick={()=>{setPanel(null);p.onToggleSidebar();}}><I name="menu" size={21}/></button>
      <div className="mp-breadcrumb"><span>{t('Workspace')}</span><I name="chevron" size={13}/><strong>{p.page}</strong></div>
    </div>
    <div className="mp-topbar-tools">
      <div className={'mp-search '+(panel==='search'?'is-focused':'')}>
        <I name="search" size={19}/>
        <input ref={searchRef} aria-label={t('Global search')} placeholder={t('Search anything…')} value={p.query} onFocus={()=>{setPanel('search');setAccountOpen(false);}} onChange={e=>{p.onQuery(e.target.value);setPanel('search');}} />
        {p.query?<button type="button" className="mp-clear" title={t('Clear search')} aria-label={t('Clear search')} onClick={()=>{p.onQuery('');searchRef.current?.focus();}}><I name="close" size={15}/></button>:<kbd dir="ltr" aria-hidden="true">Ctrl K</kbd>}
        {panel==='search'&&p.query.trim()&&<div className="mp-flyout mp-search-results">
          <div className="mp-flyout-heading">{t('Search across modules')}<span>{num(p.results.length)}</span></div>
          {p.results.length?p.results.map(r=><button type="button" key={r.id} className="mp-result" onClick={()=>{setPanel(null);r.onOpen();}}><span className="mp-result-text"><strong><bdi>{r.title}</bdi></strong><small>{r.module}</small></span><I name="chevron" size={16}/></button>):<p className="mp-empty">{t('No results')}</p>}
        </div>}
      </div>
      <LanguageSwitch lang={lang} t={t} onToggle={()=>{setPanel(null);p.onToggleLanguage();}}/>
      <div className="mp-notice">
        <button type="button" className={'mp-icon-button mp-bell '+(panel==='notices'?'is-selected':'')} aria-label={t('Notifications')} title={t('Notifications')} aria-expanded={panel==='notices'} onClick={()=>{setAccountOpen(false);setPanel(v=>v==='notices'?null:'notices');}}><I name="bell" size={21}/>{p.notices.length>0&&<span className="mp-count">{num(p.notices.length)}</span>}</button>
        {panel==='notices'&&<div className="mp-flyout mp-notifications"><div className="mp-flyout-heading">{t('Notifications')}<span>{num(p.notices.length)}</span></div>{p.notices.length?p.notices.map(n=><button type="button" key={n.id} className="mp-result" onClick={()=>{setPanel(null);n.onOpen();}}><span className="mp-notice-icon"><I name="warn" size={17}/></span><span className="mp-result-text"><strong>{n.title}</strong><small><bdi>{n.id}</bdi></small></span><I name="chevron" size={15}/></button>):<div className="mp-empty"><I name="check" size={22}/><span>{t('All caught up')}</span></div>}</div>}
      </div>
      <div className="mp-divider"/>
      <Dropdown open={accountOpen} onOpenChange={open=>{setAccountOpen(open);if(open)setPanel(null);}} trigger={['click']} placement={lang==='ar'?'bottomLeft':'bottomRight'} overlayClassName="mp-account-dropdown" menu={{items:menuItems,onClick:({key})=>{setAccountOpen(false);if(key==='password')p.onPassword();if(key==='logout')p.onLogout();}}}>
        <button type="button" className={'mp-account '+(accountOpen?'is-selected':'')} aria-label={t('Account')} aria-expanded={accountOpen}>
          <span className="mp-avatar"><bdi>{initials||'MP'}</bdi></span>
          <span className="mp-account-label"><strong><bdi>{localizeValue(user.name)}</bdi></strong><small>{role}</small></span>
          <I name="down" size={16}/>
        </button>
      </Dropdown>
    </div>
  </header>;
}
