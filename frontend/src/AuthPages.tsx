import React,{useEffect,useState} from 'react';
import {Button,Input,Form,Alert,Table,Modal} from 'antd';
import {useTranslation} from 'react-i18next';
import {useAuth} from './AuthContext';
import {listUsers,manageUser} from './authService';
import type {User} from './mock/users';
import {ChromeIcon as I} from './ChromeIcons';
import {LanguageSwitch} from './TopBar';
import './chrome.css';
import './login-layout.css';
import {localizeValue} from './localization';

export function Language(){
  const {t,i18n}=useTranslation();
  return <LanguageSwitch lang={i18n.language} t={t} onToggle={()=>{void i18n.changeLanguage(i18n.language==='ar'?'en':'ar');}}/>;
}

export function AuthPage({change=false,onDone}:{change?:boolean;onDone:()=>void}){
  const {t,i18n}=useTranslation();
  const auth=useAuth();
  const [error,setError]=useState('');
  const [help,setHelp]=useState(false);
  const [form]=Form.useForm();
  useEffect(()=>{form.setFields(form.getFieldsError().map(f=>({name:f.name,errors:[]})));},[i18n.language,form]);
  const forced=change&&auth.user?.mustChangePassword;
  return <div className="mp-auth-screen" dir={i18n.language==='ar'?'rtl':'ltr'}>
    <div className="mp-auth mp-auth-compact">
      <section className="mp-auth-main">
        <header className="mp-auth-header">
          <div className="mp-auth-brand" dir={i18n.dir()}>
            <span className="mp-auth-logo"><I name="anchor" size={24}/></span>
            <span><strong>{t('MARITIME')}{i18n.language==='ar'?' ':''}<span>{t('PRO')}</span></strong><small>{t('ENTERPRISE ERP')}</small></span>
          </div>
          <Language/>
        </header>
        <main className="mp-auth-center">
          <div className="mp-auth-form">
            <h1>{t(change?'Change password':'auth.welcome')}</h1>
            <p className="mp-auth-lead">{t(change?(forced?'auth.firstLogin':'auth.changeIntro'):'auth.intro')}</p>
            {error&&<Alert className="mp-auth-alert" type="error" message={t(error)} showIcon closable onClose={()=>setError('')}/>}
            {help&&!change&&<Alert className="mp-auth-alert" type="info" message={t('Contact your administrator')} showIcon closable onClose={()=>setHelp(false)}/>}
            <Form form={form} layout="vertical" requiredMark={false} onFinish={v=>{
              setError('');setHelp(false);
              try{change?auth.changePassword(v.password):auth.login(v.email,v.password);onDone()}catch(e){setError((e as Error).message);}
            }}>
              {!change&&<Form.Item name="email" label={t('Email')} rules={[{required:true,message:t('Required')},{type:'email',message:t('Enter a valid email')}]}>
                <Input size="large" autoComplete="username" inputMode="email" placeholder={t('auth.emailPlaceholder')} prefix={<I name="mail" size={18}/>}/>
              </Form.Item>}
              {!change&&<div className="mp-auth-password-heading">
                <label htmlFor="password">{t('Password')}</label>
                <button type="button" className="mp-text-link" onClick={()=>{setError('');setHelp(true);}}>{t('Forgot password?')}</button>
              </div>}
              <Form.Item name="password" label={change?t('New password'):undefined} rules={[{required:true,message:t('Required')},...(change?[{min:8,message:t('Minimum 8 characters')}]:[])]}>
                <Input.Password size="large" autoComplete={change?'new-password':'current-password'} aria-label={t(change?'New password':'Password')} placeholder={t('auth.passwordPlaceholder')} prefix={<I name="lock" size={18}/>}/>
              </Form.Item>
              {change&&<Form.Item name="confirm" label={t('Confirm password')} dependencies={['password']} rules={[{required:true,message:t('Required')},({getFieldValue})=>({validator:(_,v)=>v===getFieldValue('password')?Promise.resolve():Promise.reject(new Error(t('Passwords do not match')))})]}>
                <Input.Password size="large" autoComplete="new-password" placeholder={t('auth.confirmPlaceholder')} prefix={<I name="lock" size={18}/>}/>
              </Form.Item>}
              <Button className="mp-auth-submit" type="primary" htmlType="submit" block size="large"><span>{t(change?'Save':'Login')}</span><I name="arrow" size={18}/></Button>
            </Form>
            {change?<button type="button" className="mp-auth-logout mp-text-link" onClick={auth.logout}>{t('Logout')}</button>:<div className="mp-auth-restricted"><I name="shield" size={16}/><span>{t('auth.staffOnly')}</span></div>}
          </div>
        </main>
        <footer className="mp-auth-footer"><span dir={i18n.dir()}>© {new Date().getFullYear()} {t("Maritime Pro ERP")}</span><span>{t('auth.demo')}</span></footer>
      </section>
      <aside className="mp-auth-visual" aria-label={t('auth.visualLabel')}>
        <div className="mp-auth-visual-content">
          <h2>{t('auth.visualTitle')}</h2>
          <p>{t('auth.visualDescription')}</p>
        </div>
      </aside>
    </div>
  </div>;
}

export function UsersPage(){const {t}=useTranslation();const [rows,setRows]=useState(listUsers);const [edit,setEdit]=useState<Partial<User>|null>(null);const [temp,setTemp]=useState('');const [error,setError]=useState('');const apply=(v:Partial<User>,reset=false)=>{try{setTemp(manageUser(v,reset)||'');setRows(listUsers());setEdit(null);setError('')}catch(e){setError((e as Error).message)}};return <><div className="pagehead"><h1>{t('Users & roles')}</h1><Button type="primary" onClick={()=>setEdit({active:true})}>{t('New employee')}</Button></div>{error&&<Alert type="error" message={t(error)}/>}<section className="panel mp-users-panel"><Table rowKey="id" dataSource={rows} columns={[{title:t('Name'),dataIndex:'name',render:(name:string)=>localizeValue(name)},{title:t('Email'),dataIndex:'email'},{title:t('Role'),render:(_,u)=>t(u.role)},{title:t('Status'),render:(_,u)=>t(u.active?'Active':'Disabled')},{title:t('Actions'),render:(_,u)=>u.role==='employee'&&<><Button onClick={()=>setEdit(u)}>{t('Edit')}</Button><Button onClick={()=>apply({id:u.id,active:!u.active})}>{t(u.active?'Deactivate':'Activate')}</Button><Button onClick={()=>apply({id:u.id},true)}>{t('Reset password')}</Button></>}]} /></section><Modal open={!!edit} title={t('Employee')} footer={null} onCancel={()=>setEdit(null)} destroyOnClose>{edit&&<Form key={edit.id||'new'} initialValues={{...edit,name:edit.name?localizeValue(edit.name):''}} layout="vertical" onFinish={v=>apply({...edit,...v,name:edit.name&&v.name===localizeValue(edit.name)?edit.name:v.name})}><Form.Item name="name" label={t('Name')} rules={[{required:true,message:t('Required')}]}><Input/></Form.Item><Form.Item name="email" label={t('Email')} rules={[{required:true,type:'email',message:t('Enter a valid email')}]}><Input/></Form.Item><Button htmlType="submit" type="primary">{t('Save')}</Button></Form>}</Modal><Modal open={!!temp} title={t('Temporary password')} onOk={()=>setTemp('')} onCancel={()=>setTemp('')} cancelButtonProps={{style:{display:'none'}}}><p>{t('Copy this password now. It will not be shown again.')}</p><Input readOnly value={temp}/></Modal></>}
